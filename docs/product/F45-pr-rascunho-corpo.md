# F45: rascunho do corpo do PR (revisão da Sprint 02, rodada 10)

Título sugerido: `docs(f45): relatório da revisão da Sprint 02 com evidência executada depois do merge`

Base: `main` (`00f3236`). Branch: `docs/f45-revisao-sprint-02-rodada-2`. **Nada foi enviado** (sem push, sem PR aberto).

## O que mudou

Documentação, 47 capturas PNG (a maior com 210 KB), testes de fixture e uma exceção de configuração do gitleaks.
**Código de produto de `apps/` não mudou** desde `00f3236`. Em `apps/` há 3 arquivos diferentes (142 inserções), todos de teste ou configuração de teste:
`ClienteDetalheIT.java`, `VeiculoIT.java` e `jest.config.js` (`git diff --stat 00f3236 HEAD -- apps`).

- `docs/product/F45-relatorio-crivo-final.md`: relatório final de QA, com evidência por comando e o que não foi verificado.
- `docs/product/F45-relatorio-revisao-sprint-02.md`, `F45-matriz-gherkin-x-teste.md`, `F45-evidencia-api-espresso.md`: relatório da TORRE, matriz (146 linhas) e evidência da API.
- `docs/product/F45-espresso-rodada-5-vermelho-e-verde.md`: prova de vermelho e verde das correções pequenas.
- `docs/product/F45-registro-do-po-e-cards-de-correcao.md`: registro do PO e texto dos cards de correção.
- `docs/product/F45-catalogo-de-cards-de-correcao.md`: lista reconciliada dos cards (28 IDs) com Gherkin de F-API-9, F-CI-1 e F-APP-14.
- `docs/security/F45-vigia-auditoria-lgpd-jwt.md`: auditoria LGPD e sondagem de JWT.
- `docs/design/F45-*.md`, `docs/design/f45-capturas/`: auditoria, paridade e evidência do app.
- `.gitleaks.toml`: exceção para o JWT de exemplo (assinatura literal `assinatura-invalida`) de `docs/product/f45-sondagem-api.sh`. Sem ela o job `segredo-vazado` do `ci-api-ok` falha neste PR.

## Por quê

Fechar a Sprint 02 com evidência executada **depois** do merge de F03c, F04, F03d e F35, separando o que foi corrigido (5 achados pequenos, já na `main`) do que vira feature de correção (28 IDs de card, 26 para abrir; índice e Gherkin em `docs/product/F45-catalogo-de-cards-de-correcao.md`).

## Como verificar

    git diff --stat 00f3236 HEAD -- apps                      # 3 arquivos, 142 inserções (só teste)
    apps/api/mvnw -B -f apps/api/pom.xml clean verify        # 418 testes (250 + 168), 0 falha, BUILD SUCCESS (clone novo, 26/11)
    npm --prefix apps/mobile ci
    npm --prefix apps/mobile run lint                        # 15 avisos, 0 erro
    npm --prefix apps/mobile run typecheck                   # sem erro
    npm --prefix apps/mobile run format:check                # ok
    npm --prefix apps/mobile test -- --silent                # 891 passam, 34 ignorados (f35-real-api precisa de API real)
    node --test docs/design/f26-frames/dados-ficticios.test.mjs   # 7 de 7
    gitleaks detect --source . --redact                      # no leaks found

## Avisos para quem revisa

- **A branch está 55 commits atrás da `main` atual (`dada75a`, Catálogo).** O `verify` da `main` atual passa (471 testes) e o de `HEAD` também (418), mas o PR vale para a base escolhida: decidir entre atualizar a branch ou manter `00f3236`, e repetir o `verify` depois (`F45-relatorio-crivo-final.md`, seção 13).
- **Nenhuma feature está Aprovada.** F26 está **Não verificada** (sem registro de aprovação no Figma). F35 e as demais estão **Com ressalva**.
- **A revisão não fecha sozinha:** falta a ciência da pessoa sobre a F35 (registrada como Concluída, PR #36, pela BUSSOLA), a aprovação da F26, o destino de `.f45-clone/` e `.qa-wt/` e a decisão sobre o trailer `Co-Authored-By` do `03e7646`, que já está na `main`.
- **Não verificado por ninguém:** VoiceOver, TalkBack, teclado externo, capturas 360x740 (as existentes são 402x874). Prazo F-APP-4: 2026-12-09.
- **`f35-real-api` passa em 3 invocações, não em uma** (34 de 34; mais 1 tentativa descartada por erro de semente): a suíte não cria as próprias fixtures (F-APP-5). Fonte: `docs/design/F45-evidencia-app-orla-rodada-2.md`, seção 3.
- **A matriz de 146 linhas prova rastreabilidade, não cobertura.** Texto dos cards F03a, F03c, F03d e F35 ausente do repo: a matriz e o D-8 (decisões abertas) não provam cobertura total dos cenários aprovados.
- **Política de dados do cliente é proposta** (P1 a P4 até 2026-12-04; P9 até 2026-12-02). Bloqueia cadastrar o primeiro cliente real.
- **CPF de dígito válido:** 43 ocorrências em 18 arquivos (37 em testes), reconferidas em 2026-11-26. A captura `app-E1-...` ainda mostra um CPF inteiro (VG-10). Ressalva com dono e data (F-APP-8, F-API-6, 2026-12-04). Este corpo de PR não traz nenhum.
- Nenhum card foi aberto no painel (26 para abrir; o PO não tem acesso ao painel).
