# TASKS — Portfólio Andressa Souza v2

> Ordem de execução do `SPEC-portfolio-andressa.md` (salve-o como `SPEC.md` na raiz do repo).
> Regra: **uma tarefa = uma branch/PR pequena**. Só avance quando os "Pronto quando" estiverem verdes.
> Convenção de commits: `feat:`, `fix:`, `chore:`, `test:`, `perf:`, `a11y:`, `security:`.
> Legenda: 👩‍💻 = você faz manualmente · 🤖 = delegue ao agente com o prompt indicado.

**Prompt-base (cole no início de cada sessão com o agente):**
```text
Leia SPEC.md e TASKS.md na raiz do repositório. Você é um engenheiro front-end sênior.
Execute SOMENTE a tarefa [Tx] indicada abaixo, seguindo o SPEC à risca. Antes de codar, liste em
5 linhas o plano e quais arquivos vai criar/alterar. Ao terminar, rode lint, tsc e testes, e me
mostre um resumo do que mudou + o resultado dos "Pronto quando". Se algo estiver ambíguo, escolha
a opção mais simples e registre em DECISIONS.md. Não invente conteúdo pessoal.
```

---

## Ordem geral (resumo)

| # | Tarefa | Quem | Depende de |
|---|---|---|---|
| T0 | Preparação e insumos | 👩‍💻 | — |
| T1 | Fundação do projeto | 🤖 | T0 |
| T2 | Fontes, tokens de cor e contraste | 🤖 | T1 |
| T3 | i18n (PT/EN) + switch | 🤖 | T1 |
| T4 | Layout, Header, Hero e About | 🤖 | T2, T3 |
| T5 | Texto de fundo rolante | 🤖 | T4 |
| T6 | Projetos: GitHub API + carrossel | 🤖 | T3 |
| T7 | Contato: ícones + mailto | 🤖 | T4 |
| T8 | Animações e polimento | 🤖 | T4–T7 |
| T9 | Segurança (hardening) | 🤖 | T1 |
| T10 | Performance e acessibilidade (auditoria final) | 🤖 + 👩‍💻 | T1–T9 |
| T11 | Deploy e migração | 👩‍💻 + 🤖 | T10 |

T6 e T9 podem andar em paralelo com T4/T5.

---

## T0 — Preparação e insumos 👩‍💻
- [ ] Exportar do Canva (PNG/PDF) **cada tela** do design e anotar a **paleta em HEX**.
- [ ] Obter o arquivo da fonte **Sugo Display** (woff2/otf/ttf) e **confirmar a licença de uso web**. Colocar em `public/fonts/` (League Gothic e Poppins vêm do Google Fonts).
- [ ] Confirmar o nome exato do repo no GitHub (`myMovies-mobile`) e que ele é público e não está arquivado.
- [ ] Limpar o link do LinkedIn: usar `https://www.linkedin.com/in/andressa-souza-611857138` (o link enviado era de `authwall`, com rastreamento).
- [ ] Decidir: o número de WhatsApp pode ficar público no site? As cores dos ícones são as de marca ou da paleta?
- [ ] Criar um **token do GitHub fine-grained**, somente leitura de repositórios públicos, sem permissões extras (opcional, evita rate limit). Se algum token antigo já foi commitado, **revogue**.
- [ ] Criar a branch `v2` e anexar `SPEC.md`, `TASKS.md` e as imagens do Canva em `docs/design/`.
- [ ] Na Vercel, cadastrar `GITHUB_TOKEN` apenas em Preview/Production.

**Pronto quando:** você tem exports, HEX, fonte + licença e a branch `v2` criada.

---

## T1 — Fundação do projeto 🤖
Objetivo: migrar para Next.js App Router + TypeScript, Tailwind com tokens, estrutura de pastas, `env.ts` (zod), ESLint (`jsx-a11y`), Prettier, Vitest, Playwright e CI no GitHub Actions. Redirects 301 de `/about`, `/projects`, `/contact` para `/#...`.

```text
[Tarefa T1 — Fundação] Migre o projeto atual (Next.js Pages Router, JS) para App Router com
TypeScript estrito, mantendo Tailwind e Framer Motion. Crie a estrutura de pastas da seção 3 do
SPEC (sem componentes ainda), src/lib/env.ts validando variáveis com zod (GITHUB_TOKEN opcional),
.env.example, ESLint com jsx-a11y, Prettier, Vitest e Playwright configurados, e um workflow de
GitHub Actions que rode lint, tsc --noEmit e testes. Adicione os redirects das rotas antigas
no next.config. Não crie UI ainda. Mostre a árvore de arquivos final.
```
**Pronto quando:** `npm run build`, `lint`, `tsc` e `test` passam; CI verde; app sobe com página em branco.

