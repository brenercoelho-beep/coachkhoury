import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from "react";
import type { PlanLocationLabels, PlanOrigin, PlansContent } from "@/content/types";
import { compact } from "@/lib/location/place-search";
import { createGymSearch, gymAddress, parseGymBase, type Gym } from "@/lib/location/gym-search";
import { formatApproxDistance, formatMoney, type ConsultReason, type PersonalPrice, type PlaceSelection } from "@/lib/plan-builder";
import { normalizeQuery } from "@/lib/places";
import { openWhatsApp } from "@/lib/whatsapp";
import type { LatLng } from "@/lib/route-geometry";
import { DistanceReveal } from "./DistanceReveal";
import { RouteScene } from "./RouteScene";

/*
 * "Onde vamos treinar?" (Outro box / academia): a pessoa digita o NOME do box ou academia e toca em "Buscar
 * academia". A busca é 100% local (Fuse.js sobre src/data/academias.json, carregada só nesta tela): nada é enviado.
 *
 * Cálculo automático DESLIGADO (`automatic: false`, hoje): escolher uma academia da lista, ou informar uma em
 * "Não encontrei minha academia", segue direto para a próxima etapa; o resultado mostra o valor-base e o Coach
 * calcula o adicional de deslocamento pelo WhatsApp. Sem distância, sem cena de rota.
 *
 * Cálculo automático LIGADO:
 * - Academia da lista com distância de carro até o limite da tabela: a cena liga os dois pontos e revela distância
 *   e investimento.
 * - Sem distância calculada, acima do limite ou fora da lista: valor sob consulta, com um resumo da mensagem e o
 *   botão que abre o WhatsApp do Coach já preenchido.
 */

// Saída da camada atual antes da nova entrar (desfoque e recuo), curta para não segurar a pessoa.
const LEAVE_MS = 260;
const AREA_MAX = 80;

type SearchStatus = "idle" | "loading" | "results" | "not-found" | "error" | "origin";

/** Cálculo pelo WhatsApp: motivo, mensagem montada e link (wa.me já codificado). */
export interface ConsultLink {
  reason: ConsultReason;
  message: string;
  href: string;
  external: boolean;
}

interface PlacePickerProps {
  labels: PlanLocationLabels;
  consultLabels: PlansContent["consult"];
  /** `pricing.distance.automatic`: com `false`, nada de distância, rota ou "sob consulta" nesta tela. */
  automatic: boolean;
  /** Botão do formulário "Não encontrei minha academia" sem cálculo automático (segue para a próxima etapa). */
  notListedSubmit: string;
  /** Origem oficial; ausente num template sem cliente (sem cena e sem atalho da origem). */
  origin?: PlanOrigin;
  originFallbackName: string;
  /** Local já escolhido (ao voltar): abre na cena já desenhada, sem recalcular. */
  initial?: PlaceSelection;
  /** Abrir direto no formulário ("Alterar local" no resultado). */
  startInSearch: boolean;
  headingId: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  /** Valor individual para uma distância (tabela da frequência + acréscimo); `undefined` acima do limite. */
  priceFor: (distanceKm: number) => PersonalPrice | undefined;
  /** Link do WhatsApp quando o local não tem valor automático; `undefined` quando tem. */
  consultFor: (place: PlaceSelection) => ConsultLink | undefined;
  perMonth: string;
  investmentLabel: string;
  onConfirm: (place: PlaceSelection) => void;
  /** Nomes que identificam a origem (location.originAliases): buscá-los oferece a opção da origem. */
  originAliases: string[];
  /** A pessoa buscou a própria origem (K30X): troca para a opção do box do Khoury. Ausente: sem atalho. */
  onChooseOrigin?: () => void;
}

