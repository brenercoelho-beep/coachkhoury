# Relatório da Etapa

## 1. Objetivo
Preparar os assets reais do Coach Khoury (4 fotos e 1 vídeo fornecidos em `C:\Users\Brener\Downloads\Khoury`)
para uso na landing page: copiar, renomear, inspecionar, otimizar, criar versões de 8 segundos do vídeo e
integrar um vídeo de 8 s em uma nova seção de destaque logo após a abertura cinematográfica. Etapa conduzida
em passos pedidos pelo usuário, com validação entre eles. As 4 fotos ficaram fora da integração, por pedido
explícito.

## 2. Data
2026-09-26 (obtida com `date +%Y-%m-%d` no Bash).

## 3. O que foi realizado

**3.1 Cópia e renomeação**
- Criadas as pastas `public/media/khoury/images/` e `public/media/khoury/video/`.
- Arquivos copiados e renomeados. As fotos foram abertas e a correspondência foi decidida pelo conteúdo;
  coincidiu com a ordem numérica.
  - `IMG_0742.JPG` → `khoury-coach.jpg` (dando aula, camiseta preta, headset)
  - `IMG_0743.JPG` → `khoury-training-01.jpg` (regata verde "Team Khoury")
  - `IMG_0744.JPG` → `khoury-training-02.jpg` (regata verde, barra nas mãos)
  - `IMG_0746.JPG` → `khoury-performance-bw.jpg` (P&B, pulando corda)
  - `Sequência 01_10.mp4` → `khoury-training.mp4`
- O SHA-256 de cada cópia é idêntico ao do original. Os originais em Downloads não foram alterados:
  continuam 5 arquivos, com os mesmos tamanhos e data de modificação 2026-09-26 16:10:36.

**3.2 Inspeção dos assets (somente leitura)**
- Imagens: `khoury-coach.jpg` com 3953×5930 (11,10 MB); as outras três com 1867×2800 (0,78–1,36 MB).
  Todas em sRGB, 240 dpi, sem tag EXIF de orientação.
- Vídeo original: 900×1600, 16,167 s, 24 fps (388 quadros), H.264 High 4.2, AAC estéreo 44,1 kHz,
  ~7,9 Mbps, 15,29 MB, `moov` no início.
- Na primeira leitura manual do MP4, um erro de conversão de bytes gerou números incoerentes. Foi corrigido,
  e os valores depois conferem com o `ffprobe`.

**3.3 Otimização das imagens (sharp 0.35.4, já presente em `node_modules` como dependência do Next)**
- Conversão para WebP 1600×2400 (lanczos3, qualidade 85, effort 6, smartSubsample). Os metadados EXIF foram
  removidos.

| Imagem | Antes | Depois | Redução |
|---|---|---|---|
| khoury-coach | 11.634.077 B | 334.386 B | −97,1% |
| khoury-training-01 | 1.431.130 B | 211.498 B | −85,2% |
| khoury-training-02 | 1.381.213 B | 202.462 B | −85,3% |
| khoury-performance-bw | 816.633 B | 78.192 B | −90,4% |
| Total | 14,56 MB | 0,79 MB | −94,6% |

- Validação visual: recorte do rosto em 100%, comparando o original reduzido e o WebP. Não houve diferença
  visível.
- As cópias JPG em `public/` foram removidas, conforme autorizado ("manter JPG só se houver necessidade").
  Os originais seguem em Downloads.

**3.4 Otimização do vídeo (FFmpeg 9.0.2)**
- `khoury-training-web.mp4`: H.264 High 4.0, CRF 22, preset veryslow, yuv420p, cores bt709, GOP 48,
  sem áudio, `+faststart`, sem cortes.
  - Tamanho: 16.030.726 B → 7.483.401 B (−53,3%).
  - Qualidade frente ao original: PSNR médio 45,0 dB (mín. 42,7), SSIM 0,980.

**3.5 Versões de 8 segundos**
- `khoury-training-web-8s.mp4`: primeiros 8 s (0–8 s) do **original**, com os mesmos parâmetros da versão
  web. Tem 192 quadros e 3.631.578 B. Foi gerado antes de chegar a mensagem do usuário que redefiniu o pedido.
