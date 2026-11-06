// Gera a base própria de academias do configurador de planos (`npm run academias`). Rodado à mão, nunca no build.
//
// 1. OpenStreetMap (Overpass API): academias, boxes e centros de treinamento das cidades atendidas
//    (site.ts → plans.location.serviceArea), com bairro pela tag de endereço ou pelo bairro mais próximo no mapa.
// 2. src/data/academias-manuais.json: cadastro manual; vence o automático (mesmo nome a até 300 m = mesmo local).
// 3. openrouteservice (Matrix API, plano gratuito): distância de CARRO da origem (K30X) até cada academia.
//    Precisa de ORS_API_KEY em .env.local. Sem a chave, mantém as distâncias já calculadas na base anterior e
//    deixa as novas sem distância (o site manda essas para o WhatsApp, sem preço).
// Saídas: src/data/academias.json (usado pelo site) e docs/academias-para-revisao.csv (revisão com o cliente).
// Dados do OpenStreetMap: © OpenStreetMap contributors, licença ODbL. Distâncias: © openrouteservice.org by HeiGIT.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { site } from "../src/content/site.ts";
import { distanceCharge } from "../src/lib/plan-builder.ts";
import { compact } from "../src/lib/location/place-search.ts";
import { haversineKm, roundKm } from "../src/lib/location/providers.ts";

const OUTPUT = "src/data/academias.json";
const MANUAL = "src/data/academias-manuais.json";
const CSV = "docs/academias-para-revisao.csv";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const ORS_MATRIX_URL = "https://api.openrouteservice.org/v2/matrix/driving-car";
const USER_AGENT = "CoachKhourySite-academias/1.0 (script manual)";
// Plano gratuito do ORS (Standard, consultado em 2026-11-06): 500 pedidos/dia, 40/min, até 3.500 pares
// origem × destino por pedido. Uma origem + 1.000 destinos por lote fica bem abaixo; pausa entre lotes.
const ORS_BATCH = 1000;
const ORS_PAUSE_MS = 2000;
const SAME_PLACE_KM = 0.3;
const NEAREST_BAIRRO_KM = 2.5;

const { origin, serviceArea } = site.plans.location;
const rule = site.plans.pricing.distance;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function overpass(query) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(OVERPASS_URL, {
      method: "POST",
      headers: { "User-Agent": USER_AGENT, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ data: query }),
    });
    if (response.ok) return (await response.json()).elements;
    // 429/504: servidor comunitário ocupado; espera e tenta de novo.
    if (attempt < 3) await sleep(15_000 * attempt);
    else throw new Error(`Overpass respondeu ${response.status}`);
  }
}

const cityArea = (city) => `area["ISO3166-2"="BR-${serviceArea.state}"]->.uf;
rel(area.uf)["boundary"="administrative"]["admin_level"="8"]["name"="${city}"];
map_to_area->.city;`;

// Academias, boxes e centros de treinamento. Ficam de fora academias ao ar livre (fitness_station) e quadras/pistas.
const gymsQuery = (city) => `[out:json][timeout:120];
${cityArea(city)}
(
  nwr["leisure"="fitness_centre"](area.city);
  nwr["amenity"="gym"](area.city);
  nwr["leisure"="sports_centre"]["sport"~"fitness|crossfit|weightlifting|bodybuilding|functional"](area.city);
  nwr["sport"~"crossfit|fitness|weightlifting|bodybuilding"]["name"]["leisure"!~"fitness_station|pitch|track|park|playground"](area.city);
  nwr["leisure"="sports_centre"][!"sport"]["name"~"academia|fitness|crossfit|gym",i](area.city);
);
out center tags;`;

const bairrosQuery = (city) => `[out:json][timeout:60];
${cityArea(city)}
node["place"~"^(suburb|neighbourhood|quarter)$"]["name"](area.city);
out;`;

const pointOf = (element) =>
  element.type === "node" ? { latitude: element.lat, longitude: element.lon } : element.center && { latitude: element.center.lat, longitude: element.center.lon };

function nearestBairro(point, bairros) {
  let best;
  for (const bairro of bairros) {
    const km = haversineKm(point, bairro);
    if (km <= NEAREST_BAIRRO_KM && (!best || km < best.km)) best = { km, name: bairro.name };
  }
  return best?.name ?? "";
}

async function fromOpenStreetMap() {
  const gyms = [];
  for (const city of serviceArea.cities) {
    const elements = await overpass(gymsQuery(city));
    const bairros = (await overpass(bairrosQuery(city))).map((node) => ({ name: node.tags.name, latitude: node.lat, longitude: node.lon }));
    let named = 0;
    for (const element of elements) {
      const point = pointOf(element);
      const nome = element.tags?.name?.trim();
      if (!point || !nome) continue;
      named++;
      const tags = element.tags;
      gyms.push({
        id: `osm:${element.type}/${element.id}`,
        nome,
        bairro: (tags["addr:suburb"] ?? tags["addr:neighbourhood"] ?? tags["addr:district"] ?? nearestBairro(point, bairros)).trim(),
        cidade: city,
        lat: point.latitude,
        lng: point.longitude,
        fonte: "OpenStreetMap",
      });
    }
    console.log(`${city}: ${elements.length} elementos, ${named} com nome, ${bairros.length} bairros de referência`);
    await sleep(3000);
  }
  return gyms;
}

