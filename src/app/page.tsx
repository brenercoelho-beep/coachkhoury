import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { LeadMagnet } from "@/components/sections/LeadMagnet";
import { Method } from "@/components/sections/Method";
import { Objectives } from "@/components/sections/Objectives";
import { Showcase } from "@/components/sections/Showcase";
import { SocialProof } from "@/components/sections/SocialProof";
import { Tools } from "@/components/sections/Tools";
import { Plans } from "@/components/sections/Plans";

/*
 * Jornada: quem é e o que faz (Hero) → o Coach em treino (Destaque em vídeo) → para quem é
 * (Objetivos) → como trabalha (Método)
 * → prova (Resultados) → monte seu plano (Orçamento) → recursos gratuitos
 * (Ferramentas, Material) → conversa (Contato).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Showcase />
      <Objectives />
      <Method />
      <SocialProof />
      <Plans />
      <Tools />
      <LeadMagnet />
      <FinalCta />
    </>
  );
}
