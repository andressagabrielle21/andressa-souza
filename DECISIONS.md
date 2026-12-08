# Decisões

## Rotas, idioma e segurança

- O App Router usa `/[locale]`. A URL pública do português é `/` e usa um rewrite interno para `/pt`. O inglês é público em `/en`. O proxy usa `Accept-Language` na primeira visita à raiz e persiste a preferência no cookie `lang`. O seletor mantém a âncora.
- As rotas antigas de seção redirecionam para âncoras da página única. A CSP usa nonce por resposta, por isso o HTML dessas rotas é renderizado sob demanda. A verificação de segurança local está em [reports/security.md](reports/security.md).

## Referência visual, fontes e contraste

- Retrato, monograma e ilustração de contato vêm do mockup fornecido. Poppins usa os pesos 400 e 700 e serve de fallback para a logo. League Gothic tem preload desativado e é usada no fundo decorativo.
- A Sugo Pro Display do ZIP é trial. A licença fornecida limita o uso a projetos não comerciais com atribuição e restringe a distribuição de cópias e derivados. O webfont e seu subset dependem de autorização para publicação. [Licença web da Zetafonts](https://www.zetafonts.com/licensing/web)
- Sobre creme, o vermelho `#cd3622` dá 4,98:1 para texto normal e controles. O vermelho original `#e74732` dá 3,86:1 e serve para títulos grandes e ícones. Sobre roxo, o vermelho claro `#f9b5ab` dá 4,97:1. [Tabela de contraste](reports/contrast.md)
- O fundo decorativo usa League Gothic Italic preenchida e opacidade de 5% na camada. Os quatro ícones de contato usam contorno vermelho `#e74732` sem fundo, com contraste de 3,86:1 sobre creme.

## Projetos e contato

- `myMovies-mobile` é público e ativo e aparece primeiro. O fallback local é um snapshot de quatro repositórios públicos da mesma conta. A suíte de projetos simula a API com o Test Proxy do Next.js, restrito ao seu servidor de desenvolvimento.
- O contato segue a ordem LinkedIn, GitHub, WhatsApp e e-mail. WhatsApp e `mailto:` usam conteúdo localizado. O endereço de e-mail é público e o envio depende do cliente configurado pelo visitante.

## Movimento e auditoria

- O Hero usa animação CSS e eventos de ponteiro. O About usa CSS e IntersectionObserver. O carrossel carrega LazyMotion e domAnimation sob demanda. O seletor de idioma usa uma transição CSS para mover o indicador.
- A faixa decorativa permanece na parte inferior da tela e percorre a frase completa em um loop CSS horizontal independente da rolagem. Por solicitação posterior ao SPEC, a faixa continua em movimento com a preferência de movimento reduzido, usando metade da velocidade.
- O Lighthouse CI compara a mediana de três navegações por rota e perfil para notas e métricas. Os limites de bytes se aplicam a cada navegação. O JavaScript é medido compactando em gzip os arquivos do build.
- A barra móvel exibe somente o seletor de idioma, por solicitação posterior ao SPEC. Os links das seções aparecem a partir de 768 px. A auditoria axe verifica a barra renderizada nas cinco larguras.
