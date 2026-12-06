# Segurança do portfólio

Verificação de 6 de dezembro de 2026 no build de produção local do Next.js
16.5.0, servido com `next start`. As rotas `/` e `/en` retornaram HTTP 200
com a mesma política. O valor aleatório do nonce foi substituído por
`<NONCE>` nesta transcrição.

## Cabeçalhos efetivos

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<NONCE>' 'strict-dynamic'; script-src-attr 'none'; style-src 'self' 'nonce-<NONCE>'; style-src-attr 'unsafe-inline'; img-src 'self' data: https://avatars.githubusercontent.com; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cache-Control: no-store, private
```

O proxy gera 128 bits aleatórios por resposta. O Next.js usa o nonce nos
scripts de inicialização e o JSON-LD recebe o mesmo valor. As páginas são
renderizadas por requisição para evitar reutilização do nonce no HTML. A busca
dos projetos mantém seu cache de 3.600 segundos no servidor.
[CSP com nonce no Next.js](https://nextjs.org/docs/app/guides/content-security-policy)

Em produção, a exceção `unsafe-inline` se limita a atributos de estilo,
necessários para os valores de transformação gerados pelo Framer Motion e
pelos componentes de imagem. Folhas de estilo externas só carregam da mesma
origem. Blocos `style` e scripts inline exigem nonce. A política de desenvolvimento permite
`unsafe-eval`, estilos inline e WebSockets para o runtime de desenvolvimento
e o HMR. Essas permissões de desenvolvimento ficam fora da política de produção.

## Verificações

- Playwright confirmou os cabeçalhos, nonces distintos em requisições consecutivas e
  a correspondência com os scripts no HTML. Chrome desktop, Chrome móvel e
  WebKit móvel hidrataram a página, trocaram o idioma e carregaram a imagem do
  Hero e o carrossel sem erros ou eventos de violação da CSP.
- A busca em `src/` por `dangerouslySetInnerHTML` retornou zero ocorrências.
  A busca em `.next/static/` pelo nome `GITHUB_TOKEN`, por um valor sintético
  injetado no build e por padrões de tokens do GitHub retornou zero
  ocorrências. O teste com valor sintético preservou a configuração local
  do token real.
- `npm audit --omit=dev --json` encerrou com código 0. O registro retornou
  zero vulnerabilidades de produção, incluindo zero altas e zero críticas.
  O CI executa o audit com limiar alto.
- O Dependabot está configurado para verificar npm e GitHub Actions
  semanalmente após a configuração chegar à branch padrão.
  [Configuração de atualizações do Dependabot](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-version-updates)

## Verificações externas pendentes

As notas do Security Headers e do Mozilla Observatory dependem de um deploy
público HTTPS deste build. A validação local confirmou o valor do cabeçalho
HSTS. A aplicação do HSTS pelo navegador depende do acesso via HTTPS.

O repositório remoto foi confirmado como público. O GitHub documenta a
varredura automática de segredos em repositórios públicos. O estado dos
alertas administráveis e da proteção de push deste repositório permanece
sem confirmação, pois a conta conectada tem acesso de leitura.
[Secret scanning no GitHub](https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning)
