# F45: relatório final de QA (CRIVO), rodada 18

Data: 2026-11-30. Branch `docs/f45-revisao-sprint-02-rodada-2` em `1cb72de`. Base: `origin/main` local em `4eb0e13` (sem `git fetch`).
Complementa `F45-relatorio-crivo-final.md` (rodada 8) e repete nele o que o comandante pediu: verify do backend, testes do app, varredura de CPF e ciclo vermelho e verde, tudo num clone novo da `main`.
**Não aprova a F45 e não marca nenhuma feature como Aprovada: a aprovação é humana.**

Convenção: **VI** = vi rodar nesta rodada. **RELATO** = outro agente executou e eu li o documento. **NÃO VERIFICADO** = ninguém executou.

## 1. O que executei (VI)

Ambiente: macOS, JDK Temurin 21.0.10, Node v24.13.1, Docker (Testcontainers com MySQL 8.4). Clone novo (`git clone` do repositório local, depois `checkout --detach` em `4eb0e13`), sem `node_modules` nem `target`.

| # | Comando | Resultado real |
|---|---|---|
| 1 | `apps/api/mvnw -B -f <clone>/apps/api/pom.xml clean verify` | `BUILD SUCCESS`, 01:21 min. Failsafe: `Tests run: 223, Failures: 0, Errors: 0, Skipped: 0`. Surefire (soma dos 27 `TEST-*.xml`): 285 testes. Total 508, 0 falhas |
| 2 | `npm --prefix <clone>/apps/mobile ci` | instalou; `npm audit` avisa vulnerabilidades (não analisei, ver riscos) |
| 3 | `... run lint` | `15 problems (0 errors, 15 warnings)`; 13 corrigíveis com `--fix` |
| 4 | `... run typecheck` | `tsc --noEmit`, sem erro |
| 5 | `... test -- --silent` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; 7,6 s. Os 34 ignorados são o `f35-real-api` |
| 6 | `node cpfscan.mjs <clone> apps docs .github` (só arquivos rastreados, dígito verificador conferido, imprime contagem e caminho) | **`main`: 53 ocorrências em 23 arquivos** (`apps/` 38 em 14 arquivos; `docs/` 15 em 9 arquivos) |
| 7 | mesmo script na branch | **branch: `apps/` 38 em 14 arquivos; `docs/` e `.github/` 0**. Bate com a contagem do VIGIA (rodada 5) |
| 8 | Vermelho e verde de N-05, LG-04, N-09, N-06, LG-03 (seção 2) | os 5 reproduzidos |
| 9 | `gitleaks detect --source . --redact` | `626 commits scanned`, `no leaks found` |
| 10 | `git log origin/main..HEAD`: formato dos assuntos e `co-authored-by` | 50 commits, 0 fora de Conventional Commits, 0 com coautor |
| 11 | maior blob que a branch acrescenta (`git rev-list --objects` + `cat-file --batch-check`) | 188 461 bytes (`par-C1-criar-cliente-vazio.png`); nenhum binário grande, jar ou `.env` |
| 12 | `git diff --stat origin/main...HEAD -- apps` | vazio: a branch não altera `apps/` |
| 13 | `grep` de hex e de `fetch(`/`axios(` em `apps/mobile/{app,src}` do clone | hex em produção só em `src/theme/tokens.ts` (os demais são `*.test.*`); `fetch(` só em `services/http-client.ts` e `services/auth-service.ts` (e no `f35-real-api.test.tsx`) |

Observação do `verify`: o log mostra duas linhas `ERROR ... GlobalExceptionHandler: Erro inesperado excecao=...DataAccessResourceFailureException path=/api/v1/pecas` (e `/servicos`). São testes que simulam falha de banco; a linha leva só a classe da exceção e o caminho, sem dado pessoal.

## 2. Ciclo vermelho e verde das 5 correções pequenas (VI, independente do ESPRESSO e da ORLA)

Os componentes foram movidos para pastas depois das correções, então o `checkout` do commit pai não funciona. Desfiz cada correção à mão no arquivo atual do clone, rodei os testes da pasta, restaurei com `git checkout -- apps/mobile` e rodei de novo.

