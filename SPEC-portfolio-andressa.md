# SPEC — Portfólio Andressa Souza v2 (bilíngue, one-page, animado)

> **Como usar:** cole este documento inteiro como prompt inicial no seu agente de código (Claude Code, Cursor, etc.) ou salve como `SPEC.md` na raiz do repositório e peça: *"Siga o `TASKS.md` na ordem (usando os prompts direcionais de cada tarefa) e implemente este spec fase por fase. Ao fim de cada fase, rode as verificações da seção 11 e me mostre o resultado antes de continuar."*

---

## 0. Papel e modo de trabalho

Você é um engenheiro front-end sênior. Implemente o spec abaixo no repositório existente (`andressagabrielle21/andressa-souza`). Regras de trabalho:

1. Siga o spec literalmente. Onde ele for ambíguo, **escolha a opção mais simples que cumpra os critérios de aceite**, registre a decisão em `DECISIONS.md` (1–3 linhas) e siga em frente.
2. Entregue em fases pequenas e commitáveis (seção 12). Não avance com testes/auditorias falhando.
3. Nunca invente conteúdo pessoal (cargos, empresas, datas). Use apenas o que está neste spec; o que faltar vai em `src/content/*.ts` com marcador `TODO(andressa)`.
4. Prefira o que a plataforma já oferece (HTML semântico, `<dialog>`, CSS, `next/image`, `next/font`) a adicionar dependências.

---

## 1. Contexto

