# F45: relatório final de QA (CRIVO), revisão da Sprint 02 (Clientes e Veículos), rodada 8

Data: 2026-11-26. Branch `docs/f45-revisao-sprint-02-rodada-2`. Clone novo em `e4087b5` (HEAD antes do meu commit; base `origin/main` = `00f3236`).
Substitui a versão de 2026-11-25 (HEAD `126d44d`). Consolida TORRE, ESPRESSO, VIGIA, ESQUADRO, ORLA e BUSSOLA.
**Não aprova a F45 e não marca nenhuma feature como Aprovada: o aceite é humano.**

Convenção de evidência:
- **VI** = vi rodar nesta etapa (comando e saída reais abaixo).
- **RELATO** = outro agente executou; li o documento dele e não repeti.
- **NÃO VERIFICADO** = ninguém executou, ou não há como neste ambiente.

## 1. Como cada ponto da revisão humana foi tratado

| Critério | Pedido | O que fiz | Estado |
|---|---|---|---|
| 1 | Nenhuma Aprovada; reclassificar a F26 | Nenhuma linha é Aprovada (seção 3). F26 segue **Não verificada**: a aprovação no Figma e a decisão do PO continuam sem registro | Parcial: depende de pessoa (H-3) |
| 3 | Clone novo, `npm ci`, `f35-real-api` numa invocação | Clone novo da branch, `npm ci`, lint, tipos, formato e suíte (seção 2, #2 a #6). **Uma invocação do `f35-real-api` não é possível**: o bloco "lista vazia" exige banco vazio, os demais exigem 3 clientes de apoio e o bloco do histórico exige OS inserida por SQL (não há endpoint de OS). Registro as 3 invocações (padronizado em 26/11 pela tabela da ORLA, rodada 2, seção 3) como **limitação** (F-APP-5) | Parcial, limitação aceita pelo próprio pedido |
| 4 | Colar o texto dos cards F03a, F03c, F03d, F35; indicar L-02 a L-08 | **Não feito.** Conferi `docs/product/`: os cards desses quatro não estão no repo e eu não tenho o texto. Não vou reconstruí-lo de memória. L-02 a L-08 não aparecem em documento algum | Aberto: pessoa (H-5) |
| 6 | Trocar CPFs válidos ou ressalva com dono e data; P1 como proposta | Reconto: **43 CPFs de dígito válido em 18 arquivos** (seção 2, #9). Troca de 18 arquivos de teste não é achado pequeno; ficam com **ressalva** (F-APP-8 e F-API-6, 2026-12-04). O rascunho do PR tem 0. P1 consta como proposta, com P1 a P4 até 2026-12-04 e P9 até 2026-12-02 (VIGIA, confirmado) | Parcial, ressalva com dono e data |
| 7 | Percorrer as 7 telas com leitor de tela e teclado externo; contraste no app | **Não feito.** Esta máquina não tem aparelho, `idb` nem `adb`. Contraste: ESQUADRO mediu no app renderizado (RELATO, seção 5). Prazo F-APP-4: 2026-12-09 | **Não atendido** |
| 8 | Provocar carregando e erro em cada tela; lacuna de design | ESQUADRO e ORLA capturaram carregando e erro no app (RELATO, 10 capturas novas). Lacuna de design registrada (D-PO-4): preenchido em criar e vazio em editar não têm frame | Parcial |
| 9 | Capturas 360x740; PO decide N-02, N-07, PA-04, PA-05, PA-06 | As capturas existentes são iOS 402x874 (não consigo gerar 360x740 sem aparelho). Decisões do PO seguem abertas (H-3, 2026-11-28) | Parcial |
| 10 | Busca de espaçamento fora dos tokens, com controle positivo | **Feita e repetida por mim** (seção 2, #10): 1 linha (`zIndex: 1`, não é espaçamento), controle positivo detectado | Atendido |
| 12 | Colocar os PRDs F03a, F03c, F03d em `docs/product` e confirmar D-8 | Mesmo bloqueio do critério 4. D-B, D-C, D-E, D-F, D-G seguem com dono e prazo (D-PO-7). **D-8 não confirmado**: sem o texto dos PRDs não dá para afirmar que não há outras decisões abertas | Parcial |
| 14 | PO registra a F35 por escrito | BUSSOLA registrou: **F35 Concluída, PR #36 (entrou na `main` pelo #34, `00f3236`)**, com ressalva explícita do histórico de OS até a F-API-10 (`F45-registro-do-po-e-cards-de-correcao.md`, seção 2). O espaço "Ciência da pessoa" está em branco: falta a pessoa assinar | Registrado pelo agente PO, falta ciência |
| 15 | Destino de `.f45-clone/` e `.qa-wt/`; `03e7646` | **Não apaguei nem ignorei.** São 531 MB e 518 MB; `.qa-wt` é worktree registrado. Escrever em `.git/info/exclude` foi negado pelo ambiente na rodada anterior e não contornei. Comandos para a pessoa na seção 7. `03e7646`: recomendação de aceitar como ressalva (D-PO-8) | Aberto: pessoa |
| 16 | Reexecutar vermelho e verde de N-06, LG-04, N-09, LG-03 | **Feito por mim, independente do ESPRESSO** (seção 2, #7). As 5 correções têm vermelho e verde reproduzidos | Atendido |

## 2. O que eu executei (VI)

Ambiente: macOS, JDK Temurin 21.0.10, Node v24.13.1, Docker Desktop (Testcontainers com `mysql:8.4`). Clone novo em área temporária fora do repositório, sem `node_modules` nem build prévio.

| # | Comando | Resultado real |
|---|---|---|
| 1 | `apps/api/mvnw -B -f <clone>/apps/api/pom.xml clean verify` | surefire `Tests run: 250, Failures: 0, Errors: 0, Skipped: 0`; failsafe `Tests run: 168, Failures: 0, Errors: 0, Skipped: 0`; **418 testes**; `BUILD SUCCESS`; `Total time: 01:05 min`. Na `main` (`00f3236`) são 410: os 8 a mais são `ClienteDetalheIT` e `VeiculoIT` desta branch |
| 2 | `npm --prefix <clone>/apps/mobile ci` | `added 1084 packages in 4s` |
| 3 | `npm --prefix <clone>/apps/mobile run lint` | `✖ 15 problems (0 errors, 15 warnings)`, todos `@typescript-eslint/array-type`; 13 corrigíveis com `--fix` |
| 4 | `... run typecheck` | `tsc --noEmit`, sem erro |
| 5 | `... run format:check` | `All matched files use Prettier code style!` |
| 6 | `... test -- --silent` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; 10,4 s. Os 34 ignorados são o `f35-real-api` (precisa de API real) |
| 7 | `node redgreen.mjs <clone>/apps/mobile` (desfaz cada correção no clone, roda `npx jest <pasta do componente> --silent`, restaura, roda de novo) | **N-06**: vermelho `1 failed, 6 passed, 7 total` (`should give the dismiss button a 48 x 48 touch area around its icon (F45 N-06)`); verde `7 passed`. **LG-04**: vermelho `1 failed, 9 passed, 10 total` (`should turn off keyboard suggestions so searched names are not remembered (F45 LG-04)`); verde `10 passed`. **N-09**: vermelho `1 failed, 16 passed, 17 total` (`should set the owner name weight by font family token, not by fontWeight (F45 N-09)`); verde `17 passed`. **LG-03**: vermelho `5 failed, 16 passed, 21 total` (nome, telefone, e-mail, CPF e endereço); verde `21 passed`. Números idênticos aos do ESPRESSO (`F45-espresso-rodada-5-vermelho-e-verde.md`). Limitação herdada: no N-06 o vermelho usa `left: 8` e `right: 8`, que reproduz o efeito (área menor que 48), não o texto exato do código antigo. A N-05 eu reproduzi na rodada anterior (`1 failed, 5 passed` sem a correção; `6 passed` com ela) |
| 8 | `node --test docs/design/f26-frames/dados-ficticios.test.mjs` | `tests 7, pass 7, fail 0` |
| 9 | Varredura de CPF com dígito verificador válido em arquivos de texto rastreados (`cpfscan.mjs`, imprime só contagem e caminho) | **43 ocorrências em 18 arquivos**, igual ao reportado pelo VIGIA. 37 em testes (`use-client-form.test.tsx` 6, `f35-real-api.test.tsx` 5, `clients-service.test.ts` 5, entre outros), 1 comentário de produto (`cpf-format.ts:6`, exemplo de documentação), 5 em documentos e scripts (`F45-evidencia-app-orla-rodada-2.md` 2, ADR-020, `politica-dados-pessoais-cliente.md`, `f45-sondagem-api-put-404.sh`). `F45-pr-rascunho-corpo.md`: 0 |
| 10 | Busca de espaçamento: `grep -rEn --include='*.ts' --include='*.tsx' "\b((padding\|margin)(Top\|...)?\|gap\|...\|zIndex)[[:space:]]*:[[:space:]]*-?[1-9][0-9]*..." apps/mobile/app apps/mobile/src \| grep -vE '\.test\.(ts\|tsx):\|/src/theme/tokens\.ts:'` (expressão completa em `F45-evidencia-app-orla-rodada-7.md`, seção 3) | **1 linha**: `close-button.styles.ts:17: zIndex: 1,` (ordem de empilhamento, não espaçamento). **Controle positivo:** plantei `zz-plantado.styles.ts` com `padding: 13, marginTop: 7, gap: 5, borderRadius: 6, width: 200` no clone e a busca o encontrou (linha 1); apaguei o arquivo. Limite: não pega número em template string nem estilo montado por função |
| 11 | `gitleaks detect --source . --redact` (518 commits) | **1 achado antes da minha correção** (`jwt`, `docs/product/f45-sondagem-api.sh:22`, commit `8d7a8c0`), **falso positivo** (seção 4, CRIVO-04). Depois do commit `43414ce`: `no leaks found` |
| 12 | `git log origin/main..HEAD` | 35 commits na rodada 8 (43 na rodada 9, seção 11), **0 fora do padrão Conventional Commits**, 0 com `co-authored`. 47 PNGs de evidência em `docs/design/f45-capturas/`, o maior com 210 191 bytes. Nenhum jar, `.env` ou arquivo gerado no diff |
| 13 | `git diff --stat 126d44d HEAD -- apps` | vazio: o código de `apps/` é o mesmo da rodada anterior. Por isso **não repeti** a suíte `f35-real-api` e a bateria HTTP (seções 3 e 4), que continuam valendo como VI da rodada anterior |

Do que a rodada anterior executou e continua valendo, porque `apps/` não mudou: `f35-real-api` contra o jar da API com MySQL 8.4 descartável, **34 de 34 passaram, em 3 invocações** (1: banco vazio, 1 passou; 2: semente SQL de 3 clientes, 1 veículo e 1 OS, 32 passaram e 1 falhou por erro de semente; 3: só o teste de CPF duplicado na edição, 1 passou; mais 1 tentativa descartada, 27 passaram e 7 falharam por falta de fixture). Texto anterior dizia 2 invocações e omitia a 3ª; corrigido pela BUSSOLA em 26/11; log do contêiner com 0 ocorrência de CPF, telefone, e-mail, nome, placa, senha, `Bearer`, `eyJ`, `at ` e `Duplicate entry`; contraste em 12 regiões de 3 capturas (menor 4,93:1).

## 3. Status por feature (critério 1)

Nenhuma como **Aprovada**.

| Feature | Status | Evidência | Comando |
|---|---|---|---|
| F03a Clientes listar | Com ressalva | VI: ITs de listagem no build de 418 testes. Matriz: 14 cobertos, 4 parciais. ADR-017 `proposto`. Texto do card ausente no repo (LAC-06) | #1, `F45-matriz-gherkin-x-teste.md` |
| F03b / F08 Clientes detalhe | Com ressalva | VI: `ClienteDetalheIT` (14 testes) passa. DET-11 (500 sem vazar dado) e DET-16 (upgrade V3 para V4) sem teste. D-B, D-E, D-F, D-G abertas | #1 |
| F03c / F09 Clientes criar | Com ressalva | VI: `ClienteCriarIT` (30) passa; 201, 400 e 409 vistos no jar. CPF repetido responde **409**, o card dizia 201 (ADR-020 `proposto`). R4-01: a API aceita CPF com dígito errado | #1 e bateria da rodada anterior |
| F03d / F10 Clientes editar | Com ressalva | VI: `ClienteAtualizarIT` (33) passa; PUT 404 e 409 vistos. Deadlock real do MySQL **não provado** (LAC-07) | #1 |
| F04 Veículos | Com ressalva | VI: `VeiculoIT` e `VeiculoSegurancaIT` passam. Matriz: 43 cobertos, 1 parcial (C19a). 400 de veículo traz chaves, não texto (ESP-03, conforme ADR-023) | #1 |
| F26 Protótipo | **Não verificada** | Sem ferramenta do Figma nesta sessão. RELATO do ESQUADRO: 13 pares Figma e app, 28 células tela por estado, só D2 e V3 sem divergência (DIV-1 a DIV-9). Aprovação da F26 e decisões N-02, N-07, PA-04, PA-05, PA-06 **sem registro** | nenhum meu |
| F35 Front mobile | Com ressalva | VI: lint 0 erros, tipos ok, 891 testes passam, 5 correções com vermelho e verde. 34 contra a API real passam em 3 invocações. Sem leitor de tela, teclado externo nem captura 360x740. Histórico de OS vazio (F-API-10 pendente, depende da F18) | #2 a #7, #10 |

## 4. Achados novos desta rodada

| ID | Sev. | Achado | Como reproduzir | Tamanho | Dono | Destino |
|---|---|---|---|---|---|---|
| **CRIVO-04** | Média (bloqueia o gate) | O job `segredo-vazado` do `ci-api-ok` varre o histórico com `--exit-code 1`. O commit `8d7a8c0` traz um JWT montado à mão em `docs/product/f45-sondagem-api.sh:22`. Falso positivo: assinatura literal `assinatura-invalida`, `exp` em 2001, nunca emitido pela API. Sem exceção, o PR falharia o gate | `gitleaks detect --source . --redact` na branch antes de `43414ce`: `leaks found: 1` | Pequeno (1 arquivo de configuração, 4 linhas, sem produto, sem dependência) | CRIVO | **Corrigido** em `43414ce` (`.gitleaks.toml`, regex do valor exato). Vermelho: `leaks found: 1`. Verde: `no leaks found`. Não conta no limite de 5 (não é código de produto), mas **o PO precisa conferir**: é alteração de configuração de segurança |
| CRIVO-05 | Baixa | O rascunho do PR dizia `apps/` sem diferença contra a `main` e 410 testes. Hoje há 3 arquivos diferentes (142 inserções) e 418 testes | `git diff --stat 00f3236 HEAD -- apps` | Pequeno, documentação | CRIVO | **Corrigido** em `F45-pr-rascunho-corpo.md` |
| CRIVO-01 a 03 | | Seguem como na rodada anterior (CPF "opcional" na tela e obrigatório na API; CPF válido na captura E1; documentos desatualizados). CRIVO-02 está **parcial**: o rascunho do PR já não traz o CPF, a captura E1 ainda traz (VG-10, F-APP-8, 2026-12-04) | | | | |

Achados dos outros agentes (N-xx, A-xx, PA-xx, LG-xx, ESP-xx, ARQ-xx, LAC-xx, DIV-1 a DIV-9, R4-01 a R4-04, VG-01 a VG-12) seguem na seção 10 do relatório da TORRE e nos documentos de origem, sem mudança de severidade ou destino. Os de maior peso:

- **VG-01 (Média, VIGIA):** usuário desativado segue lendo e gravando cliente com o token que já tinha. Card F-API-9, só começa depois do ADR-044 aceito.
- **R4-01 (Média, ESPRESSO):** a API aceita CPF com dígito verificador errado (`11144477700` voltou 201), enquanto o app valida. Depende de B4 e P9 (2026-12-02).
- **LG-02 (Alta, VIGIA):** política P1 a P4 ainda **proposta**; impede cadastrar o primeiro cliente real. Prazo 2026-12-04.

## 5. Erros e bordas da API (VI da rodada anterior; código de `apps/api` não mudou)

Resposta de erro sempre com `timestamp, status, erro, mensagem, path, erros[]` (ADR-011). Nas 38 respostas: sem stack trace, sem mensagem de banco e sem dado enviado de volta em 4xx.

| Caso | Obtido |
|---|---|
| `GET /clientes`, `/clientes/1`, `/veiculos/1`, `POST /clientes`, `PUT /clientes/1`, `POST /clientes/1/veiculos` sem token | 401 `Nao autenticado`, `erros: []` |
| Token vencido, token lixo, assinatura errada | 401 igual |
| `GET /clientes/999999`, `/veiculos/999999`; `PUT` e `POST .../veiculos` com corpo válido em id inexistente | 404 |
| `GET /clientes/abc`, `/0`, `/-1`, `/99999999999999999999` | 400 `Parametro invalido: id` |
| `POST /clientes` com `{}`; `PUT` com `{}` | 400, `cpf e obrigatorio; telefone e obrigatorio; nome e obrigatorio` |
| JSON malformado / `text/plain` | 400 / 415 |
| nome com 151 caracteres, CPF com 10 dígitos, e-mail sem arroba | 400 com o campo em `erros[]` |
| CPF repetido em `POST` e `PUT` | 409 `CPF ja cadastrado`, sem o valor |
| Veículo com `{}`, placa inválida, ano 1800 | 400 com chaves (`veiculo.form.ano.faixa`) em vez de texto (ESP-03) |
| `DELETE /clientes/{id}` | 405 |
| `POST /clientes` com `nome: 12345` (número JSON) | **201**, grava `"12345"` (ESP-01) |

## 6. Componentização e i18n (VI da rodada anterior; `apps/` não mudou)

Quatro `grep -rnE` em `apps/mobile/app` e `src`, sem `*.test.*` e sem `qa/`: texto entre tags, props de texto fixas, cor literal e chamada de API em JSX. **0 ocorrência em cada uma**; controle positivo do padrão de texto fixo: 7 em teste, 0 em produção. A quinta busca, espaçamento, está na seção 2 (#10). Limites: o grep não acha texto montado em variável nem chave fora do padrão `area.componente.texto` (A-05, vem da leitura do ESQUADRO).

## 7. Higiene do repositório (critério 15)

- `git status --short`: 2 linhas, `?? .f45-clone/` (531 MB) e `?? .qa-wt/` (518 MB, worktree registrado). Há também um diretório `x/` vazio na raiz, que o git não vê. **Não apaguei nem ignorei nada.**
- Opções para a pessoa, em ordem de reversibilidade:
  1. Ignorar sem apagar (local, reversível): acrescentar `.f45-clone/` e `.qa-wt/` a `.git/info/exclude`.
  2. Ignorar no repositório: acrescentar as duas linhas ao `.gitignore` versionado.
  3. Apagar: `git worktree remove .qa-wt` e `rm -rf .f45-clone`. Antes, confirmar que os `verify-*.log` e `jest-*.log` de `.f45-clone/` não são a única cópia de evidência.
- `03e7646` (`Co-Authored-By`, 52 mensagens na `main`): corrigir exige force-push na `main` publicada. **Não fiz.** Recomendação do PO: aceitar como ressalva escrita (D-PO-8).
- Segredo: gitleaks limpo depois de `43414ce` (seção 2, #11). Meu segredo JWT de teste, hash e senha ficaram só no scratchpad.
- `zz-capture-login.tsx` (ARQ-31): o ESQUADRO relatou que apagou; `git status --short` aqui não lista nada em `apps/`.

## 8. O que não foi verificado (nem por mim, nem por ninguém)

- **Leitor de tela (VoiceOver, TalkBack), teclado externo (anel de foco N-05) e anúncio de erro de formulário** nas 7 telas. Critério 7 **não atendido**. Prazo F-APP-4: 2026-12-09.
- Capturas 360x740 e comparação lado a lado nesse tamanho (as existentes são 402x874).
- Contraste das 5 telas não medidas e dos estados de erro, desabilitado e foco; o ícone da nuvem do erro e o spinner foram descartados pelo ESQUADRO.
- F26 aprovada no Figma; decisões do PO (N-02, N-07, PA-04, PA-05, PA-06, D-C).
- DET-11, DET-16, C19a, deadlock real do MySQL (LAC-07).
- `f35-real-api` em **uma** execução limpa.
- Texto dos cards F03a, F03c, F03d e F35 (H-5), logo critérios 4 e 12 (D-8) não fecham.
- Painel de tarefas: sem acesso. Nenhum card foi aberto, nenhum PR aberto, nada enviado ao remoto.

## 9. Cards de correção (tarefa 14)

Os 21 textos prontos estão em `F45-registro-do-po-e-cards-de-correcao.md`, seção 5. **Nenhum está aberto no painel**; só a pessoa abre. Faltavam textos para três itens, que escrevo aqui (número provisório, a pessoa confere no painel):

**F-API-12 (no texto original F-API-10, renumerado na rodada 15 do PO, D-PO-20): validar o dígito verificador do CPF na API (R4-01, B4).** Dono ESPRESSO, depende do parecer do VIGIA e de P9. Prazo 2026-12-02 para a decisão.
```gherkin
Cenário: CPF com dígito errado
  Dado um token válido
  Quando envio POST /api/v1/clientes com cpf "11144477700" e demais campos válidos
  Então a resposta é 400 com o campo cpf em erros[], sem o valor do CPF na mensagem
Cenário: CPF com dígito certo
  Quando envio um CPF de gerador com dígito válido
  Então a resposta é 201
Cenário: borda
  Quando o CPF vem com pontuação ou 11 dígitos repetidos
  Então a API normaliza a pontuação e recusa os repetidos
```
Fora: mudar fixtures (F-API-6). Atenção: muda contrato e conflita com a regra de fixture com CPF inválido (ADR-021).

**F-APP-15: passo entre campos do formulário e alinhamento do histórico vazio conforme o Figma (DIV-6, DIV-8).** Dono ORLA. Prazo 2026-12-04. DIV-6 provavelmente se sobrepõe a PA-03 (F-APP-3), e DIV-7 a N-04 (F-APP-1): a ORLA confere linha a linha antes de abrir.
```gherkin
Cenário: passo entre campos
  Dado o formulário de cliente
  Quando meço a distância entre dois campos
  Então ela é a do frame F26 (80 pt), vinda dos tokens de espaçamento
```

**Cards de VG-10, VG-11, VG-12:** já cobertos por F-APP-8 (VG-10, recapturar E1), F-API-6 (VG-11, DDD 20 nos testes) e F-CI-1 (VG-12, varredura de CPF no repo inteiro). VG-12 já está corrigido no teste da F26 (`2821b70`).

Itens sem dono definido: R4-02 (`sort` inválido devolve 200) entra no F-API-1 se o PO decidir por 400; R4-03 vira texto de OpenAPI no F-API-1; R4-04 é ressalva aceita.

## 10. Decisões humanas pendentes, com dono e prazo proposto

| Decisão | Dono | Prazo |
|---|---|---|
| Ciência do registro da F35 (Concluída, PR #36) e da ressalva do histórico de OS; sem isso a revisão não fecha | PO | 2026-11-26 |
| Destino de `.f45-clone/` e `.qa-wt/` | pessoa | 2026-11-27 |
| Aprovação da F26 no Figma; N-02, N-07, PA-04, PA-05, PA-06 | PO | 2026-11-28 |
| Aceites escritos de D-E/P8, ADR-020, P16; D-B a D-G | pessoa | 2026-11-30 |
| `03e7646` | pessoa | 2026-11-30 |
| Conferir a exceção do gitleaks (`43414ce`, CRIVO-04) | pessoa ou ANCORA | antes do PR |
| P9 (CPF opcional ou obrigatório) e B4 | PO, VIGIA | 2026-12-02 |
| Texto dos cards F03a, F03c, F03d e F35 em `docs/product` | pessoa | 2026-11-27 |
| Política P1 a P4 (bloqueia o primeiro cliente real) | pessoa | 2026-12-04 |
| Abrir os cards no painel (25 IDs distintos, lista no registro do PO, seção 7.2; antes dizia 23) | pessoa | 2026-11-30 |
| VoiceOver ou TalkBack, teclado externo e capturas 360x740 em aparelho | pessoa com aparelho | 2026-12-09 |

## 11. Rodada 9 (CRIVO, 2026-11-26): reexecução independente em clone novo do HEAD `cef87fc`

Convenção igual à do início do documento. Tudo abaixo é **VI** desta rodada. Clone novo da branch `docs/f45-revisao-sprint-02-rodada-2` em área temporária fora do repositório, `git status` vazio, sem `node_modules` nem `target`. JDK Temurin 21.0.10, Node v24.13.1, Docker ativo.

| # | Comando | Saída real |
|---|---|---|
| 1 | `apps/api/mvnw -B -f <clone>/apps/api/pom.xml clean verify` | surefire `Tests run: 250, Failures: 0, Errors: 0, Skipped: 0`; failsafe `Tests run: 168, Failures: 0, Errors: 0, Skipped: 0`; **418 testes**; `BUILD SUCCESS`; `Total time: 58.490 s`; saída do processo 0 |
| 2 | `npm --prefix <clone>/apps/mobile ci` | terminou sem erro (o `npm audit` avisa de vulnerabilidades em dependências; **não analisei**) |
| 3 | `npm --prefix <clone>/apps/mobile run lint` | `✖ 15 problems (0 errors, 15 warnings)`; 13 corrigíveis com `--fix` |
| 4 | `... run typecheck` | `tsc --noEmit`, sem saída de erro |
| 5 | `... run format:check` | `All matched files use Prettier code style!` |
| 6 | `... test -- --silent` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; `Time: 8.049 s` |
| 7 | `gitleaks detect --source . --redact --no-banner` | `527 commits scanned`, `no leaks found` |
| 8 | `git diff --name-only 00f3236 HEAD -- apps` | 3 arquivos: `ClienteDetalheIT.java`, `VeiculoIT.java`, `jest.config.js` (142 inserções, 1 remoção). **Nenhum código de produção** difere da `main` |

Os números batem com os da rodada 8 (418 e 891/34) e com os do ESPRESSO e da ORLA nesta rodada. Nenhum teste que passava passou a falhar (critério 19, ver ressalva abaixo).

Higiene (critério 15), conferida por mim:
- `git log --oneline main..HEAD -- .f45-clone .qa-wt`: **0 commits**. `git ls-files .f45-clone .qa-wt`: **0 arquivos**. Os dois diretórios **nunca entraram em commit**; seguem como `??` no `git status`, e a árvore só fica limpa depois que a pessoa decidir o destino (seção 7).
- Commits da branch contra a `main`: **43** (a seção 2 dizia 35, estava desatualizada). Fora do padrão Conventional Commits: **0**. Com `Co-Authored-By`: **0**. O `03e7646` (já na `main`) continua com `Co-Authored-By: Claude Opus 5.5`: decisão da pessoa (D-PO-8).
- Binários no diff: **47 PNGs** de evidência, o maior com 210 191 bytes. Nenhum jar, `.env`, `.log`, `node_modules` ou `target` versionado.

Ressalvas desta rodada:
- O critério 19 compara com os relatórios anteriores. Esta branch não mudou código de produção desde a rodada 8, então "nenhum teste passou a falhar" vale por igualdade de contagem (418 e 891/34), não por diff de nomes de teste.
- Não repeti o `f35-real-api`, a bateria HTTP nem o vermelho e verde das 5 correções: `apps/` e `apps/api/src/main` não mudaram desde que eu os executei na rodada 8.
- Não executei leitor de tela, teclado externo, captura 360x740, nem abri nenhum card no painel. Continuam como na seção 8.
- O campo "Ciência da pessoa" (`F45-registro-do-po-e-cards-de-correcao.md`, linha 34) segue **em branco**. A revisão **não fecha** sem ele.

Estado dos 19 critérios nesta rodada: ver o relatório da entrega. Resumo: atendidos 2, 5 (VI da rodada anterior), 10, 16, 17, 18, 19; parciais 1, 3, 4, 6, 8, 9, 11, 12, 13, 14, 15 (`git status` ainda não está limpo); não atendido 7.

## 12. Errata da rodada 10 (BUSSOLA, 2026-11-26)

- A contagem correta de cards é **28 IDs, 26 para abrir** (`F45-catalogo-de-cards-de-correcao.md`). As contagens de 21 (seção 9), 23 e 25 deixam de valer.
- Na seção 4, "F-API-9 só começa depois do ADR-044 aceito": a dependência correta é o **ADR-004** (JWT). O ADR-044 trata de schema de peças.
- "ARQ-31" não existe no documento de conformidade do CARTOGRAFO (termina em ARQ-24). O "ARQ-24" do VIGIA é outro achado (VG-ARQ24, card F-APP-14).

## 13. Rodada 11 (CRIVO, 2026-11-26): reexecução em JDK 21 via Docker, na branch e na `origin/main` atual

Convenção igual à do início. Tudo abaixo é **VI** desta rodada, salvo onde diz o contrário.

**Ambiente e limite.** O JDK padrão do host é o 27 (o enforcer do `pom.xml` recusa). Apontar `JAVA_HOME` para o Temurin 21 do host foi bloqueado pela permissão do ambiente (a mesma que travou o ESPRESSO) e **não contornei**. Usei a imagem local `maven:3.9-eclipse-temurin-21` (JDK 21 dentro do contêiner), com o socket do Docker para o Testcontainers subir o `mysql:8.4` de verdade. Não é `mvnw` nem clone com `git clone`: é `git archive` de `apps/api` em pasta temporária (sem `target`, sem `node_modules`), uma vez de `HEAD` (`da1a928`) e outra de `origin/main` (`dada75a`).

| # | Comando | Saída real |
|---|---|---|
| 1 | `docker run --rm -v <export-HEAD>/apps/api:/work -v crivo-m2:/root/.m2 -v /var/run/docker.sock:/var/run/docker.sock -e TESTCONTAINERS_HOST_OVERRIDE=host.docker.internal -e TESTCONTAINERS_RYUK_DISABLED=true -w /work maven:3.9-eclipse-temurin-21 mvn -B -ntp clean verify` | enforcer `RequireJavaVersion passed`; surefire `Tests run: 250, Failures: 0, Errors: 0, Skipped: 0`; failsafe `Tests run: 168, Failures: 0, Errors: 0, Skipped: 0`; **418 testes**; `BUILD SUCCESS`. Igual às rodadas 8 e 9 |
| 2 | o mesmo comando sobre o export de `origin/main` | surefire `269`, failsafe `202`, **471 testes, 0 falha, 0 erro, 0 ignorado**; `BUILD SUCCESS` |
| 3 | `npm --prefix apps/mobile run lint` | `✖ 15 problems (0 errors, 15 warnings)`; 13 `array-type` e 2 `react-hooks/exhaustive-deps` |
| 4 | `npm --prefix apps/mobile run typecheck` | `tsc --noEmit`, sem saída de erro |
| 5 | `npm --prefix apps/mobile run format:check` | `All matched files use Prettier code style!` |
| 6 | `npm --prefix apps/mobile test` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; `Time: 3.831 s`. A saída traz 17 avisos `not wrapped in act(...)` (já citados na matriz; não falham o teste) |
| 7 | `python3 -I varredura-cpf.py .` (script no scratchpad; dígito verificador sobre `git ls-files`; imprime só contagem e caminho) | **43 CPFs de dígito válido em 18 arquivos**, mesmos 18 caminhos da rodada 9. Contagem independente da VIGIA e da minha de antes |
| 8 | busca de CPF formatado e e-mail na saída do `mvn verify` e nos relatórios do failsafe (`target/failsafe-reports`) | 0 ocorrência nos dois. Limite: só vale para o que os testes imprimem; não é inspeção de log de produção |

**O que a `origin/main` tem de novo (achado de contexto, não de defeito).** A branch está **55 commits atrás** da `main` (`git rev-list --count HEAD..origin/main`; base comum `e14ad13`). Em `apps/` a diferença é só do Catálogo (Peça e Serviço, migrations V9 e V10, `Paginacao`) e de duas linhas de teste que passaram a esperar as versões 9 e 10. Em Clientes, `ClienteService.listar` passou a delegar a `Paginacao.paginar` e perdeu os métodos privados `offsetExcedeInteiro` e `paginaVaziaComTotal` (refatoração; `ClienteListagemIT` com 24 testes e `PaginacaoTest` passam). **Não vi regressão em Clientes ou Veículos.** Revisão de Catálogo está fora do escopo da F45 e não foi feita. Consequência para o PR: o rascunho cita a base `00f3236`; antes de abrir, a pessoa decide entre atualizar a branch com a `main` ou manter a base antiga, e eu preciso repetir o `verify` nesse ponto.

**Não executei nesta rodada** (continuam como na seção 8): `f35-real-api` contra a API real, bateria HTTP de erros, vermelho e verde das 5 correções, gitleaks, VoiceOver, TalkBack, teclado externo, capturas 360x740, abertura de cards no painel. O código de produto de `apps/` na branch não mudou desde as rodadas 8 e 9, então os resultados dessas rodadas seguem valendo para este código, e **só** para ele.

**Tarefas 6, 7 e 14.** 6 (LGPD): reconferi o que é verificável sem decisão humana (item 7 e 8); a base legal e a retenção seguem **propostas** (P1 a P4, 2026-12-04; P9, 2026-12-02), então a tarefa continua aberta. 7 (acessibilidade com leitor de tela): impossível sem aparelho (F-APP-4, 2026-12-09). 14 (cards): sem acesso ao painel; 26 cards para abrir, lista em `F45-catalogo-de-cards-de-correcao.md` (2026-11-30).

**Estado dos 19 critérios (resumo; o detalhe está no relatório da entrega).** Atendidos: 2, 5, 10, 16, 17, 18, 19. Parciais: 1, 3, 4, 6, 8, 9, 11, 12, 13, 14, 15. Não atendido: 7. Nenhuma feature é Aprovada.

## 14. Rodada 13 (CRIVO, 2026-11-30): clones novos da branch e da `origin/main` atual, sem Docker de apoio

Convenção igual à do início. **VI** = vi rodar nesta rodada. Os clones foram feitos com `git clone --no-hardlinks` do repositório local, fora da pasta versionada (scratchpad da sessão), sem `target` nem `node_modules`. Aqui o `mvnw` rodou direto no host e o enforcer do `pom.xml` (que exige JDK 21) aceitou; **não registrei a saída de `java -version`**, então a versão exata do JDK usado é inferida do enforcer, não vista.

| # | Alvo | Comando | Saída real |
|---|---|---|---|
| 1 | branch `7876b3a` | `apps/api/mvnw -B -f <clone>/apps/api/pom.xml clean verify` | surefire `Tests run: 250, Failures: 0, Errors: 0, Skipped: 0`; failsafe `Tests run: 168, Failures: 0, Errors: 0, Skipped: 0`; **418 testes**; `BUILD SUCCESS`; `59.953 s` |
| 2 | `origin/main` `4eb0e13` | idem | surefire `285`, failsafe `223`, **508 testes, 0 falha, 0 erro, 0 ignorado**; `BUILD SUCCESS`; `01:34 min` |
| 3 | branch | `npm --prefix <clone>/apps/mobile ci` | `npm ci` concluído, com aviso de `npm audit` (não analisei as vulnerabilidades) |
| 4 | branch | `... run lint` | `✖ 15 problems (0 errors, 15 warnings)`; 13 corrigíveis com `--fix` |
| 5 | branch | `... run typecheck` | `tsc --noEmit`, sem linha de erro |
| 6 | branch | `... run format:check` | `All matched files use Prettier code style!` |
| 7 | branch | `... test -- --silent` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; `16.563 s` |
| 8 | `origin/main` | `npm ci`, `lint`, `typecheck`, `test -- --silent` | `added 1084 packages`; lint `15 problems (0 errors, 15 warnings)`; tipos sem erro; `98 passed, 1 skipped`; `891 passed, 34 skipped, 925 total`; `13.847 s` |
| 9 | branch | `gitleaks detect --source <clone> --redact` | `608 commits scanned`, `no leaks found` |
| 10 | branch | `git log --format=%s 4eb0e13..HEAD` contra o padrão Conventional Commits; `git log --format=%B` filtrado por `co-authored` | 33 commits, **0 fora do padrão, 0 com trailer de coautor** |
| 11 | branch | `git diff --name-only 4eb0e13...HEAD -- apps` | **vazio**: a branch não acrescenta nada em `apps/` além do que a `main` já tem. A diferença de 418 para 508 testes vem da `main`, que está **81 commits à frente** (`git rev-list --count HEAD..4eb0e13`) |

**Leitura.** Os números do app são idênticos na branch e na `main` (891 passam, 34 ignorados). No backend, a `main` tem 90 testes a mais; pelos arquivos de teste que diferem (`git diff --name-only`), vêm de Catálogo e Ordem de Serviço (`PecaListagemIT`, `ServicoListagemIT`, `OrdemServicoListagemIT`, `*NomeMigrationIT`, `PaginacaoTest`, `TermoBuscaTest`, `EstoqueMinimoTest` e outros). `ClienteCriarIT` e `VeiculoIT` também diferem e eu não li o diff. Nenhum teste falha. Não vi regressão em Clientes ou Veículos. **Fato novo para o PR:** a branch **não contém a `main` atual** (`git merge-base --is-ancestor 4eb0e13 HEAD` falha). O rascunho do PR cita outra base. Antes de abrir o PR, a pessoa decide entre atualizar a branch com a `main` ou abrir contra a base antiga, e eu preciso repetir o `verify` no ponto escolhido.

**Higiene (critério 15), estado real de `git status` na pasta da operação:** 9 diretórios não rastreados, nenhum meu.
- `.cartografo-wt`, `.cartografo-f11i-wt`, `.cartografo-f14-wt`, `.espresso-wt`, `.espresso-f11m-wt`, `.espresso-f14-wt`, `.espresso-f17-wt` e `.qa-wt` são **worktrees registrados** (`git worktree list`). Sete estão em branches de outras features (F05a, F11, F14, F17) cujo trabalho pode não estar em outro lugar. `.qa-wt` está em `00f3236` (HEAD solto). `.f45-clone/` é cópia de 531 MB.
- **Não apaguei nem ocultei nenhum.** Apagar worktree de outra feature pode perder commit ou arquivo sem versão; é decisão da pessoa. Há ainda 3 worktrees em `/private/tmp` (`f17-wt`, `wt`, `po-wt`), fora da pasta.
- Comandos para a pessoa, depois de conferir que cada branch tem push ou não precisa dele: `git worktree remove <pasta>` (nunca `rm -rf` em worktree registrado) e, para só limpar o `git status` sem apagar, uma linha por pasta em `.git/info/exclude`.

**Reclassificação do critério 1 (nenhuma Aprovada).**

| Feature | Status | Evidência nesta rodada |
|---|---|---|
| F03a | Com ressalva | linha 1 e 2: testes de Clientes passam; ADR-017 `proposto`; texto do card ausente (LAC-06) |
| F03b / F08 | Com ressalva | idem; DET-11 e DET-16 sem teste; D-B, D-E, D-F, D-G abertas |
| F03c / F09 | Com ressalva | idem; CPF repetido responde 409 (ADR-020 `proposto`); P9 aberta |
| F03d / F10 | Com ressalva | idem; deadlock real não provado (LAC-07) |
| F04 | Com ressalva | `VeiculoIT` e `VeiculoSegurancaIT` passam nos dois alvos |
| F26 | **Não verificada** | nenhuma ferramenta do Figma nesta sessão; aprovação e decisões N-02, N-07, PA-04 a PA-06 **sem registro**, prazo de 2026-11-28 vencido |
| F35 | Com ressalva | linhas 4 a 8; sem leitor de tela, teclado externo nem captura 360x740; histórico de OS vazio até a F-API-10; "Ciência da pessoa" em branco |

**Prazos vencidos hoje, 2026-11-30, sem registro:** D-PO-9 (2026-11-27), H-3 (2026-11-28); vencem hoje D-PO-8, H-4, D-C a D-G e a abertura dos 26 cards. Não decidi nenhum deles.

**Não executei nesta rodada:** `f35-real-api` contra API real, bateria HTTP de erros, vermelho e verde das 5 correções (valem os da rodada 8, `apps/` não mudou), VoiceOver, TalkBack, teclado externo, capturas 360x740, abertura de cards no painel, leitura do Figma. **Nenhuma correção de produto foi feita nesta rodada.**

## 15. Rodada 14 (CRIVO, 2026-11-30): clone novo do HEAD `0bd19ab`, com o vermelho e o verde das 5 correções reproduzidos

Convenção igual à do início. **VI** = vi rodar nesta rodada. Clone com `git clone --no-hardlinks` no scratchpad da sessão (fora da pasta versionada), `git status` vazio, sem `target` nem `node_modules`. Dessa vez registrei o JDK: `java -version` deu `openjdk version "21.0.10" ... Temurin-21.0.10+7-LTS`; o enforcer do `pom.xml` imprimiu `RequireJavaVersion passed`. Docker 29.7.2 ativo (Testcontainers com MySQL real). Não fiz `git fetch`; a `origin/main` local é `4eb0e13`, 81 commits à frente da branch.

| # | Comando | Saída real |
|---|---|---|
| 1 | `apps/api/mvnw -B -ntp -f <clone>/apps/api/pom.xml clean verify` | surefire `Tests run: 250, Failures: 0, Errors: 0, Skipped: 0`; failsafe `Tests run: 168, Failures: 0, Errors: 0, Skipped: 0`; **418 testes**; `BUILD SUCCESS`; `Total time: 53.256 s` |
| 2 | `npm --prefix <clone>/apps/mobile ci --no-audit --no-fund` | `added 1084 packages in 3s` |
| 3 | `... run lint` | `✖ 15 problems (0 errors, 15 warnings)`; 13 corrigíveis com `--fix` |
| 4 | `... run typecheck` | `tsc --noEmit`, sem linha de erro |
| 5 | `... run format:check` | `All matched files use Prettier code style!` |
| 6 | `... test -- --silent` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total`; `Tests: 34 skipped, 891 passed, 925 total`; `Time: 7.845 s` |
| 7 | `gitleaks git <clone> --config <clone>/.gitleaks.toml --redact --no-banner` | `619 commits scanned`, `no leaks found` |
| 8 | `python3 -I cpfscan.py <clone>` (dígito verificador sobre `git ls-files`; imprime só contagem e caminho; **controle positivo**: o verificador aceita [CPF de teste de dígito válido, valor omitido] e recusa `52998224726` e `11111111111` antes da varredura) | **`docs/`: 0 em 0 arquivos.** `apps/`: 38 em 14 arquivos (testes e 1 comentário de produto em `cpf-format.ts`). Bate com a VIGIA. Eram 43 em 18 arquivos na rodada 13 |
| 9 | `git log --format=%s 4eb0e13..HEAD` filtrado pelo padrão Conventional Commits; `git log --format=%B` filtrado por `co-authored`; `git diff --name-only 4eb0e13...HEAD -- apps` | 44 commits, **0 fora do padrão, 0 com coautor, 0 arquivos de `apps/` alterados** |

### Vermelho e verde das 5 correções pequenas (critério 16)

Método: em cada commit de correção (checkout detached no clone), o arquivo de produto volta ao estado do pai do commit (`git checkout <fix>^ -- <arquivo>`), o teste fica como no commit, e rodo `npm --prefix apps/mobile test -- <teste> --silent`. Depois restauro o arquivo (`git checkout <fix> -- <arquivo>`) e rodo de novo. O vermelho usa **o código antigo exato**, e não uma edição à mão. Isso corrige a limitação da rodada 8, em que o vermelho da N-06 usava `left: 8` e `right: 8`. Uso o commit da correção e não o HEAD porque `inline-notice` foi movido para uma pasta depois (no HEAD o caminho antigo não existe). Script em `redgreen.sh` no scratchpad, fora do repositório. Árvore do clone limpa ao fim de cada uma (0 linhas).

| Achado | Commit | Vermelho (produção sem a correção) | Verde (com a correção) |
|---|---|---|---|
| N-05 | `919d39a` | `1 failed, 5 passed, 6 total`: `should draw the white focus ring only while focused (F45 N-05, WCAG 2.4.7)` | `6 passed` |
| N-06 | `eed2d2b` | `1 failed, 6 passed, 7 total`: `should give the dismiss button a 48 x 48 touch area around its icon (F45 N-06)` | `7 passed` |
| LG-04 | `d5a04b2` | `1 failed, 9 passed, 10 total`: `should turn off keyboard suggestions so searched names are not remembered (F45 LG-04)` | `10 passed` |
| N-09 | `26acea2` | `1 failed, 16 passed, 17 total`: `should set the owner name weight by font family token, not by fontWeight (F45 N-09)` | `17 passed` |
| LG-03 | `301cdf4` | `5 failed, 16 passed, 21 total` (nome, CPF, telefone, e-mail e endereço) | `21 passed` |

As 5 provas estão reproduzidas por mim, e os números batem com os do ESPRESSO (rodada 5) e com os da minha rodada 8. Limite: o teste de cada correção roda no layout do commit dela; no HEAD os arquivos foram reorganizados e a suíte completa (linha 6) cobre os mesmos testes.

### Reclassificação do critério 1 (nenhuma Aprovada)

| Feature | Status | Evidência desta rodada |
|---|---|---|
| F03a | Com ressalva | linha 1; ADR-017 `proposto`; texto do card ausente no repo (LAC-06) |
| F03b / F08 | Com ressalva | linha 1; DET-11 e DET-16 sem teste; D-B, D-E, D-F, D-G abertas |
| F03c / F09 | Com ressalva | linha 1; CPF repetido responde 409 (ADR-020 `proposto`); P9 aberta |
| F03d / F10 | Com ressalva | linha 1; deadlock real do MySQL não provado (LAC-07) |
| F04 | Com ressalva | linha 1 (`VeiculoIT`, `VeiculoSegurancaIT` passam) |
| F26 | **Não verificada** | nenhuma ferramenta do Figma nesta sessão; o ESQUADRO (rodada 13) viu a seção ainda como "aguardando aprovação" e não conseguiu ler comentários; aprovação e decisões N-02, N-07, PA-04 a PA-06 sem registro |
| F35 | Com ressalva | linhas 2 a 6 e as 5 provas acima; sem leitor de tela, teclado externo nem captura 360x740; histórico de OS vazio até a F-API-10; "Ciência da pessoa" (`F45-registro-do-po-e-cards-de-correcao.md:34`) **em branco** |

### Higiene (critério 15)

`git status --short` na pasta da operação segue com 9 diretórios `??` (`.cartografo-wt`, `.cartografo-f11i-wt`, `.cartografo-f14-wt`, `.espresso-wt`, `.espresso-f11m-wt`, `.espresso-f14-wt`, `.espresso-f17-wt`, `.f45-clone`, `.qa-wt`). `git worktree list` lista 12 entradas (inclui 3 em `/private/tmp`). **Não apaguei nem ocultei nenhum**: 7 são worktrees de outras features e apagar pode perder trabalho sem push. A árvore só fica limpa por decisão da pessoa. Após esta rodada, só o arquivo deste relatório mudou.

### Não verificado nesta rodada

- `f35-real-api` contra a API real, em 1 invocação (F-APP-5, 2026-12-04); a limitação das 3 invocações vale como registrada na seção 2.
- Bateria HTTP de erros e bordas (valem as rodadas 8 e VIGIA 4; `apps/api/src/main` não mudou).
- VoiceOver, TalkBack, teclado externo, anel de foco N-05 em aparelho, capturas 360x740, contraste no app renderizado (F-APP-4, 2026-12-09; sem aparelho).
- Aprovação da F26 no Figma; ciência da F35; os 4 cards de F03a, F03c, F03d e F35 em `docs/product` (H-5), logo critérios 4 e 12 (D-8) sem fechar.
- Os 26 cards de correção não foram abertos (sem acesso ao painel).
- Vulnerabilidades do `npm ci` (16, segundo a ORLA) não analisadas.
- `git fetch`: a `main` remota pode ter commits mais novos que `4eb0e13`.
- O `verify` na `main` (508 testes) é da ESPRESSO e da minha rodada 13; não repeti nesta rodada.
