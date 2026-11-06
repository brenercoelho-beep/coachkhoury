import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// A barra de endereço do celular muda a altura da janela a cada scroll; recalcular ali gera saltos.
ScrollTrigger.config({ ignoreMobileResize: true });

const revealed = "inset(0% 0% 0% 0%)";

/*
 * Velocidade da montagem. O scroll define o progresso-alvo; o progresso visual o persegue com
 * suavização exponencial e um teto de velocidade, para um swipe rápido não montar o logo de uma vez.
 * MAX_RATE = fração da linha do tempo por segundo: 0,5 → a formação inteira leva no mínimo ~1,8 s.
 */
const MAX_RATE = 0.5;
const SMOOTHING = { desktop: 0.3, mobile: 0.2 }; // constante de tempo da aproximação, em segundos

interface HeroIntroMotionOptions {
  /** Avisa quando a abertura entra ou sai da tela, para o vídeo não rodar escondido. */
  onVisibilityChange: (visible: boolean) => void;
  /** Avisa quando o logo termina (ou deixa de estar) formado, conforme a linha do tempo avança ou volta. */
  onFormedChange: (formed: boolean) => void;
}

/**
 * Direção de movimento da abertura. Os estados iniciais também estão no CSS (globals.css,
 * "Abertura do hero"), com os mesmos valores, para não haver salto entre o HTML do servidor e o GSAP.
 * O vídeo nunca é controlado pelo scroll: roda na velocidade natural; o scroll conduz só a composição.
 */
