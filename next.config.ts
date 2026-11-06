import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/*
 * Só afeta `next dev`: o Next bloqueia recursos de desenvolvimento pedidos por outro host que não
 * localhost, e a página abre sem hidratar (sem JS). Para testar no celular pela rede local
 * (http://IP-desta-máquina:3000), libera os IPv4 desta própria máquina — é o host que o celular digita.
 */
const lanAddresses = Object.values(networkInterfaces())
  .flat()
  .flatMap((net) => (net && net.family === "IPv4" && !net.internal ? [net.address] : []));

/*
 * Site 100% estático (`next build` gera a pasta out/), publicado no Cloudflare Pages.
 * - Sem servidor, não há otimização de imagem sob demanda: as imagens já estão em WebP no tamanho de uso.
 * - Cabeçalhos de segurança ficam em public/_headers (lido pelo Cloudflare Pages), não em headers().
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  allowedDevOrigins: lanAddresses,
};

export default nextConfig;