- **Site atual:** https://andressa-souza.vercel.app/ — Next.js (Pages Router, JS), React, Framer Motion, Tailwind CSS, hospedado na Vercel. Hoje tem 4 páginas (Home, About, Projects, Contact) com hero "Hello! My name is Andressa. I'm a Software Engineer." e foto de perfil.
- **Referência visual:** design no Canva (https://canva.link/gsog82afsyoiuvh). ⚠️ O Canva bloqueia leitura automática. Antes de codar a UI, peça à Andressa exports PNG/PDF de cada tela e a paleta em HEX. Se não vierem, extraia as cores dos arquivos enviados e documente em `DECISIONS.md`.
- **Tipografia (definida):**
  - **League Gothic** → exclusivamente o texto rolante de fundo (FR-BG).
  - **Poppins** → toda a tipografia restante (títulos, parágrafos, nav, botões).
  - **Sugo Display** → somente a logo/wordmark da Home. ⚠️ Provavelmente não está no Google Fonts: pedir o arquivo da fonte (woff2/otf/ttf), **confirmar a licença de uso web** e carregar com `next/font/local`, reduzindo (subset) apenas aos glifos da logo.
- **Objetivo:** reescrever como site **de uma única tela com scroll vertical** (não SPA com rotas por seção), mais dinâmico e animado, **bilíngue (PT-BR / EN)**, mobile-first, rápido, seguro e acessível.

## 2. Objetivos e não-objetivos

**Objetivos**
- G1. One-page com seções: Home → About → Projects → Contact, navegáveis por âncoras e scroll.
- G2. Alternância de idioma PT-BR/EN na barra superior, sem recarregar a experiência.
- G3. Texto decorativo fixo ao fundo que "rola" ao longo do scroll, exibindo todo o seu conteúdo.
- G4. Projetos consumindo a API do GitHub, em carrossel.
- G5. Contato via ícones de redes sociais coloridos (LinkedIn, GitHub, WhatsApp) e um ícone de e-mail que abre o app/provedor de e-mail do visitante já endereçado a `andressagss21@gmail.com` (`mailto:`).
- G6. Metas objetivas de performance, contraste (WCAG AA) e segurança (seções 8–10).

**Não-objetivos**
- Backend de e-mail ou formulário próprio (o e-mail usa `mailto:`), CMS, blog, login, analytics invasivo, dark/light toggle (a menos que o design do Canva já preveja), link para currículo externo (**removido de propósito**).

## 3. Stack e arquitetura

| Item | Decisão |
|---|---|
| Framework | **Next.js (última estável) com App Router + TypeScript estrito**. Migrar do Pages Router; remover rotas `/about`, `/projects`, `/contact` (redirecionar 301 para `/#about` etc.). |
| Estilo | Tailwind CSS com design tokens em CSS variables (`--color-*`) |
| Animação | **Framer Motion via `LazyMotion` + `domAnimation`** (bundle menor). Animar apenas `transform` e `opacity`. |
| i18n | Segmento `[locale]` (`/` = pt-BR, `/en` = inglês), **dicionários tipados** em `src/i18n/{pt,en}.ts`. Sem lib externa, a menos que haja ganho claro. |
| Carrossel | `embla-carousel-react` (leve, acessível) ou implementação própria com `scroll-snap`; escolher a que passar nos critérios de a11y |
| Validação | `zod` (resposta da API do GitHub e variáveis de ambiente) |
| Fontes | `next/font/google` (League Gothic, Poppins) + `next/font/local` (Sugo Display) |
| Testes | Vitest + Testing Library (unit), Playwright + `@axe-core/playwright` (e2e/a11y), Lighthouse CI |
| Deploy | Vercel (manter) |

**Estrutura sugerida**
```
src/
  app/
    [locale]/layout.tsx, page.tsx      # uma única página com as 4 seções
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/
    Header/ (Nav, LanguageSwitch)
    BackgroundScrollText/
    sections/ (Hero, About, Projects, Contact)
    ProjectsCarousel/, SocialIcons/
  content/ (social.ts, bgText.ts)
  i18n/ (pt.ts, en.ts, index.ts)
  lib/ (github.ts, env.ts, motion.ts)
  styles/tokens.css
public/fonts/ (SugoDisplay.woff2 — após confirmar licença)
middleware.ts                          # detecção de idioma + headers
```

## 4. Requisitos funcionais

### 4.1 Layout geral (FR-LAY)
- **FR-LAY-1** Página única com 4 seções (`#home`, `#about`, `#projects`, `#contact`), cada uma com `min-height: 100svh` (usar `svh/dvh`, não `vh`, por causa das barras do mobile).
- **FR-LAY-2** Header fixo/sticky com: logo/nome, links de âncora (Home, About, Projects, Contact), **switch de idioma**. No mobile, os links viram menu compacto (hambúrguer em `<dialog>`/popover acessível, fecha com Esc e ao navegar).
- **FR-LAY-3** Scroll suave para âncoras (`scroll-behavior: smooth` e `scroll-margin-top` igual à altura do header). O link ativo é destacado conforme a seção visível (`IntersectionObserver`, sem listener de scroll pesado).
- **FR-LAY-4** `scroll-snap` **opcional e suave** (`proximity`, nunca `mandatory`) para não prender o usuário.
- **FR-LAY-5** Implementar o visual **fiel ao design do Canva** (espaçamento, tipografia, cores, composição), adaptado para responsividade.

### 4.2 Switch de idioma (FR-I18N)
- **FR-I18N-1** Toggle `PT | EN` no header, implementado como botão/`role="switch"` com rótulo acessível ("Mudar idioma / Change language") e estado visível (`aria-checked` ou `aria-pressed`).
- **FR-I18N-2** Primeira visita: detectar `Accept-Language` no middleware; se começar com `en`, ir para `/en`; senão `/`. Depois, **a escolha manual persiste** em cookie (`lang`, `SameSite=Lax`, 1 ano) e prevalece sobre a detecção.
- **FR-I18N-3** Trocar de idioma **mantém a posição/seção atual** (preservar o hash) e não deve causar flash de conteúdo em outro idioma (renderização estática por locale).
- **FR-I18N-4** `<html lang>` correto, `hreflang` (pt-BR, en, x-default), `<title>`/meta description/OG traduzidos. **Todo** texto visível, `alt`, `aria-label` e mensagens de erro/sucesso do formulário vêm dos dicionários — **zero string hardcoded em componente**.
- **FR-I18N-5** Teste que garante que `pt.ts` e `en.ts` têm exatamente as mesmas chaves (falha o CI se divergirem).

### 4.3 Home / Hero (FR-HERO)
- Conteúdo base (traduzir): *"Hello!"* / *"My name is Andressa."* / *"I'm a Software Engineer."* + foto de perfil (reaproveitar `profile.png`, convertida para AVIF/WebP, `priority`, com `width/height`).
- **Logo/wordmark** "andressa souza" (ou conforme o Canva) em **Sugo Display**, em destaque na Home. Confirmar com a Andressa se ela também aparece no header.
- Animação de entrada em sequência (stagger) nas linhas de texto e na foto (fade + translate curto). Micro-interação sutil na foto (parallax leve ou tilt no hover/pointer, **desabilitado em touch e em `prefers-reduced-motion`**).
- Indicador de "role para baixo" discreto.

### 4.4 Texto de fundo fixo e rolante (FR-BG) — ponto central
- **FR-BG-1** Camada decorativa `position: fixed; inset: 0; z-index: 0; pointer-events: none` com o texto em **League Gothic grande, transparente/contornada** (ex.: `color: transparent; -webkit-text-stroke` ou opacidade baixa), igual ao efeito do Canva, presente em todas as telas.
- **FR-BG-2** O texto é **fixo na viewport**, mas seu conteúdo **desloca/rola** em função do progresso de scroll da página (`useScroll` + `useTransform`, mapeando `scrollYProgress 0→1` para `translateY` de 0 → −(alturaDoTexto − altura da viewport)). Quando o usuário chega ao fim da página, **todo o texto já tenha passado pela tela**; ao voltar, reverte.
- **FR-BG-3** Texto **idêntico em PT e EN** (não é traduzido), definido em `src/content/bgText.ts`:
  `andressa souza • software development webdesign java react.js springboot AI`
  Exibir **uma vez, completo, na ordem**. Se o Canva mostrar orientação/quebra de linha específicas, replicar. Padrão caso contrário: pilha vertical de linhas em caixa alta (via CSS, o texto-fonte permanece como acima), quebrando em `andressa souza •` / `software development` / `webdesign` / `java` / `react.js` / `springboot` / `AI`, com tamanho calculado para que a altura total seja **≥ 2× a altura da viewport** (garantindo movimento perceptível durante o scroll).
- **FR-BG-4** Acessibilidade: `aria-hidden="true"`, não selecionável (`user-select: none`), fora da ordem de tabulação, **não lido por leitores de tela**.
- **FR-BG-5** Performance: camada com `will-change: transform` + `transform: translate3d`, **sem re-render do React por frame** (usar `MotionValue`, não `useState`). Em `prefers-reduced-motion`, o texto fica **estático** (sem scroll-linked).
- **FR-BG-6** Como o texto é igual nos dois idiomas, a troca de idioma **não** reinicia nem anima a camada (manter a posição do scroll-linked).
- **FR-BG-7** O texto de fundo **nunca pode reduzir a legibilidade** do conteúdo (ver contraste na seção 9).

### 4.5 About (FR-ABOUT)
- Texto curto e simples, em primeira pessoa, destacando que **a conexão com o cliente é parte essencial para entregar soluções melhores**. **Sem link para currículo externo.**
- Sugestão de copy (ajustável pela Andressa):
  - **PT:** *"Sou engenheira de software e acredito que boas soluções nascem de boas conversas. Entender de verdade o cliente — o contexto, as dores e os objetivos — é o que me permite entregar um trabalho que realmente faz sentido para ele."*
  - **EN:** *"I'm a software engineer, and I believe great solutions start with great conversations. Truly understanding the client — their context, pain points and goals — is what lets me deliver work that actually makes sense for them."*
- Animação: revelar texto por linha/palavra ao entrar na viewport (`whileInView`, `once: true`, `viewport.amount ≈ 0.4`).

### 4.6 Projects (FR-PROJ)
- **FR-PROJ-1** Consumir a API REST do GitHub **no servidor** (Server Component / função em `lib/github.ts`): `GET https://api.github.com/users/andressagabrielle21/repos?per_page=100&sort=pushed`. Usar `fetch` com `next: { revalidate: 3600 }` (ISR) e header `Authorization: Bearer ${GITHUB_TOKEN}` **somente se** a env existir (evita rate limit de 60 req/h). O token **nunca** vai ao cliente.
- **FR-PROJ-2** Filtros: excluir `fork`, `archived` e o próprio repositório do portfólio. **Priorização:** a constante `PINNED_REPOS = ["myMovies-mobile"]` (em `src/content/projects.ts`) define repositórios que aparecem **sempre primeiro, nessa ordem** (comparação case-insensitive; **verificar o nome exato do repositório** na conta e, se não existir ou estiver arquivado, registrar em `DECISIONS.md` e avisar). Os demais seguem por `pushed_at` desc. Limitar a N (padrão 12). Mesmo que o pinned esteja fora do `per_page`, buscá-lo diretamente (`GET /repos/andressagabrielle21/myMovies-mobile`). O projeto fixado ganha destaque visual sutil (selo "Destaque" / "Featured", traduzido) e é o **slide inicial** do carrossel.
- **FR-PROJ-3** Validar a resposta com `zod`; renderizar tudo como **texto** (nunca `dangerouslySetInnerHTML`); aceitar apenas URLs com host `github.com` / `*.vercel.app`/ `homepage` em `https`.
- **FR-PROJ-4** Card: nome, descrição (truncada em 3 linhas; se vazia, fallback traduzido), linguagem principal, topics (até 3), estrelas, botões **"Código"** (`html_url`) e **"Demo"** (`homepage`, se existir). Links externos com `target="_blank" rel="noopener noreferrer"` e indicação acessível ("abre em nova aba").
- **FR-PROJ-5** **Carrossel**: 1 card visível no mobile, 2 no tablet, 3 no desktop; arrastar/swipe, setas prev/next, paginação por bolinhas, **navegação por teclado** (←/→), `role="region"` + `aria-roledescription="carousel"`, slides com `aria-label="3 de 12"`. **Sem autoplay** (ou, se houver, com botão pausar e pausado em hover/foco e `prefers-reduced-motion`).
- **FR-PROJ-6** Estados: **skeleton** durante carregamento (CLS zero: altura reservada), **erro** (mensagem traduzida + link "Ver todos no GitHub") e **vazio**. Se a API falhar no build/ISR, servir o último cache válido; se não houver, usar `src/content/projects.fallback.ts` com 3–6 projetos estáticos.
- **FR-PROJ-7** Link "Ver todos os projetos no GitHub" abaixo do carrossel.

### 4.7 Contact (FR-CONT)
- **FR-CONT-1** A seção contém **apenas ícones** (sem formulário, sem modal, sem texto longo), nesta ordem: **LinkedIn, GitHub, WhatsApp, E-mail**. Dados em `src/content/social.ts`:
  - **LinkedIn:** `https://www.linkedin.com/in/andressa-souza-611857138` ⚠️ a URL recebida era um link de `authwall` com parâmetros de rastreamento (leva a uma tela de login); foi limpa para o perfil público. Confirmar com a Andressa.
  - **GitHub:** `https://github.com/andressagabrielle21`
  - **WhatsApp:** `https://wa.me/5583987965009` com mensagem inicial traduzida via `?text=` (PT: "Olá, Andressa! Vi seu portfólio e gostaria de conversar."; EN: "Hi Andressa! I saw your portfolio and would like to chat."). Observação: o número fica público no HTML; a Andressa deve estar de acordo.
  - **E-mail:** ver FR-CONT-4.
- **FR-CONT-2** **Ícones coloridos** na cor de marca de cada rede (LinkedIn azul, GitHub, WhatsApp verde, e-mail conforme a paleta do design). Cada ícone: `aria-label` traduzido ("LinkedIn — abre em nova aba"), área de toque ≥ 44×44 px, foco visível, hover/focus animado (scale + leve elevação/rotação), SVG inline.
- **FR-CONT-3** ⚠️ Cores de marca podem falhar em contraste (ex.: GitHub preto em fundo escuro). Regra: cada ícone deve ter **contraste ≥ 3:1** com o fundo (WCAG 1.4.11). Se falhar, colocar o ícone dentro de um "chip" circular com fundo contrastante; não alterar a cor do glifo sem registrar em `DECISIONS.md`.
- **FR-CONT-4 (E-mail):** o ícone é um `<a href="mailto:...">` que abre o **app ou provedor de e-mail do próprio visitante**, já endereçado a **`andressagss21@gmail.com`**, com `subject` e `body` iniciais **traduzidos conforme o idioma ativo** (ex.: PT "Contato pelo portfólio" / EN "Contact via portfolio"), codificados com `encodeURIComponent`. O endereço fica em `src/content/social.ts` (único lugar). Sem backend, sem API de envio, sem segredos.
  - Trade-offs a registrar no README: (a) o endereço fica público no HTML e pode receber spam; (b) visitantes sem cliente de e-mail configurado (webmail) podem não ver nada acontecer ao clicar. Mitigação mínima aceita: `title`/tooltip acessível com o endereço visível ao focar/passar o mouse (traduzido), para o visitante poder copiá-lo.
- **FR-CONT-5** Links externos (`LinkedIn`, `GitHub`, `WhatsApp`) com `target="_blank" rel="noopener noreferrer"`; o `mailto:` abre sem nova aba.

## 5. Animação e UX (FR-MOTION)
- **FR-MOTION-1** Tokens de movimento centralizados em `lib/motion.ts` (durações 150–600 ms, easing único, variantes `fadeUp`, `stagger`, `scaleIn`).
- **FR-MOTION-2** Entradas das seções via `whileInView` com `once: true`; nada de animação que bloqueie leitura ou atrase o LCP (o hero aparece em ≤ 600 ms).
- **FR-MOTION-3** Respeitar `prefers-reduced-motion: reduce`: desativar parallax, texto de fundo rolante, tilt e transições longas (manter apenas fades curtos ou nada). Usar `MotionConfig reducedMotion="user"`.
- **FR-MOTION-4** Feedback imediato em toda interação (hover/focus/active nos links, botões, cards e ícones). Cursor e estados `:focus-visible` consistentes.
- **FR-MOTION-5** Nenhuma animação de `width/height/top/left`; sem layout thrashing; evitar mais de ~1 animação contínua simultânea além do texto de fundo.

## 6. Responsividade (mobile-first)
- **FR-RESP-1** Escrever CSS **mobile-first** (base = 360 px; `sm 640 / md 768 / lg 1024 / xl 1280`). Testar em 360×640, 390×844, 768×1024, 1280×800, 1920×1080.
- **FR-RESP-2** Sem scroll horizontal em nenhuma largura; tipografia fluida com `clamp()`; imagens com `sizes` corretos; alvos de toque ≥ 44 px; respeitar `safe-area-inset` (notch).
- **FR-RESP-3** O texto de fundo se adapta (tamanho em `clamp()`, menos linhas/menor opacidade no mobile) sem sobrepor/limitar o conteúdo.
- **FR-RESP-4** Suporte a zoom até 200% e a texto aumentado sem perda de conteúdo (WCAG 1.4.4/1.4.10).

## 7. SEO e metadados
`generateMetadata` por locale, Open Graph/Twitter (imagem gerada com `opengraph-image.tsx`), `sitemap.ts` com as duas versões, `robots.ts`, JSON-LD `Person`, favicon/manifest, canonical + `hreflang`.

## 8. Performance (NFR-PERF) — *"Test website loading speed"*

**Orçamentos (mobile, rede 4G lenta simulada, CPU 4× throttle):**

| Métrica | Meta |
|---|---|
| Lighthouse Performance / Acessibilidade / Boas práticas / SEO | **≥ 95 / 100 / 100 / 100** |
| LCP | **≤ 2,0 s** (limite duro 2,5 s) |
| INP | **≤ 200 ms** |
| CLS | **≤ 0,05** (limite duro 0,1) |
| TBT | ≤ 200 ms |
| JS inicial (gzip) | **≤ 130 kB** na rota principal |
| Imagem do hero | ≤ 80 kB (AVIF/WebP), com `priority` |

**Como cumprir**
- `next/font` para todas as fontes (self-host, `display: swap`, subset latin). **3 famílias, no máximo 4 arquivos de fonte:** League Gothic (1 peso, usada só no fundo), Poppins (**máx. 3 pesos**, p. ex. 400/600/700) e Sugo Display (subset só dos glifos da logo). `preload` apenas da fonte da logo/hero; League Gothic pode carregar sem bloquear (a camada é decorativa). Definir fallbacks com `size-adjust` para evitar CLS na troca.
- `next/image` em todas as imagens; ícones sociais como **SVG inline/sprite** (sem biblioteca de ícones inteira; se usar `react-icons`, importar ícone por ícone).
- `LazyMotion` + `domAnimation`; **carregar sob demanda** (`next/dynamic`) o carrossel.
- Server Components por padrão; `"use client"` somente onde há interatividade (switch, menu mobile, carrossel, texto de fundo).
- Dados do GitHub com ISR (`revalidate: 3600`) → nenhuma chamada à API no cliente.
- Sem bibliotecas pesadas (moment, lodash inteira, etc.). Rodar `@next/bundle-analyzer` e anexar o resultado.
- Cache: assets estáticos com `immutable`; HTML estático por locale na CDN da Vercel.

**Medição obrigatória (entregar relatório em `reports/perf.md`):**
1. `npx lhci autorun` com config em `lighthouserc.js` (3 execuções, mobile + desktop), **falhando o CI** se qualquer meta acima for violada.
2. WebPageTest ou PageSpeed Insights na URL de preview (anexar links/prints dos resultados).
3. Comparativo **antes × depois** com o site atual.
4. Verificar no Vercel Speed Insights/Web Vitals após o deploy (opcional).

## 9. Acessibilidade e contraste (NFR-A11Y) — *"Fix color contrast issues"*

- **Meta:** WCAG 2.2 **AA** em todo o site.
- **Contraste mínimo:** texto normal **≥ 4,5:1**; texto grande (≥ 24 px ou ≥ 18,66 px bold) **≥ 3:1**; componentes de UI, ícones e indicadores de foco **≥ 3:1** contra o fundo adjacente.
- **Tokens de cor:** criar `styles/tokens.css` com as cores do Canva **e uma tabela de contraste** em `reports/contrast.md` (par texto/fundo → razão → aprovado?). **Se alguma cor do design reprovar, ajuste a luminosidade (mantendo o matiz) até passar e documente "original → ajustada" com o motivo.** Não aceitar cor reprovada.
- **Texto de fundo transparente (FR-BG):** é decorativo (isento de contraste), **mas** precisa garantir que o texto de primeiro plano continue ≥ 4,5:1 **no pior caso de sobreposição** (pixel mais claro/escuro do contorno por trás). Se necessário: reduzir opacidade/espessura do traço, ou aplicar um *scrim* sutil sob blocos de texto. Verificar com amostragem de pixels no Playwright em pelo menos 3 posições de scroll.
- **Foco:** `:focus-visible` com outline ≥ 2 px, contraste ≥ 3:1, nunca removido. **Skip link** "Ir para o conteúdo" como primeiro elemento focável.
- **Semântica:** `<header>`, `<nav aria-label>`, `<main>`, `<section aria-labelledby>`, um único `<h1>`, hierarquia de headings correta, `lang` correto (e `lang` no trecho em outro idioma, se houver).
- **Teclado:** tudo operável só com teclado, ordem lógica, sem armadilhas de foco (o menu mobile, se for `<dialog>`, prende e devolve o foco).
- **Movimento:** ver FR-MOTION-3.
- **Ferramentas obrigatórias:** `axe-core` (0 violações *serious/critical*), Lighthouse a11y = 100, verificação manual com leitor de tela (VoiceOver ou NVDA) nos fluxos: trocar idioma, navegar carrossel, abrir o menu mobile e acionar o ícone de e-mail. Contraste conferido com script automatizado (ex.: biblioteca `wcag-contrast`) sobre os tokens **e** com axe nas páginas renderizadas, em **PT e EN**.

## 10. Segurança (NFR-SEC)

- **Headers** (via `next.config` / `middleware`): 
  - `Content-Security-Policy` com **nonce** (sem `unsafe-inline` em scripts), `default-src 'self'`, `img-src 'self' data: https://avatars.githubusercontent.com`, `connect-src 'self'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`;
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`;
  - `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy` desabilitando câmera, microfone, geolocalização, etc.; `Cross-Origin-Opener-Policy: same-origin`.
- **Segredos:** o único segredo é o `GITHUB_TOKEN` (opcional, *fine-grained*, **somente leitura de repositórios públicos**, sem escopos extras), apenas no servidor (env da Vercel). `src/lib/env.ts` valida com `zod`. `.env.example` sem valores reais; `.env*` no `.gitignore`; nenhuma variável `NEXT_PUBLIC_` com segredo. Sem backend de e-mail, a superfície de ataque é pequena.
- **Entrada/saída:** toda entrada validada no servidor; nada de `dangerouslySetInnerHTML`; conteúdo do GitHub tratado como não confiável (ver FR-PROJ-3); links externos com `rel="noopener noreferrer"`.
- **Contato:** sem endpoints de escrita. Montar o `mailto:` e o link do WhatsApp **somente a partir de constantes locais** (nunca de entrada do usuário ou da API do GitHub).
- **Dependências:** versões fixadas via lockfile, `npm audit --omit=dev` sem vulnerabilidades *high/critical*, Dependabot ativo, GitHub secret scanning ativo. Lembrar a Andressa de **rotacionar** qualquer token que já tenha sido commitado.
- **Verificação:** testar os headers em securityheaders.com / Mozilla Observatory (meta: nota **A** ou superior) e anexar resultado em `reports/security.md`.

## 11. Testes e critérios de aceite

**Automatizados (devem rodar no CI — GitHub Actions)**
- `tsc --noEmit`, ESLint (`jsx-a11y`), Prettier.
- Unit: paridade de chaves i18n; parser/filtro do GitHub (forks/arquivados excluídos, ordenação); montagem do `mailto:` (encoding correto de `subject`/`body` em PT e EN) e dos links sociais; priorização do `PINNED_REPOS` no filtro do GitHub.
- E2E (Playwright, projetos `Mobile Chrome`, `Mobile Safari`, `Desktop Chrome`):
  - **AC-1** Alternar PT↔EN troca todos os textos visíveis, `lang`, título e mantém a seção atual; a escolha persiste após recarregar.
  - **AC-2** O texto de fundo existe em todas as seções, é `aria-hidden`, e sua posição Y no scroll 0%, 50% e 100% é diferente e monotonicamente crescente; no fim da página o último trecho do texto está visível.
  - **AC-3** Com `prefers-reduced-motion`, o texto de fundo fica estático e não há parallax.
  - **AC-4** Carrossel: navega por setas, teclado e swipe; exibe 1/2/3 cards por breakpoint; mostra skeleton, erro e vazio (mockar a API).
  - **AC-5** About não contém link de currículo e o texto menciona a conexão com o cliente (PT e EN).
  - **AC-6** Contato: a seção tem exatamente 4 ícones (LinkedIn, GitHub, WhatsApp, E-mail), cada um colorido, com nome acessível, ≥ 44 px e contraste ≥ 3:1; o ícone de e-mail tem `href` começando com `mailto:andressagss21@gmail.com` e `subject`/`body` no idioma ativo (muda ao trocar PT↔EN); links externos têm `rel="noopener noreferrer"`; os hrefs batem exatamente com os de `social.ts`.
  - **AC-6b** O carrossel exibe `myMovies-mobile` como **primeiro slide** (com mock da API que o retorne fora da ordem por data).
  - **AC-7** Sem scroll horizontal nos 5 viewports; alvos de toque ≥ 44 px.
  - **AC-8** `axe` sem violações em PT e EN, em todos os viewports, com o menu mobile aberto e fechado.
- Lighthouse CI com os orçamentos da seção 8.

**Manuais (checklist em `reports/manual-qa.md`)**
iPhone Safari e Android Chrome reais; leitor de tela; zoom 200%; rede lenta; clique no ícone de e-mail em desktop e mobile (rascunho abre endereçado a `andressagss21@gmail.com`, assunto/corpo no idioma certo); clique no WhatsApp abre a conversa com a mensagem inicial.

## 12. Plano de entrega (fases)

1. **Fundação:** migração para App Router + TS, Tailwind tokens, `next/font`, estrutura de pastas, `env.ts`, CI (lint/tsc/test), headers de segurança básicos.
2. **i18n:** dicionários, `[locale]`, middleware, switch, metadados/hreflang, teste de paridade.
3. **UI estática fiel ao Canva:** header, Hero, About, Projects (com dados mock), Contact (ícones), responsivo mobile-first; tabela de contraste e correções.
4. **Texto de fundo rolante** (FR-BG) + animações de entrada + `reduced-motion`.
5. **GitHub API + carrossel** com ISR, estados, fallback e `myMovies-mobile` fixado em primeiro.
6. **Contato:** ícones coloridos (LinkedIn, GitHub, WhatsApp) + e-mail via `mailto:` localizado, com testes (AC-6).
7. **Hardening:** CSP com nonce, auditoria de dependências, relatórios de segurança.
8. **Performance e a11y finais:** Lighthouse CI, bundle analyzer, axe, QA manual, `reports/*`.
9. **Deploy** em preview na Vercel → validação da Andressa → produção; redirects 301 das rotas antigas.

## 13. Definition of Done
- [ ] Todos os AC (AC-1…AC-8) passam no CI.
- [ ] Orçamentos de performance (seção 8) atendidos e documentados antes × depois.
- [ ] 0 falhas de contraste (WCAG AA) em PT e EN; tabela em `reports/contrast.md`.
- [ ] Headers de segurança nota A+/A; sem segredos no cliente nem no repositório.
- [ ] Licença de uso web da **Sugo Display** confirmada e registrada em `DECISIONS.md`.
- [ ] README atualizado (como rodar, variáveis de ambiente, decisões, como adicionar idioma/rede social).
- [ ] `DECISIONS.md` com toda suposição feita.

## 14. Decisões já tomadas e pendências

**Já definido:** fontes (League Gothic / Poppins / Sugo Display); texto de fundo (`andressa souza • software development webdesign java react.js springboot AI`, igual em PT e EN); redes (LinkedIn, GitHub, WhatsApp); e-mail via `mailto:` para `andressagss21@gmail.com`; `myMovies-mobile` priorizado no carrossel.

**Pendências para a Andressa (o agente deve perguntar no início):**
1. Exports/prints do Canva e paleta em HEX.
2. Arquivo da fonte **Sugo Display** e confirmação da licença para uso web.
3. A logo "Sugo Display" aparece só na Home ou também no header?
4. Confirmar o link limpo do LinkedIn e a exposição pública do número de WhatsApp.
5. Os ícones de contato usam a **cor de marca de cada rede** ou a cor da paleta do site?
6. Confirmar o nome exato do repositório `myMovies-mobile` no GitHub.
