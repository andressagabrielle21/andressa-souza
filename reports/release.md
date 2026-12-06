# Checklist final de release

Baseado na seção 13 do [SPEC](../SPEC-portfolio-andressa.md#13-definition-of-done). Os itens pendentes exigem evidência da versão candidata ao release.

## Definition of Done

- [ ] CI verde na revisão candidata, com AC-1 a AC-8, incluindo AC-6b. Conferir os resultados de Playwright e a matriz axe nas duas rotas, nas cinco larguras e com o diálogo aberto e fechado.
  - A verificação local passou com 7 testes unitários, 77 testes Playwright no build de produção e 12 na suíte de projetos. O Playwright pulou 37 combinações por perfil, conforme os filtros da suíte. As 20 combinações da matriz axe entre idioma, largura e estado do menu passaram no Desktop Chrome.
- [ ] Orçamentos de performance atendidos e comparativo antes × depois em `reports/perf.md`. Em mobile e desktop, conferir Performance ≥ 95, Acessibilidade, Boas práticas e SEO = 100, LCP ≤ 2,0 s, CLS ≤ 0,05, TBT ≤ 200 ms, JavaScript inicial ≤ 130 kB gzip e imagens do Hero ≤ 80 kB. Validar o preview no PageSpeed Insights ou WebPageTest e verificar INP ≤ 200 ms quando houver dados de campo.
  - Na coleta local parcial, a rota `/` carregou 142.376 bytes de JavaScript em gzip, acima do limite de 130.000 bytes. A amostra mobile também ficou abaixo da meta de Performance (66), com LCP de 2,77 s e TBT de 2.546 ms. A validação completa dos dois idiomas e o relatório comparativo seguem pendentes.
- [ ] Zero falhas de contraste WCAG AA em PT e EN. A [tabela de tokens](contrast.md) existe e o script local aprovou os 12 pares. Anexar a evidência do axe e dos testes de contraste renderizado da versão candidata.
- [ ] Cabeçalhos públicos com nota A ou A+ e ausência de segredos no cliente e no repositório. Conferir o [relatório local](security.md), repetir a inspeção no preview/produção e verificar o histórico antes de publicar.
- [ ] Confirmar a licença web da Sugo Display e registrar a autorização em [DECISIONS.md](../DECISIONS.md). A decisão atual usa Poppins como fallback enquanto a licença estiver pendente.
- [x] [README](../README.md) atualizado com instalação, ambiente, scripts, arquitetura, idiomas, redes sociais e trade-offs de `mailto:`.
- [x] [DECISIONS.md](../DECISIONS.md) consolidado com as decisões vigentes e a pendência de licenciamento.

A revisão encontrou zero TODOs atribuídos à Andressa no código. As duas ocorrências do marcador estão no SPEC e em TASKS, onde documentam a convenção e o pedido de busca.

## Validação de publicação

- [ ] Abrir o PR `v2 → main`. Conferir no preview as rotas `/` e `/en`, redirects antigos, cookie de idioma, imagem Open Graph e configuração de `GITHUB_TOKEN`.
- [ ] Testar em iPhone Safari e Android Chrome reais com rede lenta e zoom de 200%. Com VoiceOver ou NVDA, trocar o idioma, percorrer o carrossel e acionar o e-mail. Conferir a legibilidade e o modo de movimento reduzido.
- [ ] Após o merge, repetir as verificações de Lighthouse e de cabeçalhos no domínio público. Conferir `/`, `/en`, `/sitemap.xml` e `/robots.txt`.
- [ ] Atualizar o link do portfólio nos perfis LinkedIn e GitHub depois da validação em produção.