---

## T2 — Fontes, tokens de cor e contraste 🤖
Objetivo: fontes corretas e **contraste resolvido antes de construir a UI**.

```text
[Tarefa T2 — Fontes e cores] Configure as fontes via next/font conforme SPEC seção 1 e 8:
League Gothic (google), Poppins (google, no máximo 3 pesos: 400/600/700) e Sugo Display
(next/font/local a partir de public/fonts, com subset/fallback). Exponha como CSS variables
(--font-bg, --font-body, --font-logo) e utilitários Tailwind. Crie styles/tokens.css com a paleta
do design (HEX em docs/design/palette.md) como CSS variables. Escreva um script Node
(scripts/check-contrast.ts) usando a razão de contraste WCAG que valide todos os pares
texto/fundo e ícone/fundo definidos num arquivo tokens-pairs.json (texto normal ≥ 4.5, texto
grande e ícones ≥ 3). Gere reports/contrast.md. Para cada par reprovado, ajuste a luminosidade
mantendo o matiz até passar e registre "original → ajustada" em DECISIONS.md. Faça o script rodar no CI.
```
**Pronto quando:** `npm run check:contrast` passa; `reports/contrast.md` existe; fontes carregam sem CLS.

> Se o agente reprovar cores do design, use este prompt de acompanhamento:
```text
Liste todos os pares de cor que reprovaram, mostre a razão antes/depois e proponha 2 alternativas
de ajuste para cada um mantendo a identidade visual (mesmo matiz). Não aplique sem eu escolher.
```

---

## T3 — i18n (PT/EN) + switch 🤖
```text
[Tarefa T3 — i18n] Implemente i18n conforme SPEC 4.2 e 7: segmento [locale] (/ = pt-BR, /en),
dicionários tipados src/i18n/pt.ts e en.ts, middleware que detecta Accept-Language só na primeira
visita e respeita o cookie `lang` (1 ano, SameSite=Lax) depois. Crie o componente LanguageSwitch
(botão com role="switch", rótulo acessível e estado visível) que troca o idioma preservando o hash
da seção atual. generateMetadata por locale com hreflang (pt-BR, en, x-default), <html lang>
correto, sitemap e robots. Escreva um teste unitário que falha se pt.ts e en.ts tiverem chaves
diferentes e um e2e (Playwright) para AC-1. Nenhuma string hardcoded em componentes.
```
**Pronto quando:** AC-1 passa; troca de idioma não causa flash nem perde a seção; teste de paridade verde.

---

## T4 — Layout, Header, Hero e About 🤖
```text
[Tarefa T4 — UI base] Implemente a página única com as seções #home, #about, #projects e
#contact (min-height: 100svh) fiel às imagens em docs/design/, mobile-first (base 360px).
Header com nome/logo, links de âncora (link ativo via IntersectionObserver), LanguageSwitch e menu
mobile acessível (<dialog>, Esc fecha, fecha ao navegar), skip link e scroll suave com
scroll-margin-top. Hero: logo em Sugo Display, "Hello! / My name is Andressa. / I'm a Software
Engineer." (traduzido) e foto com next/image (priority, AVIF/WebP, width/height). About: o texto
simples da seção 4.5 do SPEC sobre a conexão com o cliente, SEM link de currículo. Use as cores de
tokens.css e as tipografias definidas. Nesta etapa, animações apenas de entrada simples.
Garanta ausência de scroll horizontal em 360, 390, 768, 1280 e 1920px.
```
**Pronto quando:** AC-5 e AC-7 passam; Lighthouse mobile já ≥ 90; axe sem violações.

---

## T5 — Texto de fundo rolante 🤖
```text
[Tarefa T5 — Fundo rolante] Implemente FR-BG do SPEC. Componente BackgroundScrollText: camada
position: fixed, pointer-events: none, z-index 0, aria-hidden, user-select: none, em League Gothic
grande, transparente/contornada (-webkit-text-stroke). Texto único, igual em PT e EN, vindo de
src/content/bgText.ts: "andressa souza • software development webdesign java react.js springboot AI".
Use useScroll + useTransform (MotionValue, sem useState) para mover o texto de translateY 0 até
-(alturaDoTexto - alturaDaViewport) conforme o scroll global vai de 0 a 1, de modo que todo o
texto passe pela tela. Tamanho fluido com clamp(); altura total ≥ 2× a viewport. Com
prefers-reduced-motion, deixar estático. Depois, rode uma verificação de contraste do texto
de primeiro plano sobre o contorno do fundo em 3 posições de scroll (Playwright, amostragem de
pixels) e ajuste opacidade/espessura do traço se algum cair abaixo de 4.5:1. Escreva o teste AC-2 e AC-3.
```
**Pronto quando:** AC-2/AC-3 passam; sem jank (Performance panel sem long tasks causadas pela camada); contraste do primeiro plano ≥ 4,5:1.