- `khoury-training-8s.mp4`: trecho de 3,0 s a 11,0 s da **versão web**, CRF 20, 192 quadros, 4.268.040 B.
  - Critério de escolha: movimento medido por diferença entre quadros (`tblend` + `signalstats`), mosaicos
    de quadros e pontos de entrada/saída conferidos a 4 quadros/s.
  - Os 0–3 s são a parte mais parada. O corte entra no agachamento que antecede o clean e sai com a barra
    apoiada nos ombros.
  - Qualidade frente ao mesmo trecho da versão web: PSNR médio 48,6 dB.
- Os dois são trechos contínuos (um único corte por arquivo). A detecção de cena (`scene > 0,25`) não
  apontou cortes no vídeo.
- Nenhuma versão foi apagada. O original `khoury-training.mp4` segue em `public/`, por pedido do usuário.

**3.6 Integração do vídeo na landing page**
- Vídeo usado, por escolha explícita do usuário: `khoury-training-web-8s.mp4`.
- Pôster extraído do próprio vídeo, no quadro de t = 5,5 s (WebP 900×1600, 58.748 B).
- Novo tipo `ShowcaseContent` e campo opcional `showcase` em `SiteContent`, com os dados em `site.ts`.
- Nova seção `Showcase` (componente de servidor), inserida em `page.tsx` logo após `<Hero />` e antes de
  `<Objectives />` e `<Method />`.
- Novo componente cliente `ShowcaseVideo`:
  - Toca sem som, em loop e dentro da página (`playsInline`), sem controles nativos.
  - O arquivo só é pedido via IntersectionObserver (`rootMargin: 25% 0px`), com `preload="none"`.
  - Pausa fora da tela.
  - Com movimento reduzido, economia de dados, formato não suportado ou autoplay bloqueado, fica só o pôster.
  - O vídeo aparece sobre o pôster com um fade de 1,2 s.
  - Botão discreto de pausar/reproduzir, exigido pela WCAG 2.2.2.
- Layout em `globals.css`, com o quadro sempre na proporção do arquivo (`--ratio`):
  - no celular, largura total, limitada pela altura da tela;
  - do tablet em diante, centralizado com altura de até `min(84svh, 56rem)`;
  - degradê nas bordas, luz ambiente vermelha fraca e o nome "KHOURY" vazado ao fundo (textura que já
    existia no hero).
- Entrada no scroll com o `Reveal` existente.
- Nenhum texto visível foi criado. A seção tem só o nome acessível "Coach Khoury em treino".