const near = (a, b) => haversineKm({ latitude: a.lat, longitude: a.lng }, { latitude: b.lat, longitude: b.lng }) <= SAME_PLACE_KM;
const sameName = (a, b) => compact(a.nome) === compact(b.nome);

/** Manual primeiro; do automático, sai o que repete um local já mantido (mesmo nome a até 300 m). */
function merge(manual, automatic) {
  const kept = [...manual];
  for (const gym of automatic) {
    if (!kept.some((other) => sameName(other, gym) && near(other, gym))) kept.push(gym);
  }
  return kept;
}

async function drivingDistances(gyms, apiKey) {
  const result = new Map();
  for (let start = 0; start < gyms.length; start += ORS_BATCH) {
    const batch = gyms.slice(start, start + ORS_BATCH);
    const response = await fetch(ORS_MATRIX_URL, {
      method: "POST",
      headers: { Authorization: apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        locations: [[origin.longitude, origin.latitude], ...batch.map((gym) => [gym.lng, gym.lat])],
        sources: [0],
        destinations: batch.map((_, index) => index + 1),
        metrics: ["distance"],
        units: "km",
      }),
    });
    if (!response.ok) throw new Error(`openrouteservice respondeu ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const distances = (await response.json()).distances?.[0] ?? [];
    batch.forEach((gym, index) => {
      const km = distances[index];
      // null = sem rota encontrada: fica sem distância (vai para o WhatsApp), nunca uma distância inventada.
      if (typeof km === "number" && Number.isFinite(km)) result.set(gym.id, roundKm(km));
    });
    if (start + ORS_BATCH < gyms.length) await sleep(ORS_PAUSE_MS);
  }
  return result;
}

function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback;
}

const formatKm = (km) => (km === null ? "" : String(km).replace(".", ","));

function band(km) {
  if (km === null) return { faixa: "sem distância calculada", adicional: "sob consulta" };
  const charge = distanceCharge(km, rule);
  if (charge.kind === "consult") return { faixa: `acima de ${rule.maxKm} km`, adicional: "sob consulta" };
  if (charge.surcharge === 0) return { faixa: `até ${rule.freeUpToKm} km`, adicional: "R$ 0" };
  const upper = rule.freeUpToKm + (charge.surcharge / rule.stepAmount) * rule.stepKm;
  return { faixa: `${formatKm(upper - rule.stepKm + 0.1)}–${upper} km`, adicional: `R$ ${charge.surcharge}` };
}

const csvCell = (value) => (/[;"\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));

async function main() {
  const apiKey = process.env.ORS_API_KEY?.trim();
  const previous = new Map(readJson(OUTPUT, { academias: [] }).academias.map((gym) => [gym.id, gym.distanciaKm]));
  const manual = readJson(MANUAL, []);

  const gyms = merge(manual, await fromOpenStreetMap());
  let distances = new Map();
  if (apiKey) {
    distances = await drivingDistances(gyms, apiKey);
    console.log(`openrouteservice: ${distances.size} de ${gyms.length} distâncias de carro calculadas`);
  } else {
    console.warn("ORS_API_KEY ausente (.env.local): mantidas as distâncias da base anterior; academias novas ficam sem distância.");
  }

  const academias = gyms
    .map((gym) => ({ ...gym, distanciaKm: distances.get(gym.id) ?? gym.distanciaKm ?? previous.get(gym.id) ?? null }))
    .sort((a, b) => a.cidade.localeCompare(b.cidade, "pt-BR") || a.nome.localeCompare(b.nome, "pt-BR"));

  writeFileSync(
    OUTPUT,
    `${JSON.stringify(
      {
        geradoEm: new Date().toISOString().slice(0, 10),
        origem: { nome: origin.name, lat: origin.latitude, lng: origin.longitude },
        atribuicao: ["© OpenStreetMap contributors (ODbL)", "Distâncias: © openrouteservice.org by HeiGIT"],
        academias,
      },
      null,
      1,
    )}\n`,
  );

  // Separador ";" e BOM: abre direto no Excel em português, com acentos.
  const header = ["nome", "bairro", "cidade", "distância de carro (km)", "faixa", "adicional"];
  const rows = academias.map((gym) => {
    const { faixa, adicional } = band(gym.distanciaKm);
    return [gym.nome, gym.bairro, gym.cidade, formatKm(gym.distanciaKm), faixa, adicional].map(csvCell).join(";");
  });
  writeFileSync(CSV, `﻿${[header.join(";"), ...rows].join("\n")}\n`);

  const withDistance = academias.filter((gym) => gym.distanciaKm !== null).length;
  console.log(`${academias.length} academias (${manual.length} manuais) → ${OUTPUT}; ${withDistance} com distância de carro; revisão → ${CSV}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