---

## T6 — Projetos: GitHub API + carrossel 🤖
```text
[Tarefa T6 — Projetos] Implemente lib/github.ts conforme FR-PROJ do SPEC: fetch no servidor com
revalidate 3600 e Authorization só se GITHUB_TOKEN existir; valide a resposta com zod; exclua forks,
arquivados e o repo do portfólio; PINNED_REPOS = ["myMovies-mobile"] sempre primeiro (busque-o
diretamente em /repos/andressagabrielle21/myMovies-mobile caso não venha na lista), demais por
pushed_at desc, limite 12; aceite apenas URLs https de github.com e *.vercel.app. Crie o carrossel
(embla-carousel-react, carregado com next/dynamic) com 1/2/3 cards por breakpoint, swipe, setas,
paginação, teclado (←/→), role="region" + aria-roledescription="carousel", sem autoplay.
Card: nome, descrição (3 linhas, fallback traduzido), linguagem, topics (até 3), estrelas,
botões "Código" e "Demo" com rel="noopener noreferrer". Selo "Destaque/Featured" no pinned.
Estados: skeleton sem CLS, erro com link "Ver todos no GitHub", vazio e fallback estático
(src/content/projects.fallback.ts). Testes: unitário do filtro/ordenação e e2e AC-4 e AC-6b com
a API mockada.
```
**Pronto quando:** `myMovies-mobile` é o 1º slide; AC-4/AC-6b passam; nenhum request ao GitHub sai do navegador.

---

## T7 — Contato: ícones + mailto 🤖
```text
[Tarefa T7 — Contato] Implemente a seção Contact conforme FR-CONT do SPEC: apenas 4 ícones SVG
inline na ordem LinkedIn, GitHub, WhatsApp, E-mail, dados em src/content/social.ts. LinkedIn:
https://www.linkedin.com/in/andressa-souza-611857138 · GitHub: https://github.com/andressagabrielle21
· WhatsApp: https://wa.me/5583987965009?text=<mensagem traduzida>. E-mail: <a> com
href="mailto:andressagss21@gmail.com?subject=...&body=..." usando encodeURIComponent, com
assunto/corpo no idioma ativo. Cores de marca em cada ícone; verifique contraste ≥ 3:1 contra o
fundo e, se falhar, use um chip circular contrastante. Alvo de toque ≥ 44px, aria-label
traduzido, foco visível, tooltip/title com o endereço de e-mail visível ao foco/hover, animação de
hover/focus (scale + elevação) respeitando reduced-motion. Links externos com
target="_blank" rel="noopener noreferrer". Sem formulário, sem modal, sem backend.
Escreva o teste AC-6 e atualize o README com os trade-offs do mailto.
```
**Pronto quando:** AC-6 passa; clique no e-mail abre rascunho para `andressagss21@gmail.com` no desktop e no celular.

---

## T8 — Animações e polimento 🤖
```text
[Tarefa T8 — Motion] Centralize os tokens de movimento em lib/motion.ts (durações 150–600ms,
easing único, variantes fadeUp/stagger/scaleIn) e aplique: stagger no Hero, revelação por
linha/palavra no About (whileInView, once), entrada dos cards do carrossel, hover/focus nos
ícones e botões, parallax sutil na foto do Hero (desativado em touch). Use LazyMotion +
domAnimation e MotionConfig reducedMotion="user". Anime só transform/opacity. Verifique que o LCP
não piora (compare Lighthouse antes/depois) e que reduced-motion desliga parallax, fundo rolante e
tilt. Entregue um resumo com o que cada animação faz.
```
**Pronto quando:** sensação fluida a 60fps no celular; LCP ≤ 2,0 s; reduced-motion respeitado.

---

