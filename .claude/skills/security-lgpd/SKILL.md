---
name: security-lgpd
description: Práticas de segurança web e conformidade com a LGPD - formulários, validação, anti-spam, segredos, cabeçalhos, cookies, consentimento, dados de saúde e direitos do titular. Use ao criar formulários, integrações, calculadoras ou scripts de rastreamento, e antes de publicar.
---

# Security & LGPD

> Esta skill traz boas práticas técnicas. Textos jurídicos (política de privacidade, termos, cookies) são modelos e devem ser revisados por profissional jurídico.

## 1. Formulários e APIs
- Validação no servidor com schema (tipos, tamanhos máximos, formatos); validação no cliente é só UX.
- Sanitizar/escapar dados antes de exibir ou enviar por e-mail (evita XSS e injeção de cabeçalhos).
- Anti-spam: honeypot + rate limiting por IP; captcha apenas se necessário (preferir opções menos invasivas).
- Respostas de erro genéricas ao usuário; detalhes só em logs do servidor, **sem dados pessoais**.
- Não colocar dados pessoais em URLs/query strings.

## 2. Segredos
- Chaves e tokens somente em variáveis de ambiente do servidor.
- Nunca expor segredos em variáveis públicas do cliente (ex.: prefixo `NEXT_PUBLIC_` no Next.js torna a variável visível no navegador).
- `.env*` no `.gitignore`; fornecer `.env.example` sem valores reais.

## 3. Cabeçalhos e transporte
- HTTPS obrigatório; HSTS.
- Content-Security-Policy o mais restritiva possível, listando só os domínios de terceiros necessários.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` desabilitando o que não é usado, proteção contra framing (`frame-ancestors`).
- Links externos em nova aba com `rel="noopener noreferrer"`.

## 4. Dependências
- Mínimas, mantidas e auditadas (ex.: `npm audit`); versões travadas pelo lockfile.

## 5. LGPD — princípios aplicados
- **Finalidade e minimização:** colete só o necessário para responder ao lead.
- **Transparência:** no formulário, diga para que os dados serão usados e linke a Política de Privacidade.
- **Base legal:** defina (ex.: consentimento ou procedimentos preliminares a contrato a pedido do titular). Se for consentimento, checkbox **não pré-marcado** e registro de quando foi dado.
- **Retenção:** defina por quanto tempo os leads são guardados e como são excluídos.
- **Compartilhamento:** liste operadores (provedor de e-mail, CRM, hospedagem, planilhas).
- **Direitos do titular:** canal claro para acesso, correção e exclusão.
- **Segurança:** acesso restrito aos dados coletados.

## 6. Dados de saúde (sensíveis)
Peso, altura, medidas, % de gordura, lesões, doenças, medicamentos, gestação são **dados pessoais sensíveis** (LGPD, art. 5º, II, e art. 11).
- Não coletar em formulário de lead salvo necessidade real.
- Calculadoras: processar no navegador e não enviar/armazenar.
- Se for indispensável coletar (ex.: anamnese), exigir consentimento específico e destacado, com finalidade clara, e tratar fora do formulário público de lead quando possível.

## 7. Cookies e rastreamento
- Cookies estritamente necessários podem funcionar sem consentimento.
- Analytics de marketing, pixels e remarketing: carregar **somente após consentimento**.
- Banner com opções equivalentes de aceitar e recusar, e forma de alterar a escolha depois.

## 8. Imagens de alunos
- Autorização de uso de imagem por escrito, específica para o site/redes; guardar a autorização fora do repositório.
- Remover a imagem se a autorização for revogada.

## Inventário de dados (preencher por projeto)
| Dado | Onde é coletado | Finalidade | Base legal | Retenção | Compartilhado com |
|---|---|---|---|---|---|
| [PREENCHER] | | | | | |

## Checklist rápido
- [ ] Validação no servidor + anti-spam
- [ ] Nenhum segredo exposto
- [ ] Cabeçalhos de segurança
- [ ] Finalidade + link de política no formulário
- [ ] Consentimento não pré-marcado (quando aplicável)
- [ ] Nenhum dado de saúde coletado sem necessidade
- [ ] Rastreamento só após consentimento
- [ ] Inventário de dados preenchido
