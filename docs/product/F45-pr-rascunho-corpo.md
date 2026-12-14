# F45: rascunho do corpo do PR de continuação (revisão da Sprint 02, rodada 15)

Título sugerido: `docs(f45): rodadas 3 a 15 da revisão da Sprint 02 com paridade F26, LGPD e cards de correção`

Base: `main` (`4eb0e13`, conferida em 2026-11-30 sem `git fetch`). Branch: `docs/f45-revisao-sprint-02-rodada-2`, 48 commits à frente da base (contados depois do commit deste rascunho). **Nada foi enviado** (sem push, sem PR aberto).

**Este PR continua o #62.** O #62 (`0151ca3`, 26/11) já levou à `main` o estado de 25/11 desta branch. Os 48 commits abaixo vieram depois e não estão na `main`.

## O que mudou

Só documentação, evidência e uma exceção de configuração. **`apps/` não tem diferença contra a `main`** (`git diff --shortstat origin/main...HEAD -- apps` vazio). Fora de `docs/` há um arquivo: `.gitleaks.toml`.
`git diff --shortstat origin/main...HEAD`: 113 arquivos, cerca de 3 650 inserções e 156 remoções (30 `.md`, 78 `.png`, 1 `.mjs`, 1 `.py`, 2 `.sh`, 1 `.toml`; contagem antes deste commit). Maior PNG: 210 191 bytes.

- `docs/product/F45-relatorio-crivo-final.md`: relatório de QA com o que foi visto rodar (VI), o que é relato e o que não foi verificado; rodadas 9, 11 e 13 em clones novos.
- `docs/product/F45-registro-do-po-e-cards-de-correcao.md`: registro do PO (rodada 15 na seção 10) e texto dos cards.
- `docs/product/F45-catalogo-de-cards-de-correcao.md`: 29 IDs de card (27 para abrir), com Gherkin de F-API-9, F-CI-1, F-APP-14 e F-API-10 (historicoOs).
- `docs/security/F45-vigia-auditoria-lgpd-jwt.md`: auditoria LGPD e sondagem de JWT.
- `docs/design/F45-*.md` e `docs/design/f45-capturas/`: auditoria, paridade F26 x app (7 telas, 4 estados), evidência do app e capturas dos frames do Figma sem e com a camada de foco.
- `.gitleaks.toml`: exceção para o JWT de exemplo (assinatura literal `assinatura-invalida`) de `docs/product/f45-sondagem-api.sh`.

## Por quê

Fechar a Sprint 02 com evidência executada depois do merge de F03c, F04, F03d e F35. Separa o que foi corrigido (5 achados pequenos, já na `main` pelo #62) do que vira feature de correção. Registra o que ninguém verificou, para não parecer que foi.

## Como verificar

    git rev-list --count origin/main..HEAD                    # 48
    git diff --shortstat origin/main...HEAD -- apps           # vazio
    git log --format=%B origin/main..HEAD | grep -ic co-authored   # 0
    apps/api/mvnw -B -f apps/api/pom.xml clean verify         # branch: 418 testes, 0 falha (CRIVO, 2026-11-30). main 4eb0e13: 508 testes, 0 falha
    npm --prefix apps/mobile ci
    npm --prefix apps/mobile run lint                         # 0 erros, 15 avisos
    npm --prefix apps/mobile run typecheck                    # sem erro
    npm --prefix apps/mobile run format:check                 # ok
    npm --prefix apps/mobile test -- --silent                 # 891 passam, 34 ignorados (f35-real-api precisa de API real)
    node --test docs/design/f26-frames/dados-ficticios.test.mjs   # 7 de 7 (rodada 8)
    gitleaks detect --source . --redact                       # no leaks found (608 commits, CRIVO)

## Avisos para quem revisa

- **Antes de abrir o PR:** trazer a `main` para a branch dá **1 conflito**, em `docs/design/figma.md` (`git merge-tree --write-tree --name-only HEAD origin/main`). A branch está 81 commits atrás. O ESQUADRO resolve o conflito e o CRIVO repete o `verify` no resultado. Como `apps/` não difere da `main`, o `verify` da `main` deve valer, mas isso é inferência até a repetição (D-PO-14).
- **Nenhuma feature está Aprovada.** F26 está **Não verificada** (sem registro de aprovação no Figma). F35 e as demais estão **Com ressalva**.
- **A revisão não fecha sozinha.** Falta: ciência da pessoa sobre a F35 (registrada como Concluída, PR #36, pelo PO); aprovação da F26 ou aceite de fechar sem ela; destino de `.f45-clone/` e `.qa-wt/`; decisão sobre o trailer `Co-Authored-By` do `03e7646`, que já está na `main`. Os 4 itens estão com prazo vencido; nova proposta: 2026-12-02 (D-PO-17).
- **ADR-017 e ADR-020 seguem `proposto` na `main`.** O aceite é da pessoa.
- **Não verificado por ninguém:** VoiceOver, TalkBack, teclado externo e capturas 360x740 (as existentes são 402x874). Prazo F-APP-4: 2026-12-09.
- **`f35-real-api` passa em 3 invocações, não em uma** (34 de 34): a suíte não cria as próprias fixtures (F-APP-5).
- **A matriz de 146 linhas prova rastreabilidade, não cobertura.** O texto dos cards F03a, F03c, F03d e F35 não existe em nenhuma ref do repositório; a matriz e o D-8 não provam cobertura total dos cenários aprovados.
- **Política de dados do cliente é proposta** (P1 a P4 até 2026-12-04; P9 até 2026-12-02). Bloqueia cadastrar o primeiro cliente real.
- **CPF de dígito válido:** em `docs/` e `.github/` na branch: 0; em `apps/`: 38 ocorrências em 14 arquivos (todas em teste ou comentário), reconferidas em 2026-11-30. Na `main` ainda há 9 documentos com CPF válido, que saem com este merge (VG-14); repetir a varredura de `docs/` depois do merge, esperando 0. A captura `app-E1-...` ainda mostra um CPF inteiro. Ressalva com dono e data (F-APP-8, F-API-6, F-DOC-2, 2026-12-04). Este corpo de PR não traz nenhum.
- **Higiene:** `git status` lista 9 itens não rastreados: `.f45-clone/` e `.qa-wt/` (desta revisão) e 7 worktrees de outras features (F05a, F11, F14, F17), que **não são desta revisão** e não devem ser apagados sem conferir push.
- Nenhum card foi aberto no painel (27 para abrir; o PO não tem acesso ao painel).