Vermelho (4 correções simples juntas, depois a LG-03 separada):

| Achado | Commit | Teste que falha sem a correção |
|---|---|---|
| N-05 | `919d39a` | `HeaderIconButton › should draw the white focus ring only while focused (F45 N-05, WCAG 2.4.7)` |
| N-06 | `eed2d2b` | `InlineNotice › should give the dismiss button a 48 x 48 touch area around its icon (F45 N-06)` |
| LG-04 | `d5a04b2` | `SearchField › should turn off keyboard suggestions so searched names are not remembered (F45 LG-04)` |
| N-09 | `26acea2` | `VehicleFormFields › should set the owner name weight by font family token, not by fontWeight (F45 N-09)` |
| LG-03 | `301cdf4` | 5 testes `ClientFormFields › should keep the autofill service away from the client field ...` (nome, telefone, e-mail, CPF, endereço) |

Saídas: quatro correções simples, `Tests: 4 failed, 36 passed, 40 total`; LG-03, `Tests: 5 failed, 16 passed, 21 total`. Verde: `Tests: 40 passed, 40 total` e `Tests: 21 passed, 21 total`. Clone restaurado, `git status --short` do clone com 0 linhas.

Limitação: no N-06 o vermelho usa `left: 8` e `right: 8`, que reproduz o efeito (área menor que 48), não o texto exato do código antigo. A correção original `eed2d2b` estava em `inline-notice.tsx` e hoje vive em `inline-notice.styles.ts`.

## 3. Status por feature (critério 1)

Nenhuma como **Aprovada**.