## 4. Arquivos e pastas criados
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\` (com `images\` e `video\`)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\images\khoury-coach.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\images\khoury-training-01.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\images\khoury-training-02.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\images\khoury-performance-bw.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\video\khoury-training.mp4` (cópia do original)
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\video\khoury-training-web.mp4`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\video\khoury-training-web-8s.mp4`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\video\khoury-training-8s.mp4`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\public\media\khoury\video\khoury-training-web-8s-poster.webp`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\sections\Showcase.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\src\components\media\ShowcaseVideo.tsx`
- `C:\Users\Brener\Documents\PROJETOS SITES\FITNESS-PREMIUM-TEMPLATE\docs\relatorios\09-assets-reais-e-destaque-video.md` (este relatório)

Os arquivos auxiliares (script de conversão, mosaicos, dados de movimento) ficaram na pasta temporária da
sessão, fora do projeto.

## 5. Arquivos modificados
- `src/content/types.ts`: tipo `ShowcaseContent` e campo `showcase?` em `SiteContent`.
- `src/content/site.ts`: bloco `showcase` (vídeo, pôster, dimensões, rótulos).
- `src/app/page.tsx`: import e `<Showcase />` após `<Hero />`, e comentário da jornada atualizado.
- `src/app/globals.css`: novo bloco "Destaque em vídeo" (`.showcase-frame`, `.showcase-fade`,
  `.showcase-glow`, `.showcase-video`).

## 6. Arquivos removidos
Cópias JPG criadas nesta mesma etapa e removidas após a geração dos WebP (os originais seguem em Downloads):
- `public/media/khoury/images/khoury-coach.jpg`
- `public/media/khoury/images/khoury-training-01.jpg`
- `public/media/khoury/images/khoury-training-02.jpg`
- `public/media/khoury/images/khoury-performance-bw.jpg`

## 7. Agentes utilizados
Nenhum agente especializado foi utilizado.

## 8. Skills utilizadas
- `relatorio-etapa`: geração deste relatório.

## 9. Dependências
Nenhuma dependência npm foi instalada, atualizada ou removida (`package.json` inalterado).
- **Ferramenta de sistema instalada, com autorização do usuário:** FFmpeg 9.0.2 (`winget install --id
  Gyan.FFmpeg`), fora do projeto.
  - Local: `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg_...\ffmpeg-9.0.2-full_build\bin`.
  - O PATH só vale em terminais novos.
- O `sharp` 0.35.4 foi usado a partir de `node_modules` (dependência transitiva do Next), sem instalação.

## 10. Verificações e testes
- Hash SHA-256 de originais × cópias: iguais (5/5).
- Metadados das imagens (System.Drawing / sharp) e do vídeo (`ffprobe`), conforme a seção 3.
- Comparação visual do WebP em 100% (recorte do rosto): sem diferença visível.
- PSNR/SSIM dos vídeos gerados (valores na seção 3).
- `moov` antes de `mdat` confirmado em `khoury-training-web.mp4`, `-web-8s.mp4` e `-8s.mp4`. Nenhum dos três
  tem trilha de áudio.
- `npm run typecheck`: passou.
- `npm run lint`: passou, sem avisos.
- `npm run test`: 11/11 passaram.
- **Não verificado:**
  - build (não solicitado; o usuário pediu para não rodar);
  - execução no navegador;
  - aparência da seção nas larguras de 320 a 1440 px;
  - autoplay em celular físico;
  - comportamento do botão de pausa na prática;
  - desempenho medido (Lighthouse / Core Web Vitals).

## 11. Problemas encontrados
- Não havia `ffprobe`/`ffmpeg` na máquina: foi instalado via winget, com autorização.
- Erro na minha leitura manual do MP4: faltou converter os bytes para inteiro antes do deslocamento de bits.
  Foi corrigido na hora.
- O nome `Sequência 01_10.mp4` falhou em uma busca por caminho literal por causa do "ê". Resolvido com busca
  por curinga.
- O filtro `drawtext` do FFmpeg falhou por falta de configuração do Fontconfig. O mosaico foi refeito sem
  rótulos.
- Em uma resposta, informei 3,63 MB para `khoury-training-web-8s.mp4`. O correto é 3,46 MB, e o erro foi
  corrigido na resposta seguinte.
- Houve ambiguidade de pedido: o usuário pediu um corte de 8 s e, durante a execução, redefiniu origem, nome e
  critério. Por isso existem dois arquivos de 8 s.
- **Conflito entre pedido e regra:** o usuário pediu vídeo "sem controles visíveis", e o CLAUDE.md exige WCAG
  2.2 AA. Resolvido com um botão discreto de pausa (WCAG 2.2.2), sem controles nativos, e comunicado ao
  usuário.

## 12. Decisões técnicas
- **WebP mestre em 1600×2400:** o `next/image` gera as versões responsivas e AVIF a partir dele, então um
  único mestre por foto basta. Mais que isso infla o repositório; menos limitaria telas retina.
- **FFmpeg via winget, e não `ffmpeg-static` via npm:** evita ~70–80 MB em `node_modules` e mudança no
  `package.json` para uma ferramenta que só é usada na produção dos assets.
- **Parâmetros do vídeo web:**
  - CRF 22 com preset veryslow: melhor relação peso/qualidade, com perda imperceptível.
  - Nível 4.0 e yuv420p: compatibilidade ampla.
  - GOP de 2 s: loop e posicionamento no vídeo mais suaves.
  - Sem áudio: o uso previsto é de fundo.
- **CRF 20 no `-8s.mp4`:** reduz a perda na segunda compressão, já que a origem era a versão web, como pedido.
- **Vídeo carregado por JavaScript, e não pelo atributo `autoPlay`:** permite adiar o download até a seção se
  aproximar, pausar fora da tela e respeitar movimento reduzido e economia de dados. O efeito para o usuário é
  o mesmo do autoplay.
- **Seção sem texto:** evita copy inventada. O nome acessível descreve o conteúdo do vídeo.
- **Proporção pelo arquivo (`width`/`height` no conteúdo):** o componente fica reutilizável em outros
  projetos, com qualquer proporção, sem cortar o vídeo.
- **Pôster em t = 5,5 s, e não o primeiro quadro:** o primeiro quadro é o mais parado. O fade de 1,2 s disfarça
  a troca do pôster para o vídeo.
- **Estrutura igual à do hero:** a seção `Showcase` segue o padrão de seção de servidor com mídia em
  componente cliente (`HeroIntro`/`HeroMedia`), e o botão de pausa repete o visual da abertura.

## 13. O que NÃO foi realizado
- Integração das 4 fotos (fora do escopo, por pedido do usuário).
- Build (`npm run build`), por pedido do usuário.
- Teste no navegador, em celular físico e medição de desempenho.
- Remoção de qualquer vídeo, incluindo o original de 15 MB em `public/` e o `-web-8s.mp4`/`-8s.mp4` não usado.
  O usuário pediu para manter todos até a validação.
- Aceleração do vídeo (adiada pelo usuário).
- Versão específica menor para celular ou compressão mais agressiva (apenas sugerida).
- Auditoria pelo agente `auditor`.
- Atualização de `docs/arquitetura.md` com o novo tipo `ShowcaseContent`.

## 14. Pendências
1. **Usuário:** validar visualmente a seção em `next dev` (celular e desktop) e confirmar qual vídeo de 8 s
   fica.
   - `-web-8s`: 0–8 s, começa parado.
   - `-8s`: 3–11 s, trecho de maior movimento.
   - Se trocar, é preciso gerar um pôster do arquivo escolhido.
2. Confirmar se o botão de pausa discreto é aceito (ou decidir conscientemente abrir mão do WCAG 2.2.2).
3. Depois da validação, retirar de `public/` os vídeos não usados, principalmente o original de 15,29 MB, que
   seria publicado junto.
4. Avaliar o peso do vídeo no celular (3,46–4,07 MB): medir e, se preciso, aplicar CRF maior ou uma versão
   mobile.
5. Confirmar com o cliente o uso de marcas de terceiros visíveis nas fotos e no vídeo (KBOX CrossFit, MONSTAR
   e outras), além da autorização das pessoas que aparecem ao fundo do vídeo.
6. Integrar as 4 fotos WebP (próximos passos pedidos pelo usuário).
7. Auditoria da etapa pelo `auditor` (CLAUDE.md §20).
8. Documentar `ShowcaseContent` em `docs/arquitetura.md`.
9. Pendências herdadas dos relatórios 04 a 08.

## 15. Próxima etapa
Recomendada (não executada): validação visual da seção de vídeo no navegador (larguras de 320 a 1440 px e
celular real) e a decisão sobre qual vídeo de 8 s manter. Depois, a integração das fotos e a auditoria.

## 16. Estado atual do projeto
Next.js 16 com a landing do Coach Khoury:
- **Abertura cinematográfica:** inalterada nesta etapa.
- **Assets reais em `public/media/khoury/`:**
  - 4 fotos em WebP 1600×2400 (0,79 MB no total), ainda não usadas na página;
  - 4 vídeos, todos mantidos: original de 15,29 MB, web de 7,14 MB, `-web-8s` de 3,46 MB (em uso) e `-8s`
    de 4,07 MB;
  - 1 pôster.
- **Nova seção "Destaque em vídeo"** entre o hero e Objetivos:
  - implementada, com typecheck, lint e 11/11 testes passando;
  - **não verificada no navegador e sem build nesta etapa.**
- **Ambiente:** FFmpeg 9.0.2 instalado no sistema via winget.
- Continua valendo dos relatórios anteriores: conteúdo pendente, `noindex`, formulário sem envio, laboratório
  `/hero-test` a remover antes de publicar, sem git e sem deploy.
