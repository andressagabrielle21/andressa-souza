# Portfólio Andressa Souza

Portfólio de página única em português do Brasil (`/`) e inglês (`/en`), com Next.js App Router, TypeScript estrito, Tailwind CSS e Framer Motion.

## Instalação

Use Node.js 24. Na raiz do repositório, execute:

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para iniciar o servidor de produção local, rode `npm run build` e `npm start`.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` se quiser configurar o token:

| Variável       | Obrigatória | Uso                                                                                                                                                                 |
| -------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN` | Não         | Autentica as chamadas à API do GitHub. Sem o token, o servidor usa a API pública, sujeita a limites menores. Em caso de falha, a seção usa os projetos de fallback. |

A configuração é validada com Zod em [src/lib/env.ts](src/lib/env.ts). Mantenha o token no servidor, sem prefixo `NEXT_PUBLIC_`. Na Vercel, configure-o separadamente nos ambientes Preview e Production, caso deseje autenticar a API.

## Scripts

| Comando                                   | Uso                                                            |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                             | Servidor de desenvolvimento                                    |
| `npm run build` / `npm start`             | Gerar e servir o build de produção                             |
| `npm run lint` / `npm run typecheck`      | ESLint e TypeScript sem emissão de arquivos                    |
| `npm run format` / `npm run format:check` | Aplicar ou conferir Prettier                                   |
| `npm test`                                | Testes unitários com Vitest                                    |
| `npm run test:e2e`                        | Playwright contra o build de produção, incluindo a matriz axe  |
| `npm run test:e2e:projects`               | Playwright com respostas simuladas da API de projetos          |
| `npm run check:contrast`                  | Conferir WCAG AA para os pares listados em `tokens-pairs.json` |
| `npm run analyze`                         | Bundle Analyzer em `.next/analyze/`                            |
| `npm run perf`                            | Lighthouse CI e orçamentos de transferência em `/` e `/en`     |
| `npm audit --omit=dev`                    | Auditar dependências de produção                               |

Antes dos testes de navegador, instale Chromium e WebKit com `npx playwright install chromium webkit`. Execute `npm run build` antes de `npm run test:e2e` e de `npm run perf`. O Lighthouse faz três navegações por rota. O perfil padrão é `mobile`. Defina a variável `LHCI_PROFILE` como `desktop` para medir o outro perfil. Se necessário, aponte `CHROME_PATH` para o executável do Chromium. Os resultados ficam em `.lighthouse-results/`.

O GitHub Actions executa os dois perfis do Lighthouse a cada atualização de refs
por `git push` e nos eventos de pull request. Os relatórios ficam nos artefatos
`lighthouse-mobile` e `lighthouse-desktop`.

## Arquitetura

- [src/app](src/app) reúne layout, página, metadados localizados, imagem Open Graph, sitemap, robots e manifesto. [src/proxy.ts](src/proxy.ts) negocia o idioma, respeita o cookie `lang` e aplica CSP com nonce.
- [src/i18n](src/i18n) guarda os dicionários tipados e as configurações de idioma. O seletor preserva a âncora da seção.
- [src/components](src/components) contém as seções e as interações de navegação, movimento e carrossel. O carrossel é carregado sob demanda.
- [src/content](src/content) centraliza canais de contato, texto do fundo e projetos de fallback. [src/lib/github.ts](src/lib/github.ts) busca e valida os projetos no servidor com revalidação a cada 3600 s.
- [src/styles](src/styles) reúne os tokens, as fontes e os estilos. [tests/e2e](tests/e2e) cobre os fluxos no navegador.

## Adicionar um idioma

1. Registre o código e seus metadados em `src/i18n/locales.ts` e atualize `isLocale`.
2. Crie um dicionário com as mesmas chaves de `pt.ts`, registre-o em `src/i18n/index.ts` e inclua-o no teste de paridade.
3. Atualize a negociação e o matcher de `src/proxy.ts`. Adapte o seletor para oferecer mais de duas opções, mantendo a preferência e a âncora.
4. Inclua o idioma em `src/lib/site.ts` e nas alternâncias Open Graph do layout. Confira sitemap, `hreflang`, `<html lang>` e imagem Open Graph. Amplie os testes de navegação e axe para a nova rota.

## Adicionar uma rede social

O release atual tem os quatro canais exigidos pelo SPEC. Para uma revisão futura do requisito:

1. Cadastre a URL em `src/content/social.ts`, na ordem de exibição, e adicione-a ao retorno de `getSocialLinks`.
2. Adicione o rótulo acessível em `contact.links` de cada dicionário e o SVG inline em `src/components/SocialIcons/SocialIcon.tsx`.
3. Configure a cor em `src/styles/contact.css` e registre o par de contraste. Use um fundo contrastante se a cor de marca ficar abaixo de 3:1.
4. Atualize o teste de contato para validar quantidade, ordem, nomes acessíveis, URLs, foco e alvos de pelo menos 44 px. Links externos usam `target="_blank"` e `rel="noopener noreferrer"`.

## Contato por e-mail

O `mailto:` abre um rascunho editável, com assunto e corpo no idioma ativo, no aplicativo ou webmail configurado pelo visitante. O site dispensa formulário, serviço de envio e armazenamento de mensagens. O endereço fica público no HTML e pode receber spam. Se o navegador não tiver um cliente associado, o clique pode não ter efeito. O endereço aparece no hover e no foco para que possa ser copiado.

Consulte as [decisões do projeto](DECISIONS.md) e o [checklist de release](reports/release.md).