| Feature | Status | Evidência |
|---|---|---|
| F03a Clientes listar | Com ressalva | VI: ITs de listagem no verify (#1). ADR-017 `proposto`. Card ausente no repo (L-02 a L-08 sem fonte) |
| F03b / F08 Clientes detalhe | Com ressalva | VI: `ClienteDetalheIT`, 14 testes. DET-11 e DET-16 sem teste. `historicoOs` vazio até a F-API-10 |
| F03c / F09 Clientes criar | Com ressalva | VI: `ClienteCriarIT`, 30 testes. CPF repetido responde 409, o card dizia 201 (ADR-020 `proposto`). R4-01: API aceita CPF com dígito errado (RELATO) |
| F03d / F10 Clientes editar | Com ressalva | VI: `ClienteAtualizarIT`, 33 testes. Deadlock real do MySQL não provado (LAC-07) |
| F04 Veículos | Com ressalva | VI: `VeiculoIT`, 56 testes. C19a parcial. 400 de veículo devolve chaves, conforme ADR-023 |
| F26 Protótipo | **Não verificada** | Aprovação no Figma sem registro; `get_comments` negado ao ESQUADRO; seção "aguardando aprovação" (RELATO, rodada 16) |
| F35 Front mobile | Com ressalva | VI: lint 0 erros, tipos ok, 891 testes passam, 5 correções com vermelho e verde. Sem leitor de tela, teclado externo nem captura 360x740 |

## 4. Critérios de aceitação

| # | Status | Evidência |
|---|---|---|
| 1 | Parcial | Tabela da seção 3: uma linha por feature, nenhuma Aprovada. F26 fica "Não verificada" (fora das três categorias) até o PO registrar a aprovação |
| 2 | Atendido | #1: clone novo da `main`, 508 testes, 0 falhas |
| 3 | Parcial | #3 a #5 em clone novo. `f35-real-api` não repetido: **3 invocações** (limitação F-APP-5, ORLA, 2026-12-04) |
| 4 | Parcial | Matriz de 146 linhas é rastreabilidade. Os cards de F03a, F03c, F03d e F35 **não estão em `docs/product/`** (os três `F35-recebido-*` são repasses, não cards) |
| 5 | Atendido | ITs de Clientes e Veículos passam em #1 (401, 404, 400, 409). Bateria HTTP completa de 38 respostas é RELATO da rodada 8, não repeti hoje |
| 6 | Parcial | 38 CPFs válidos em 14 arquivos de `apps/` e captura E1 (VG-10); política P1 a P4 ainda proposta; sem log com dado pessoal (RELATO VIGIA) |
| 7 | **Não atendido** | Sem aparelho, VoiceOver, TalkBack ou teclado externo. Prazo F-APP-4: 2026-12-09 |
| 8 | Parcial | Carregando e erro capturados em iOS 402x874 (RELATO). 360x740 e API desligada não feitos. Preenchido em criar e vazio em editar sem frame (D-PO-4) |
| 9 | Parcial | DIV-1 a DIV-9 e R10-01 a R10-04 registrados, mais R16-01 (hipótese). Capturas 360x740 não geradas |
| 10 | Atendido | #13: sem hex fora de `tokens.ts`, sem chamada de rede fora de `services/`. Texto fixo e espaçamento: RELATO das rodadas 8 e 17, não repeti hoje |
| 11 | Parcial por desenho | `historicoOs` vazio até a F-API-10 (ARQ-25). Tela não aberta por mim |
| 12 | Parcial | D-B, D-C, D-E, D-F, D-G com dono e prazo. D-8 **não confirmada**: sem os PRDs não dá para afirmar que não há outra decisão aberta |
| 13 | Atendido | Cada achado tem severidade, tamanho, dono e destino nos documentos da revisão. Os 27 cards ainda não foram abertos no painel (tarefa 14) |
| 14 | Parcial | A revisão **permanece aberta**, como o cenário manda. Linha 34 do registro em branco: ninguém preencheu a ciência |
| 15 | Parcial | `git status --short`: 9 itens não rastreados (7 worktrees de outras features, `.f45-clone/`, `.qa-wt/`), nada rastreado modificado. Commits ok, gitleaks limpo, sem binário grande. `03e7646` (na `main`) tem `Co-Authored-By`. Decisões da pessoa pendentes |
| 16 | Atendido | Seção 2: 5 correções, cada uma em `fix(mobile)` próprio com teste; vermelho e verde reproduzidos por mim |
| 17 | Atendido | A branch não altera `apps/`; os não pequenos viraram cards no catálogo |
| 18 | Atendido | 5 correções usadas (D-PO-2); excedente tem destino de card |
| 19 | Atendido | #1 a #5 rodados na `main`, que já contém as 5 correções: 508 e 891 testes, 0 falhas |

## 5. O que a árvore da branch tem hoje

`git status --short` (9 linhas, todas `??`): `.cartografo-f11i-wt/`, `.cartografo-f14-wt/`, `.cartografo-wt/`, `.espresso-f11m-wt/`, `.espresso-f14-wt/`, `.espresso-f17-wt/`, `.espresso-wt/`, `.f45-clone/`, `.qa-wt/`. Não apaguei nem ignorei nenhum.

## 6. Não verificado (por mim nem por ninguém neste ambiente)

- Leitor de tela, teclado externo, anel de foco do N-05 e anúncio de erro de formulário nas 7 telas.
- Capturas 360x740 e os quatro estados com a API desligada.
- Contraste no app renderizado (os valores existentes são calculados sobre tokens).
- `f35-real-api` numa única invocação.
- Aprovação da F26 no Figma.
- Texto dos cards F03a, F03c, F03d e F35, logo critério 4 e D-8.
- Os 15 avisos de lint não têm destino definido; `npm audit` não foi analisado.

## 7. Pendências humanas

1. Linha 34 do registro: F35 Concluída (PR #36) ou ressalva escrita sobre o `historicoOs` (prazo proposto 2026-12-02).
2. Aprovação da F26 e decisões N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5, DIV-9, N-01 (2026-12-02).
3. Destino de `.f45-clone/` e `.qa-wt/`; `03e7646` como ressalva ou correção de histórico.
4. Colar os 4 cards em `docs/product/` e indicar L-02 a L-08.
5. Autorizar a abertura dos 27 cards.
6. P9 (2026-12-02) e P1 a P4 (2026-12-04); depois do merge, repetir a varredura de CPF em `docs/` esperando 0 (hoje 15 na `main`, 0 na branch).