## T9 — Segurança (hardening) 🤖
```text
[Tarefa T9 — Segurança] Aplique SPEC seção 10: middleware/next.config com CSP baseada em nonce
(default-src 'self'; img-src 'self' data: https://avatars.githubusercontent.com; connect-src 'self';
frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'),
HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy e COOP. Garanta que nenhum
componente use dangerouslySetInnerHTML e que nenhum segredo vaze para o cliente (grep no bundle).
Configure Dependabot e rode npm audit --omit=dev. Gere reports/security.md com os cabeçalhos
efetivos e o resultado do audit. Valide que o site funciona sem erros de CSP no console.
```
**Pronto quando:** nota A/A+ no securityheaders.com e Mozilla Observatory; zero erros de CSP; audit sem high/critical.

---

## T10 — Performance e acessibilidade (auditoria final) 🤖 + 👩‍💻
```text
[Tarefa T10 — Auditoria] 1) Configure Lighthouse CI (lighthouserc.js, 3 execuções, mobile e
desktop) com os orçamentos da seção 8 do SPEC (Perf ≥ 95, A11y = 100, BP = 100, SEO = 100, LCP ≤ 2s,
CLS ≤ 0.05, TBT ≤ 200ms, JS inicial ≤ 130kB gzip) e faça o CI falhar se violados. 2) Rode
@next/bundle-analyzer e corrija os maiores ofensores. 3) Rode axe (Playwright) em PT e EN, nos 5
viewports, com o menu mobile aberto e fechado. 4) Reexecute scripts/check-contrast. 5) Gere
reports/perf.md com comparativo antes × depois do site antigo e a lista do que foi otimizado.
Corrija tudo que reprovar e me mostre os números finais.
```
**Manual (👩‍💻):**
- [ ] Testar em iPhone Safari e Android Chrome reais, com rede lenta e zoom 200%.
- [ ] Leitor de tela (VoiceOver/NVDA): trocar idioma, navegar o carrossel, acionar o ícone de e-mail.
- [ ] Conferir o texto do fundo: apresenta tudo, é legível o conteúdo à frente, sem tontura (reduced-motion ok).
- [ ] Rodar PageSpeed Insights na URL de preview e anexar o resultado.

**Pronto quando:** todos os critérios da seção 13 (Definition of Done) do SPEC estão marcados.

---

## T11 — Deploy e migração 👩‍💻 + 🤖
- [ ] 🤖 Atualizar README (como rodar, variáveis, decisões, como adicionar idioma/rede) e `DECISIONS.md`.
- [ ] 👩‍💻 Abrir PR `v2 → main`, validar o **preview da Vercel** (checar `GITHUB_TOKEN`, redirects, OG image).
- [ ] 👩‍💻 Fazer merge e conferir produção: Lighthouse, securityheaders, `/` e `/en`, sitemap.
- [ ] 👩‍💻 Atualizar o link do portfólio no LinkedIn/GitHub (e a descrição do repo, se quiser).

```text
[Tarefa T11 — Release] Atualize o README conforme o SPEC (instalação, variáveis de ambiente,
scripts, arquitetura, como adicionar idioma ou rede social, trade-offs do mailto), consolide
DECISIONS.md e verifique se há TODO(andressa) restantes no código; liste-os para mim.
Gere um checklist final de release com base na seção 13 do SPEC.
```

---

## Prompts extras (use quando precisar)

**Revisão antes de abrir PR**
```text
Revise o diff desta branch contra o SPEC.md. Liste, por requisito (IDs FR-*/AC-*), o que está
cumprido, parcial ou faltando, com arquivo e linha. Aponte riscos de performance, acessibilidade
(contraste, foco, reduced-motion) e segurança. Não altere código; só relate.
```

**Depurar jank no texto de fundo**
```text
O texto de fundo (BackgroundScrollText) está travando no scroll no mobile. Analise o componente
e proponha correções sem mudar o visual: confirmar que usa MotionValue (sem re-render por frame),
transform translate3d, will-change, ausência de blur/filter caros e de layout thrashing.
Meça antes/depois (Performance panel ou Lighthouse TBT/INP) e mostre os números.
```

**Corrigir contraste pontual**
```text
O elemento [descrever] em [seção/idioma] reprova contraste (WCAG AA). Calcule a razão atual,
proponha o menor ajuste de cor/peso/tamanho que atinja 4.5:1 (3:1 se for texto grande ou ícone)
mantendo a identidade visual, aplique via tokens.css e atualize reports/contrast.md.
```

**Adicionar um novo projeto fixado**
```text
Adicione "[nome-do-repo]" a PINNED_REPOS em src/content/projects.ts na posição [n], garantindo
que continue funcionando se o repo estiver fora do per_page e atualizando o teste AC-6b.
```