const order = (index: number) => ({ "--i": index }) as CSSProperties;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** O nome digitado é a origem? Compara com os apelidos dela no conteúdo (ex.: "K30X"); sem apelidos, nunca. */
function isOriginName(query: string, aliases: string[]): boolean {
  const typed = compact(query);
  return aliases.some((alias) => {
    const key = compact(alias);
    return key.length >= 3 && typed.includes(key);
  });
}

/**
 * Academia da base → local escolhido. Distância só com cálculo automático; nula (ainda não calculada) fica ausente:
 * valor sob consulta.
 */
function toPlace(gym: Gym, automatic: boolean): PlaceSelection {
  const place: PlaceSelection = { name: gym.nome, address: gymAddress(gym), latitude: gym.lat, longitude: gym.lng };
  if (!automatic || gym.distanciaKm === null) return place;
  return { ...place, distanceKm: gym.distanciaKm, distanceKind: "road" };
}

/** Link do WhatsApp: aba nova (lib/whatsapp.ts); sem número configurado, a âncora de contato na mesma página. */
function openConsult(link: ConsultLink) {
  if (link.external) openWhatsApp(link.href);
  else window.location.href = link.href;
}

export function PlacePicker({
  labels,
  consultLabels,
  automatic,
  notListedSubmit,
  origin,
  originFallbackName,
  initial,
  startInSearch,
  headingId,
  headingRef,
  priceFor,
  consultFor,
  perMonth,
  investmentLabel,
  onConfirm,
  originAliases,
  onChooseOrigin,
}: PlacePickerProps) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const academyRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  // Base e índice carregados uma vez por visita (import dinâmico: não pesa no carregamento da página).
  const searcher = useRef<((query: string) => Gym[]) | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  const focusAfterPhase = useRef<"route" | "form" | null>(null);
  const reviewing = Boolean(initial && !startInSearch);
  // Sem cálculo automático não há cena de rota: ao voltar para esta tela, o local já escolhido aparece no formulário.
  const [phase, setPhase] = useState<"form" | "route">(reviewing && automatic ? "route" : "form");
  const [kept, setKept] = useState<PlaceSelection | undefined>(reviewing && !automatic ? initial : undefined);
  const [leaving, setLeaving] = useState(false);
  const [name, setName] = useState("");
  // "Não encontrei minha academia": nome (obrigatório) + bairro/cidade (opcional), só para a mensagem do WhatsApp.
  const [notListedOpen, setNotListedOpen] = useState(false);
  const [academy, setAcademy] = useState("");
  const [area, setArea] = useState("");
  const [errors, setErrors] = useState<{ name?: boolean; academy?: boolean }>({});
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [found, setFound] = useState<Gym[]>([]);
  const [place, setPlace] = useState<PlaceSelection | undefined>(initial);
  const [revealed, setRevealed] = useState(reviewing);

  useEffect(() => {
    if (focusAfterPhase.current !== phase) return;
    focusAfterPhase.current = null;
    (phase === "route" ? headingRef.current : nameRef.current)?.focus();
  }, [phase, headingRef]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  async function loadSearcher() {
    if (searcher.current) return searcher.current;
    const base = await import("@/data/academias.json");
    searcher.current = createGymSearch(parseGymBase(base.default));
    return searcher.current;
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // O botão fica com aria-disabled (não disabled) durante o carregamento, para não perder o foco.
    if (status === "loading") return;
    const query = normalizeQuery(name);
    setErrors({ name: !query });
    if (!query) return nameRef.current?.focus();

    if (onChooseOrigin && isOriginName(query, originAliases)) {
      setFound([]);
      setNotListedOpen(false);
      setStatus("origin");
      window.requestAnimationFrame(() => outcomeRef.current?.focus());
      return;
    }

    setStatus("loading");
    try {
      const results = (await loadSearcher())(query);
      setFound(results);
      if (results.length > 0) {
        setNotListedOpen(false);
        setStatus("results");
        window.requestAnimationFrame(() => resultsRef.current?.focus());
      } else {
        // Sem resultado: o formulário do WhatsApp já abre, com o nome buscado preenchido.
        setStatus("not-found");
        openNotListed(query);
      }
    } catch {
      // Falha ao carregar a base (rede caiu no meio da visita): a pessoa ainda pode seguir pelo WhatsApp.
      setFound([]);
      setStatus("error");
      openNotListed(query);
    }
  }

  /** Busca sem resultado: o nome buscado substitui o anterior. Pelo botão: mantém o que já foi digitado no formulário. */
  function openNotListed(searched?: string) {
    setNotListedOpen(true);
    setErrors({});
    setAcademy((current) => searched ?? (current || name.trim()));
    window.requestAnimationFrame(() => academyRef.current?.focus());
  }

  function closeNotListed() {
    setNotListedOpen(false);
    setErrors({});
    window.requestAnimationFrame(() => nameRef.current?.focus());
  }

  const notListedPlace: PlaceSelection = {
    name: academy.replace(/\s+/g, " ").trim(),
    address: area.replace(/\s+/g, " ").trim() || undefined,
    confirmation: "pending",
  };
  const notListedLink = automatic && notListedPlace.name ? consultFor(notListedPlace) : undefined;

  function submitNotListed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = normalizeQuery(academy);
    setErrors({ academy: !valid });
    if (!valid) return academyRef.current?.focus();
    if (!automatic) return onConfirm(notListedPlace);
    if (!notListedLink) return academyRef.current?.focus();
    openConsult(notListedLink);
  }

  function choose(gym: Gym) {
    const chosen = toPlace(gym, automatic);
    if (!automatic) return onConfirm(chosen);
    enterPlace(chosen);
  }

  function enterPlace(chosen: PlaceSelection) {
    setPlace(chosen);
    setRevealed(false);
    focusAfterPhase.current = "route";
    window.clearTimeout(leaveTimer.current);
    if (prefersReducedMotion()) {
      setPhase("route");
      return;
    }
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => {
      setLeaving(false);
      setPhase("route");
    }, LEAVE_MS);
  }

  function changePlace() {
    setKept(undefined);
    setPlace(undefined);
    setFound([]);
    setStatus("idle");
    setNotListedOpen(false);
    focusAfterPhase.current = "form";
    setPhase("form");
  }

  const inRoute = phase === "route" && place !== undefined;
  const consult = inRoute ? consultFor(place) : undefined;
  const distanceKm = inRoute ? place.distanceKm : undefined;
  const price = inRoute && !consult && distanceKm !== undefined ? priceFor(distanceKm) : undefined;
  // Mesma referência enquanto o local não muda: um array novo a cada render reiniciaria a cena.
  const latitude = inRoute ? place.latitude : undefined;
  const longitude = inRoute ? place.longitude : undefined;
  const path = useMemo<LatLng[] | undefined>(
    () =>
      origin && latitude !== undefined && longitude !== undefined
        ? [
            [origin.latitude, origin.longitude],
            [latitude, longitude],
          ]
        : undefined,
    [origin, latitude, longitude],
  );
  const originName = origin?.name ?? originFallbackName;
  const withOrigin = (text: string) => text.replaceAll("{origem}", originName);
  const approx = distanceKm === undefined ? "" : formatApproxDistance(distanceKm);
  const announcement =
    inRoute && revealed
      ? [
          `${labels.defined}: ${place.name}.`,
          approx && labels.distanceCaption.replace("{km}", approx),
          price ? `${investmentLabel}: ${formatMoney(price.individual)}${perMonth}.` : consult ? `${consultLabels.price}.` : "",
        ]
          .filter(Boolean)
          .join(" ")
      : "";

  const attribution = (
    <p className="pv-search-notice pv-attributions">
      <a className="pv-attribution" href={labels.attributionUrl} target="_blank" rel="noopener noreferrer">
        {labels.attribution}
        <span className="sr-only">(abre em nova aba)</span>
      </a>
      {automatic && (
        <a className="pv-attribution" href={labels.routingAttributionUrl} target="_blank" rel="noopener noreferrer">
          {labels.routingAttribution}
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      )}
    </p>
  );

  /** Resumo da mensagem, visível antes de abrir o WhatsApp. */
  const preview = (message: string) => (
    <div className="pv-consult-preview">
      <p className="eyebrow text-fg-muted">{consultLabels.previewTitle}</p>
      <p className="pv-consult-message">{message}</p>
    </div>
  );

  const notListedButton = (
    <button type="button" className="pv-back eyebrow" onClick={() => openNotListed()}>
      {labels.notListed}
      <span aria-hidden="true">→</span>
    </button>
  );

  return (
    <div className="pv-place">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <header key={`head-${inRoute ? "route" : "form"}`}>
        <p className="pv-item eyebrow text-accent-text" style={order(0)}>
          {labels.eyebrow}
        </p>
        <h3 ref={headingRef} id={headingId} tabIndex={-1} className="pv-item pv-place-title font-display text-balance" style={order(1)}>
          {labels.title}
        </h3>
        <p className="pv-item mt-4 max-w-xl leading-relaxed text-fg-muted text-pretty" style={order(2)}>
          {labels.text}
        </p>
      </header>

      {!inRoute ? (
        <div key="form" className="pv-item pv-place-layer" data-leaving={leaving ? "" : undefined} style={order(3)}>
          {kept && (
            <div className="pv-outcome pv-kept">
              <p className="eyebrow text-accent-text">{labels.chosen}</p>
              <p className="pv-defined-name font-display">{kept.name}</p>
              {kept.address && <p className="pv-defined-address">{kept.address}</p>}
              <div className="pv-outcome-actions">
                <button type="button" className="pv-continue eyebrow" onClick={() => onConfirm(kept)}>
                  {labels.seeResult}
                  <span aria-hidden="true">→</span>
                </button>
                <button type="button" className="pv-back eyebrow" onClick={changePlace}>
                  <span aria-hidden="true">←</span>
                  {labels.change}
                </button>
              </div>
            </div>
          )}
          {!kept && (
            <>
              <form noValidate onSubmit={search}>
                <label htmlFor={`${id}-name`} className="eyebrow text-fg-muted">
                  {labels.nameLabel}
                </label>
                <div className="pv-search">
                  <SearchIcon />
                  <input
                    ref={nameRef}
                    id={`${id}-name`}
                    type="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    autoCapitalize="words"
                    maxLength={120}
                    required
                    aria-invalid={errors.name || undefined}
                    aria-describedby={errors.name ? `${id}-name-error` : undefined}
                    placeholder={labels.namePlaceholder}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setErrors((current) => ({ ...current, name: false }));
                    }}
                    className="pv-search-input"
                  />
                </div>
                {errors.name && (
                  <p id={`${id}-name-error`} role="alert" className="pv-field-error">
                    {labels.nameError}
                  </p>
                )}

                <button type="submit" className="pv-continue pv-confirm-place eyebrow" aria-disabled={status === "loading" || undefined}>
                  {status === "loading" ? labels.searching : labels.search}
                  <span aria-hidden="true">→</span>
                </button>
              </form>

              <div className="pv-searching" data-active={status === "loading" ? "" : undefined} aria-hidden="true" />
              <p role="status" className="sr-only">
                {status === "loading" ? labels.searching : ""}
              </p>

              {status === "results" && (
                <div className="pv-found">
                  <p ref={resultsRef} tabIndex={-1} className="eyebrow text-accent-text">
                    {found.length === 1 ? labels.resultSingle : labels.resultsMany}
                  </p>
                  <ul className="pv-results" data-single={found.length === 1 ? "" : undefined}>
                    {found.map((gym, index) => (
                      <li key={gym.id} style={order(index)} className="pv-result-item">
                        <button type="button" className="pv-result" onClick={() => choose(gym)}>
                          <span className="pv-result-main">
                            <span className="pv-result-name font-display">{gym.nome}</span>
                            <span className="pv-result-address">{gymAddress(gym)}</span>
                          </span>
                          {automatic && (
                            <span className="pv-result-distance">
                              {gym.distanciaKm === null ? (
                                <span className="pv-result-pending eyebrow">{consultLabels.price}</span>
                              ) : (
                                <>
                                  <span className="eyebrow text-fg-muted">{labels.distanceLabel}</span>
                                  <span className="pv-result-km font-display">{formatApproxDistance(gym.distanciaKm)}</span>
                                </>
                              )}
                            </span>
                          )}
                          <span className="pv-result-select eyebrow">
                            {labels.select}
                            <span aria-hidden="true">→</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {!notListedOpen && <div className="pv-not-listed">{notListedButton}</div>}
                </div>
              )}

              {(status === "not-found" || status === "error") && (
                <div ref={outcomeRef} tabIndex={-1} className="pv-outcome">
                  <p className="pv-outcome-title font-display">
                    {status === "not-found" ? labels.notFoundTitle : labels.searchError}
                  </p>
                  {status === "not-found" && <p className="mt-2 text-fg-muted">{labels.notFound}</p>}
                </div>
              )}

              {status === "origin" && onChooseOrigin && (
                <div ref={outcomeRef} tabIndex={-1} className="pv-outcome pv-outcome-origin">
                  <p className="text-pretty">{withOrigin(labels.originMatch)}</p>
                  <div className="pv-outcome-actions">
                    <button type="button" className="pv-continue eyebrow" onClick={onChooseOrigin}>
                      {withOrigin(labels.originMatchAction)}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              )}

              {status === "idle" && !notListedOpen && <div className="pv-not-listed">{notListedButton}</div>}

              {notListedOpen && (
                <form noValidate className="pv-request" aria-labelledby={`${id}-request-title`} onSubmit={submitNotListed}>
                  <p id={`${id}-request-title`} className="pv-outcome-title font-display">
                    {labels.notListed}
                  </p>
                  <p className="mt-2 text-fg-muted text-pretty">{labels.notListedText}</p>

                  <label htmlFor={`${id}-academy`} className="pv-field-label eyebrow text-fg-muted">
                    {labels.academyLabel} <span className="normal-case tracking-normal">(obrigatório)</span>
                  </label>
                  <div className="pv-search">
                    <input
                      ref={academyRef}
                      id={`${id}-academy`}
                      type="text"
                      autoComplete="off"
                      autoCapitalize="words"
                      maxLength={120}
                      required
                      aria-invalid={errors.academy || undefined}
                      aria-describedby={errors.academy ? `${id}-academy-error` : undefined}
                      value={academy}
                      onChange={(event) => {
                        setAcademy(event.target.value);
                        setErrors((current) => ({ ...current, academy: false }));
                      }}
                      className="pv-search-input pv-search-input-plain"
                    />
                  </div>
                  {errors.academy && (
                    <p id={`${id}-academy-error`} role="alert" className="pv-field-error">
                      {labels.academyError}
                    </p>
                  )}

                  <label htmlFor={`${id}-area`} className="pv-field-label eyebrow text-fg-muted">
                    {labels.areaLabel}
                  </label>
                  <div className="pv-search">
                    <input
                      id={`${id}-area`}
                      type="text"
                      autoComplete="off"
                      autoCapitalize="words"
                      maxLength={AREA_MAX}
                      aria-describedby={`${id}-area-hint`}
                      value={area}
                      onChange={(event) => setArea(event.target.value)}
                      className="pv-search-input pv-search-input-plain"
                    />
                  </div>
                  <p id={`${id}-area-hint`} className="pv-field-hint">
                    {labels.areaHint}
                  </p>

                  {notListedLink && preview(notListedLink.message)}

                  <div className="pv-outcome-actions">
                    <button type="submit" className="pv-continue eyebrow">
                      {automatic ? consultLabels.cta : notListedSubmit}
                      {automatic && <span className="sr-only"> (abre o WhatsApp)</span>}
                      <span aria-hidden="true">→</span>
                    </button>
                    <button type="button" className="pv-back eyebrow" onClick={closeNotListed}>
                      <span aria-hidden="true">←</span>
                      {labels.backToSearch}
                    </button>
                  </div>
                </form>
              )}

              <p className="pv-search-notice">{labels.privacyNotice}</p>
              {attribution}
            </>
          )}
        </div>
      ) : (
        <div key="route" className="pv-place-layer">
          <p className="sr-only">
            {labels.origin}: {originName}. {labels.destination}: {place.name}.
          </p>

          <div className="pv-item" style={order(3)}>
            <RouteScene
              path={path}
              lineKind="straight"
              lineCaption={labels.lineCaption}
              originLabel={labels.origin}
              originName={originName}
              destinationLabel={labels.destination}
              destinationName={place.name}
              instant={reviewing && place === initial}
              settled
              onDrawn={() => setRevealed(true)}
            />
          </div>

          {/* Sempre no layout (oculto até a revelação): o resultado aparece sem empurrar a página. */}
          <div className="pv-distance-area">
            <div className="pv-reveal" data-revealed={revealed ? "" : undefined} aria-hidden={revealed ? undefined : true}>
              <p className="eyebrow text-accent-text">{labels.defined}</p>
              <p className="pv-defined-name font-display">{place.name}</p>
              {place.address && <p className="pv-defined-address">{place.address}</p>}
              {distanceKm !== undefined && (
                <div className="pv-distance-slot">
                  {revealed && (
                    <DistanceReveal
                      instant={reviewing && place === initial}
                      distanceKm={distanceKm}
                      title={labels.distanceLabel}
                      caption={labels.distanceCaption.replace("{km}", approx)}
                    />
                  )}
                </div>
              )}
              {price && (
                <div className="pv-reveal-price">
                  <p className="eyebrow text-fg-muted">{investmentLabel}</p>
                  <p className="pv-price-value font-display">
                    {formatMoney(price.individual)}
                    <span className="pv-price-unit">{perMonth}</span>
                  </p>
                  <p className="pv-price-note">
                    {price.surcharge > 0
                      ? `${formatMoney(price.base)} + ${formatMoney(price.surcharge)} ${labels.surcharge}`
                      : labels.noSurcharge}
                  </p>
                </div>
              )}
              {consult && (
                <div className="pv-reveal-price">
                  <p className="eyebrow text-fg-muted">{investmentLabel}</p>
                  <p className="pv-price-value font-display">{consultLabels.price}</p>
                  <p className="pv-price-note">{consultLabels.priceNote}</p>
                  {preview(consult.message)}
                  <a
                    href={consult.href}
                    target={consult.external ? "_blank" : undefined}
                    rel={consult.external ? "noopener noreferrer" : undefined}
                    className="pv-continue pv-consult-cta eyebrow"
                  >
                    {consultLabels.cta}
                    {consult.external && <span className="sr-only"> (abre o WhatsApp em nova aba)</span>}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              )}
              {distanceKm !== undefined && attribution}
            </div>
          </div>

          <div className="pv-place-actions">
            <button type="button" className="pv-back eyebrow" onClick={changePlace}>
              <span aria-hidden="true">←</span>
              {labels.change}
            </button>
            {/* Sempre no layout (invisível e inerte até a revelação): aparecer depois não desloca a página. */}
            <button
              type="button"
              className="pv-continue pv-see-result eyebrow"
              data-hidden={revealed ? undefined : ""}
              inert={!revealed}
              onClick={() => onConfirm(place)}
            >
              {labels.seeResult}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="pv-search-icon">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="m13 13 4.5 4.5" strokeLinecap="round" />
    </svg>
  );
}