export function createHeroIntroMotion(root: HTMLElement, { onVisibilityChange, onFormedChange }: HeroIntroMotionOptions) {
  const q = gsap.utils.selector(root);
  const [spacer] = q('[data-intro="spacer"]');
  const [content] = q('[data-intro="content"]');
  const mm = gsap.matchMedia();

  mm.add(
    { desktop: "(min-width: 48rem)", motion: "(prefers-reduced-motion: no-preference)" },
    (context) => {
      const { desktop, motion } = context.conditions as { desktop: boolean; motion: boolean };
      if (!motion) return;
      // Navegador sem `@media (scripting)` (ex.: Safari < 17): o CSS não criou o espaçador nem os
      // estados iniciais, então não há o que animar. Fica a composição final, estática.
      if (!spacer || spacer.getBoundingClientRect().height === 0) {
        root.dataset.state = "static";
        return;
      }
      // Desliga a rede de segurança do CSS ("Abertura do hero"): daqui em diante quem controla é o GSAP.
      root.dataset.state = "animated";

      const title = q('[data-intro-layer="title"]');
      gsap.set(title, { transformOrigin: "50% 25%" }); // centro da palavra de cima, não do logo inteiro

      // Unidades de tempo relativas: o progresso do scroll pelo espaçador vira progresso da linha do tempo
      // (conduzida abaixo, com teto de velocidade, em vez do `scrub`).
      const build = gsap.timeline({ paused: true });

      build
        // 1–2. Atmosfera: o véu abre e deixa a fumaça e a luz do vídeo aparecerem.
        .fromTo(q('[data-intro="cue"]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8, ease: "power1.out" }, 0)
        .fromTo(q('[data-intro="veil"]'), { opacity: 0.72 }, { opacity: 0.4, duration: 3.2, ease: "sine.inOut" }, 0)
        // 3. Contraluz vermelha e a barra: preta, ela só existe recortada contra a luz.
        .fromTo(
          q('[data-intro="glow"]'),
          { opacity: 0, scaleX: 0.2 },
          { opacity: 0.65, scaleX: 1, duration: 2.6, ease: "power3.inOut" },
          1.2,
        )
        .fromTo(
          q('[data-intro-layer="symbol"]'),
          { opacity: 0, clipPath: "inset(0% 50% 0% 50%)" },
          { opacity: 1, clipPath: revealed, duration: 2.4, ease: "power3.inOut" },
          1.8,
        )
        // 4. KHOURY é escrito da esquerda para a direita.
        .fromTo(
          q('[data-intro-layer="name"]'),
          { clipPath: "inset(0% 100% 0% 0%)", yPercent: 3 },
          { clipPath: revealed, yPercent: 0, duration: 2.4, ease: "power2.inOut" },
          3.8,
        )
        // 5. COACH assenta de cima, com mais peso. Blur só no desktop: é caro para GPUs de celular.
        .fromTo(
          title,
          { opacity: 0, scale: 1.08, yPercent: -3, ...(desktop && { filter: "blur(10px)" }) },
          { opacity: 1, scale: 1, yPercent: 0, ...(desktop && { filter: "blur(0px)" }), duration: 2.2, ease: "expo.out" },
          5.6,
        )
        // 6. O contorno fecha o selo e o conjunto avança um pouco: a profundidade vem da escala.
        .fromTo(q('[data-intro="logo"]'), { scale: 0.955 }, { scale: 1, duration: 2.8, ease: "power2.out" }, 6.8)
        .to(q('[data-intro="glow"]'), { opacity: 0.35, duration: 1.8, ease: "sine.inOut" }, 7.2);
      // Contorno é opcional (o logo atual não tem). Termina antes do tween acima: a duração não muda sem ele.
      const outline = q('[data-intro-layer="outline"]');
      if (outline.length) build.fromTo(outline, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: "power2.out" }, 7.2);

      // Fim do último tween de formação: a partir daqui o logo está completo e o cabeçalho pode entrar.
      const formedAt = build.duration();
      // 7. Pausa: a composição fica parada por um trecho antes de o conteúdo chegar.
      build.to({}, { duration: 1 });

      // Brilho nas anilhas quando o logo termina de se formar: um pulso em tempo real (não preso ao scroll),
      // curto e só na ida, para não piscar a cada vaivém do scroll em torno do fim.
      const plateGlow = gsap
        .timeline({ paused: true })
        .to(q('[data-intro="plate-glow"]'), { opacity: 0.55, duration: 0.45, ease: "power2.out" })
        .to(q('[data-intro="plate-glow"]'), { opacity: 0, duration: 0.9, ease: "power2.in" });

      let formed = false;
      onFormedChange(false);
      build.eventCallback("onUpdate", () => {
        const now = build.time() >= formedAt;
        if (now === formed) return;
        onFormedChange((formed = now));
        if (now && !plateGlow.isActive()) plateGlow.restart();
      });

      // Afastamento lento do vídeo (desktop) em sentido oposto ao logo, separando os planos.
      if (desktop) {
        build.fromTo(q('[data-intro="media"]'), { scale: 1.06 }, { scale: 1, duration: build.duration(), ease: "none" }, 0);
      }

      // Condução da linha do tempo: o `scrub` alcança o scroll num tempo fixo, qualquer que seja a
      // distância, e um swipe forte montava o logo em ~0,2 s. Aqui a página rola livre e só a
      // progressão visual tem velocidade máxima. Mesmo intervalo de scroll de antes.
      let target = 0;
      const driver = ScrollTrigger.create({
        trigger: spacer,
        start: "top bottom",
        end: "bottom bottom",
        onUpdate: (self) => {
          target = self.progress;
        },
      });
      // Quem chega já rolado (âncora, reload) vê o estado certo na hora, sem esperar a montagem.
      target = driver.progress;
      build.progress(target);

      const smoothing = desktop ? SMOOTHING.desktop : SMOOTHING.mobile;
      const follow = (_time: number, deltaMs: number) => {
        const current = build.progress();
        const gap = target - current;
        if (gap === 0) return;
        if (Math.abs(gap) < 0.0005) {
          build.progress(target);
          return;
        }
        const seconds = Math.min(deltaMs, 100) / 1000; // aba em segundo plano não gera salto
        const eased = gap * (1 - Math.exp(-seconds / smoothing));
        const limit = MAX_RATE * seconds;
        build.progress(current + Math.max(-limit, Math.min(limit, eased)));
      };
      gsap.ticker.add(follow);
      // Com o conteúdo cobrindo o palco o logo não aparece: vai direto ao fim, para quem desce por
      // âncora (rolagem suave) não ficar sem cabeçalho esperando uma montagem que ninguém vê.
      ScrollTrigger.create({ trigger: content, start: "top top", onEnter: () => build.progress(1) });

      // 8. Quando o conteúdo sobe, o logo recua cedo (antes de o título alcançá-lo) e vira textura ao fundo.
      gsap
        .timeline({ scrollTrigger: { trigger: content, start: "top bottom", end: "top 55%", scrub: 0.6 } })
        .fromTo(
          q('[data-intro="composition"]'),
          { opacity: 1, scale: 1, yPercent: 0 },
          { opacity: 0.1, scale: 0.94, yPercent: -8, ease: "power2.out" },
          0,
        )
        .fromTo(q('[data-intro="shade"]'), { opacity: 0 }, { opacity: 0.6, ease: "none" }, 0);

      return () => {
        plateGlow.kill();
        gsap.ticker.remove(follow);
        delete root.dataset.state;
      };
    },
  );

  const visibility = ScrollTrigger.create({
    trigger: root,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => onVisibilityChange(self.isActive),
  });
  // `onToggle` só dispara na mudança de estado; o estado inicial é informado aqui.
  onVisibilityChange(visibility.isActive);

  return () => {
    visibility.kill();
    mm.revert();
  };
}
