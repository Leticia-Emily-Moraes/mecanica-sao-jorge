# F45: conformidade do código de Clientes e Veículos com os ADRs (CARTOGRAFO, rodada 2)

Data: 2026-11-25. Código medido: `origin/main` = `00f3236`. A branch `docs/f45-revisao-sprint-02-rodada-2`
não altera `apps/` (`git diff --stat 00f3236 HEAD -- apps` vazio). Escopo: `apps/api` de Clientes e Veículos
contra ADR-001, 002, 006, 007, 011 e os ADRs de feature 017 a 028. **Nenhum ADR novo aberto**: nenhuma decisão
mudou. Leitura estática e buscas com comando; não subi a API nesta etapa (a execução por HTTP é do ESPRESSO,
`docs/product/F45-evidencia-api-espresso.md`).

## 1. Ordem de merge (pedido da revisão humana)

Não há ordem a decidir: a pilha já está na `main`. Conferido nesta etapa com
`gh pr list --state merged --json number,headRefName,baseRefName,mergedAt`:

| PR | Ramo | Base | Merge (UTC) |
|---|---|---|---|
| #25 | `feat/f03c-clientes-criar` | `main` | 2026-11-25 01:28:21 |
| #27 | `feat/f04-veiculos` | `main` | 2026-11-25 01:28:39 |
| #30 | `feat/f03d-clientes-editar` | `main` | 2026-11-25 01:28:57 |
| #37 | `docs/f45-prd-revisao-sprint-02` | `feat/f35-front-clientes-veiculos` | 2026-11-21 02:13:22 |
| #36 | `feat/f35-front-clientes-veiculos` | `docs/f35-cartografo-adrs` | 2026-11-21 02:15:05 |
| #34 | `docs/f35-cartografo-adrs` | `main` | 2026-11-25 02:06:51 |

Ordem real: F03c, F04, F03d e depois F35. A F35 tem PR (#36), mas **não contra a `main`**: o código do app
chegou à `main` dentro da #34, um PR de documentação (ARQ-15). A evidência de Maven e HTTP do ESPRESSO foi tirada
de `00f3236`, depois dos quatro merges, e vale para a pilha inteira.

## 2. Checagens executadas nesta etapa

| # | Regra (ADR) | Busca | Resultado |
|---|---|---|---|
| K1 | Controller não importa `entity` nem `repository` (ADR-001, ADR-007) | imports de `.api.entity.` e `.api.repository.` em `controller/` | 0 ocorrências |
| K2 | DTO não carrega entidade (ADR-007) | imports de `.api.entity.` em `dto/` | 2: `UsuarioResumo.java:3` (enum `Perfil`) e `VeiculoRequest.java:3` (`PlacaVeiculo`, regra de formato). Nenhuma é entidade |
| K3 | Endpoint devolve `ResponseEntity` de DTO | métodos públicos em `controller/` | Todos devolvem `ResponseEntity` de DTO (`ClienteController.java:73,159,193,261`; `VeiculoController.java:105,139,168,205`) |
| K4 | Enum como STRING (ADR-006) | `ORDINAL` em `apps/api`; `@Enumerated` em `entity/` | `ORDINAL`: 0. 5 campos de enum, 5 com `EnumType.STRING` (`Financeiro:34`, `MovimentacaoEstoque:42`, `OrdemServico:49`, `Pagamento:42`, `Usuario:41`). `Cliente` e `Veiculo` não têm enum |
| K5 | springdoc, sem Springfox (ADR-002) | `springfox` sem caixa e `springdoc` em `apps/api` | Springfox: só a menção em `apps/api/README.md:59`. springdoc 2.8.5 (`pom.xml:24`, `:90-92`) |
| K6 | Toda resposta documentada (ADR-002, ADR-011) | `responseCode = "500"` nos controllers | Clientes: 4 de 4 operações. Veículos: **0 de 4** (ARQ-03) |
| K7 | Exemplo de erro no formato real (ADR-011, ADR-023 regra 1) | exemplos que terminam em `"path"` sem `erros` | 3: `ClienteController.java:124,137,150` (ARQ-08) |

## 3. Conforme (sem ação)

| Regra | Onde | Observação |
|---|---|---|
| Regra só no service | `ClienteService.java:104-147, 157-170`; `VeiculoService.java:57-117, 187-196` | Unicidade traduzida no ponto único de gravação (ADR-020, 022, 026); dono vindo do caminho (`VeiculoService.java:60`, ADR-024). Os controllers só delegam e montam o `Location` (`ClienteController.java:163`, `VeiculoController.java:112`) |
| Normalização fora do service | `ClienteMapper.java:29-85`, `VeiculoRequest.java:53-58` | Decidida no ADR-021 (no mapper, depois da validação) e nos ADR-022 e ADR-024 (no DTO, antes da validação). Não é regra de negócio espalhada |
| Exceções ao conteúdo de pacote do ADR-001 | `entity/PlacaVeiculo.java`, `security/MascaraDadoPessoal.java`, `exception` importa `dto` | Já decididas: ADR-022 regra 1 e divergências 8 e 11 do `overview.md` |
| Entidade nunca sai | `ClienteMapper.java`, `VeiculoMapper.java:30` | CPF e endereço só no detalhe (ADR-018); `historicoOs` sempre `List.of()` (ADR-025) |
| Mass assignment | `ClienteMapper.java:29-31, 44-46`; `VeiculoMapper.java:33-43` | `unmappedTargetPolicy = ERROR`; `id`, `createdAt`, `cliente` e `quilometragem` ignorados |
| 500 sem vazamento | `GlobalExceptionHandler.java:234-239` | Log só com a classe e o caminho, sem `getMessage()` nem pilha |
| Consulta parametrizada | `ClienteRepository.java:25-27` | JPQL com `:texto` e `:telefone`, `escape '!'` (ADR-017) |
| Log sem dado pessoal | `VeiculoService.java:63-68, 94-95`; `ClienteService` | Só ids, `usuarioId` e a placa mascarada |

## 4. Divergências

O limite de 5 correções pequenas da F45 já foi usado pela ORLA (`docs/design/F45-correcoes-pequenas-app-sprint-02.md`),
então **nenhum item abaixo é corrigido nesta feature** (US-REV-02-17 e 18).

| ID | Sev. | Regra | Onde | Divergência | Tamanho | Dono | Destino |
|---|---|---|---|---|---|---|---|
| ARQ-02 | Baixa | ADR-019; política (anonimização) | `docs/architecture/arquitetura-backend.md:114` e `:183` | Exemplo de 404 com o id na mensagem e rota `DELETE /clientes/{id}`, que não existe (a API responde 405) | pequeno (doc), excedente | CARTOGRAFO, PERGAMINHO | F-DOC-1 |
| ARQ-03 | Baixa | ADR-002, ADR-011 | `VeiculoController.java`, operações em `:105`, `:139`, `:168`, `:205` | Nenhuma das 4 operações declara 500; as 4 de Clientes declaram | pequeno, excedente | ESPRESSO | F-API-1 |
| ARQ-04 | Baixa | ADR-002, ADR-023 | `VeiculoController.java:185-188` | 400 do PUT sem exemplo de `erros[]`; o POST tem (`:66-77`) | pequeno, excedente | ESPRESSO | F-API-1 |
| ARQ-07 | Baixa | ADR-021 | `ClienteRequest.java:10` e `:16` | Javadoc e `@Schema` dizem "cadastrar", mas o mesmo DTO serve o PUT | pequeno, excedente | ESPRESSO | F-API-1 |
| ARQ-08 | Baixa | ADR-011, ADR-023 regra 1 | `ClienteController.java:121-124, 134-137, 147-150` | Exemplos de 400, 401 e 409 do POST sem `erros`. A resposta real sempre traz `erros` (`ErrorResponse.java`), e o exemplo do PUT já traz (`:249-252`) | pequeno, excedente | ESPRESSO | F-API-1 |
| ARQ-09 | Baixa | ADR-023 regras 1 e 2 | `GlobalExceptionHandler.java:91-92, 166-171` | `erros[]` sai ordenado (`:100-107`), mas `mensagem` junta os erros na ordem do Bean Validation, que não é garantida | pequeno, excedente | ESPRESSO | F-API-2 (teste da ordem de `erros[]`) e F-API-7 |
| ARQ-10 | Baixa | ADR-002 | `ADR-002`, linha 44, contra `OpenApiConfig.java:14` | O ADR cita o esquema `bearer-jwt`; o código usa `bearerAuth`. O ADR é aceito e imutável e a decisão não muda, então a divergência fica registrada no `overview.md` (divergência 13) | doc | CARTOGRAFO | registrado nesta etapa |
| ARQ-11 | Baixa | ADR-019, 020, 027 | `ClienteService.java:28`; `GlobalExceptionHandler.java:36-39` | Javadoc desatualizado: o service cita só F03a e F03b; o handler não lista o 404 de domínio nem o 409 | pequeno, excedente | ESPRESSO | F-API-1 |
| ARQ-12 | Baixa | CLAUDE.md (sem duplicação) | `ClienteService.java:173-181`; `VeiculoService.java:198-206` | Mesma leitura do nome da restrição em dois services | não pequeno; extrair na 3ª ocorrência | ESPRESSO | ressalva aceita; revisitar quando Serviços ou Peças ganharem índice único (Sprint 03) |
| ARQ-13 | Baixa | nomenclatura | `ClienteService.java:120` (`atualizar`) contra `VeiculoService.java:88` (`editar`) | Nome do método diverge entre os recursos. Não muda contrato | pequeno, excedente | ESPRESSO | ressalva aceita; alinhar no próximo toque nos arquivos |
| ARQ-14 | Média | regra de ADR ("nada começa com `Proposto`") | `overview.md`, tabela Decisões | ADR-015 a 031 estão `Proposto`, e o código na `main` depende de 016 a 031 | decisão | pessoa, com CARTOGRAFO | aceite ou rejeição registrados até 2026-11-30 (junto com o D-G) |
| ARQ-15 | Média | Git e PR da casa | PR #34 | O código da F35 entrou na `main` por um PR de documentação; a #36 foi revisada contra `docs/f35-cartografo-adrs` | decisão | pessoa (PO) | ressalva explícita do PO até 2026-11-28 |
| ARQ-16 | Baixa | US-REV-02-15 | `.qa-wt/` | Worktree em `00f3236` deixa `?? .qa-wt/` no `git status`. Não cabe a este papel apagá-lo | higiene | quem criou o clone limpo | `git worktree remove .qa-wt` antes do PR |

## 5. Respostas e decisões desta etapa

1. **Ordem dos erros por campo (C7 e C26, pergunta da BUSSOLA): é contrato.** O ADR-023, regra 1, fixa `erros[]`
   ordenado por `campo` e depois por `chave`. O teste fica com o ESPRESSO (F-API-2) e afirma a ordem de `erros[]`
   (`ano`, `marca`, `placa`), não a de `mensagem`, que é texto para quem lê e não para o app.
   O app lê `erros[]` (`apps/mobile/src/services/api-request.ts:51-55`).
2. **ESP-03 (formato diferente entre Clientes e Veículos).** Não é divergência: é a consequência "Ruim" declarada no
   ADR-023 (regra 7, cliente sem `chave`). Unificar o formato exige um ADR novo e uma mudança combinada com o app.
3. **A-06 e F-API-5 (409 de cliente com `erros[]`).** É a pendência B-1 do ADR-030. Como muda a regra 7 do ADR-023,
   a F-API-5 só começa com um ADR novo, escrito pelo CARTOGRAFO quando o PO priorizar a feature. Até lá, o vínculo
   por texto do app (`apps/mobile/src/services/clients-service.ts:79-103`) fica preso pelos testes da API, que
   conferem `CPF ja cadastrado` e `Email ja cadastrado` (17 ocorrências em 9 arquivos de `apps/api/src`).
4. **ESP-02 (`//` responde 401 em `/error`).** Ressalva aceita, sem mudar o ADR-004: o firewall do Spring Security
   falha fechado. Risco residual: o app trata todo 401 como sessão expirada (`apps/mobile/src/services/http-client.ts:32`),
   então uma URL com id vazio derrubaria a sessão. Hoje a rota só carrega id validado (ADR-029). Revisitar na F-API-3.
5. **ADR-041 a 043 (propostos na rodada anterior, nunca gravados): retirados.** Nenhum passa no critério de ADR. A
   máscara de CPF na tela é decisão de produto e LGPD (D-C, no PRD e na política), e o limite de tamanho das capturas
   é regra de higiene do repositório. Os números 041 a 043 ficam marcados como não usados no `overview.md`, para não
   serem reaproveitados com outro sentido (032 a 040 já existem em ramos da Sprint 03 e 04).
6. **Fronteira automática (Confirmação do ADR-001).** Proposta F-API-8: regra `ImportControl` no `checkstyle.xml`, que
   já existe (`pom.xml:222-228`), barrando `controller` de importar `entity` e `repository`. Não adiciona dependência e
   não muda ADR.

## 6. Features de correção novas ou ampliadas

| Card | Título | Escopo | Dono | Prazo proposto |
|---|---|---|---|---|
| F-API-1 (ampliado) | `fix(api): completar o OpenAPI de Veículos e cobrir o do detalhe de cliente` | Além do já listado pelo ESPRESSO: ARQ-08 (exemplos com `erros`) e ARQ-11 (javadoc) | ESPRESSO | 2026-12-02 |
| F-API-2 (ampliado) | `test(api): cobrir cliente anonimizado no detalhe` | Além de DET-15: teste da ordem de `erros[]` em C7 e C26 | ESPRESSO | 2026-12-02 |
| F-API-7 (novo) | `fix(api): ordenar a mensagem do 400 como erros[]` | Ordenar os `FieldError` antes de `juntarMensagens`; teste com dois campos que falha antes da correção | ESPRESSO | 2026-12-11 |
| F-API-8 (novo) | `build(api): import-control do Checkstyle para as fronteiras do ADR-001` | `ImportControl` no `checkstyle.xml`; `mvn checkstyle:check` no CI | ESPRESSO, ANCORA | 2026-12-11 |
| F-DOC-1 (ampliado) | `docs(architecture): alinhar arquitetura-backend.md aos ADRs` | ARQ-02 | CARTOGRAFO, PERGAMINHO | 2026-12-02 |

## 7. O que não verifiquei

- Não subi o jar nem chamei `/v3/api-docs`. A falta de 500 em Veículos vem da leitura das anotações; o ESPRESSO já
  executou HTTP e Maven em `00f3236`.
- Não auditei o código do app contra os ADR-029 a 031 linha a linha. Usei só os trechos de serviço citados acima.
- Não abri cards no painel, porque não tenho acesso.

---

## 8. Rodada 3 (CARTOGRAFO, 2026-11-25)

Pedido do REGENTE: conferir de novo o código de Clientes e Veículos contra os ADRs e as restrições do briefing, com arquivo
e linha, e responder as duas perguntas da BUSSOLA (D-PO-5 e F-API-5). **Nenhum ADR novo.** Nenhum código de produto alterado.

### 8.1 Base medida

- `origin/main` continua em `00f3236` (`git fetch` e `git rev-parse --short origin/main`).
- `git diff --stat origin/main HEAD -- apps` nesta branch mostra só testes (`ClienteDetalheIT.java`, `VeiculoIT.java`) e
  `apps/mobile/jest.config.js` (`testTimeout`). O código de produto medido é o da `main`.
- Todas as linhas citadas nas seções 2 a 4 foram relidas nesta rodada e continuam valendo.

### 8.2 Checagens refeitas (com Grep, nesta rodada)

| # | Regra | Busca | Resultado | Controle positivo |
|---|---|---|---|---|
| K1 | Pacote por camada: controller não importa `entity`, `repository` nem `mapper` (ADR-001, ADR-007) | `.api.(entity, repository, mapper).` em `controller/` | 0 | `.api.repository.` acha 3 arquivos em `service/` (`AuthService`, `ClienteService`, `VeiculoService`) |
| K1b | Controller sem regra | `if`, `for`, `while`, `switch` em `controller/` | 0 | não se aplica |
| K2 | DTO sem entidade (ADR-007) | `.api.entity.` em `dto/` | 2, os mesmos da rodada 2: `UsuarioResumo.java:3` (enum `Perfil`) e `VeiculoRequest.java:3` (`PlacaVeiculo`) | não se aplica |
| K4 | Enum como STRING (ADR-006) | `ORDINAL`, `@Enumerated`, `@JdbcTypeCode` em `apps/api/src` | `ORDINAL`: 0. 5 `@Enumerated(EnumType.STRING)` (`Financeiro:34`, `MovimentacaoEstoque:42`, `OrdemServico:49`, `Pagamento:42`, `Usuario:41`). `Cliente` e `Veiculo` não têm enum | os 5 achados são o controle positivo |
| K5 | springdoc, sem Springfox (ADR-002) | `springfox` e `springdoc` (sem caixa) em `apps/api` | Springfox: só no texto de `README.md:59`. springdoc 2.8.5 (`pom.xml:24`, `:90-92`) | idem |
| K8 | Entidade não sai (ADR-007) | leitura dos 8 métodos públicos dos dois controllers | todos devolvem `ResponseEntity` de `*Response` ou `PaginaResponse` | não se aplica |
| K9 | Schema opcional contra DTO obrigatório | `telefone`, `ano`, `cpf` nas migrations | `V2__criar_schema_oficina.sql:27` `telefone NULL`; `:38` `ano NULL`; `V4__...:5` `cpf NULL` | não se aplica |

### 8.3 Desvios novos

Nenhum é achado pequeno. Cada um muda contrato, depende de decisão de produto ou cai no excedente do limite de 5, que já foi usado.

| ID | Sev. | Regra | Onde | Desvio | Tamanho | Dono | Destino |
|---|---|---|---|---|---|---|---|
| ARQ-17 | Média | ADR-021 (tabela, linha 53); card F09 contra F26 D5 | API: `ClienteRequest.java:31`. App: `strings.ts` (rótulo "Telefone (opcional)") e `use-client-form.ts:59-62` (vazio não é erro) | A API exige telefone; Figma, rótulo e validação local do app o tratam como opcional. O D5 do F26 diz "falta confirmar com a F09" e nunca fechou. É o F-1 do `f35-real-api` (lado telefone), citado em LAC-18 sem destino. F-API-4 e F-APP-7 cobrem só o CPF | não pequeno (contrato ou Figma) | pessoa decide; ESPRESSO ou ORLA executam | card novo F-API-9 / F-APP-12 |
| ARQ-18 | Média | ADR-024, regra 5; ADR-028 | API: `VeiculoRequest.java:42` (`@NotNull`). App: `strings.ts:197` "Ano (opcional)" | A API exige o ano; o Figma e o app dizem opcional. A API responde 400 com a chave `veiculo.form.ano.obrigatorio`, e o app mostra só o texto genérico (`f35-real-api.test.tsx:524-528`). É o F-2, também em LAC-18 sem destino | não pequeno | pessoa decide; ESPRESSO ou ORLA executam | mesmo card F-API-9 / F-APP-12 |
| ARQ-19 | Média | ADR-018 F4; ADR-020, linhas 69 e 87 (Confirmação); ADR-021, linha 52; ADR-030, linha 184 | `ClienteRequest.java:25` (`@NotBlank` no `cpf`) | O `@NotBlank` entrou sem a P9 decidida. O ADR-021 condiciona essa anotação à P9 ("só se a P9 decidir obrigatório"). Por isso a Confirmação do ADR-020 ("dois POST sem CPF: 201 e 201") não tem teste e hoje não pode passar. O app trata o CPF como opcional, contra o ADR-030:184 | não pequeno (P9) | pessoa (P9, H-8) | F-API-4 e F-APP-7, já abertos. Ver 8.4 |
| ARQ-20 | Baixa | ADR-002; Q1 da QA da F10 | `ClienteController.java:218` | Exemplo do PUT com DDD `(00)`. O POST usa `(20)` (`:104`). Achado em 19/11 e ainda na `main` | pequeno (doc), excedente | ESPRESSO | F-API-1 (ampliar) |
| ARQ-21 | Baixa | ADR-021, linha 43; ADR-018, regra 6 | `ClienteController.java:171` | A descrição do GET diz "Única rota que devolve o CPF inteiro". O 201 do POST (`:159-164`) e o 200 do PUT (`:261-266`) devolvem o mesmo `ClienteDetalheResponse`, com o CPF inteiro. O comportamento segue o ADR. O texto do OpenAPI está errado e engana quem revisa LGPD | pequeno (doc), excedente | ESPRESSO | F-API-1 (ampliar) |
| ARQ-22 | Baixa | ADR-027, regra 2 | `VeiculoController.java:86-88` e `:197-200` | O 409 de veículo também pode sair como `Conflito de gravacao simultanea, tente novamente` (handler global, `GlobalExceptionHandler.java:76-80`). A descrição só cita a placa. O PUT de cliente documenta os dois casos (`ClienteController.java:240-242`) | pequeno (doc), excedente | ESPRESSO | F-API-1 (ampliar) |

Conferido nesta rodada e conforme, sem ação:
- O `VeiculoService` não captura `PessimisticLockingFailureException`. Está certo: o ADR-027, regra 3, prevê essa
  captura com log só em `ClienteService.atualizar` (`ClienteService.java:140-143`), e o handler global cobre veículos.
- `Cliente` e `Veiculo` usam `@Getter`, `@Setter` e `@Builder`, sem `@Data` nem `@ToString` (`Cliente.java:17-23`,
  `Veiculo.java:19-25`). Os dois `*Request` sobrescrevem `toString` (`ClienteRequest.java:62-65`,
  `VeiculoRequest.java:69-72`).
- O app valida o dígito do CPF (`use-client-form.ts:67`), e a API confere só os 11 dígitos. Validação local mais
  estrita que a da API não quebra o contrato.

### 8.4 Respostas às perguntas da BUSSOLA

**D-PO-5 (CPF opcional): não precisa de ADR novo.**
- O ADR-021, regra 7, já trata a P9 como uma anotação: tirar o `@NotBlank` de `ClienteRequest.java:25` e manter o
  `@Pattern`. Formato, normalização e mapper não mudam.
- O ADR-018 (F4) e o ADR-020 (linha 69) já assumem o CPF opcional. A V4 tem `cpf NULL`, e a V6 aceita vários `NULL`
  no índice. Não precisa de migration.
- O ADR-011 não muda. O 400 mantém o formato; só deixa de existir a mensagem `cpf e obrigatorio`.
- O contrato fica mais permissivo e não quebra o app: no OpenAPI, `cpf` sai de `required`.
- Quando a pessoa decidir:
  - registrar o resultado no histórico de status do ADR-021, que ainda está `Proposto`;
  - corrigir a linha 184 do ADR-030 no aceite dele;
  - se a decisão for "obrigatório", ajustar o F4 do ADR-018 e as linhas 69 e 87 do ADR-020 antes do aceite, com o
    fundamento fiscal que a BUSSOLA pediu.
- Nos dois casos a decisão é uma anotação que os ADRs já preveem, e nenhum ADR afetado foi aceito. Por isso ADR novo
  não se justifica.

**F-API-5 (409 de cliente com `erros[]`): continua precisando de ADR novo.** Mantenho a resposta 3 da seção 5.
- O ADR-023 está `Proposto`, mas a regra 7 descreve o contrato que está na `main` e do qual o app depende
  (`clients-service.ts:79-103` reconhece o 409 pelo texto). Editar a regra 7 apagaria o registro do que foi publicado.
- O próprio ADR-023, na linha 82, manda revisitar "quando cliente migrar para chaves". Esse é o gatilho de um ADR que
  substitui a regra 7.
- O CARTOGRAFO escreve esse ADR quando o PO priorizar a F-API-5. Até lá, a F-API-5 não começa.

**ARQ-17 e ARQ-18 (telefone e ano): decisão de produto, sem ADR novo.** Os dois caminhos custam pouco do lado da arquitetura.
- **(a) O app segue a API.** Os rótulos viram "Telefone \*" e "Ano \*", a validação local muda e os frames do F26
  mudam junto, porque a paridade exige. O contrato não muda.
- **(b) A API segue o Figma.**
  - Saem o `@NotBlank` do telefone e o `@NotNull` do ano.
  - O schema já é `NULL` (V2, linhas 27 e 38), então não precisa de migration.
  - O ADR-021 (tabela) e o ADR-024 (regra 5) são corrigidos antes do aceite.
  - Mudam os Gherkin aprovados da F09 e da F04 que exigem esses campos.

Recomendação:
- Telefone: caminho (a), obrigatório. É o único canal para avisar orçamento e veículo pronto, e o backlog prevê o WhatsApp.
- Ano: segue o PO. Não é dado pessoal e não tem efeito de arquitetura.
- Quem decide é a pessoa, com o ESQUADRO para os frames. Prazo proposto: 2026-12-02, junto da P9, porque as três
  decisões mexem no mesmo formulário.

### 8.5 Card novo proposto (texto para a BUSSOLA registrar)

**F-API-9 / F-APP-12: alinhar a obrigatoriedade de telefone e ano entre API, app e Figma (ARQ-17, ARQ-18; F-1 e F-2 da LAC-18).**
- Dono: ESPRESSO e ORLA, com o ESQUADRO nos frames.
- Bloqueado pela decisão da pessoa (8.4). Prazo: 2026-12-04, depois da decisão.
- O CPF fica fora: é de F-API-4 e F-APP-7.

```gherkin
Cenário: rótulo e API dizem o mesmo sobre o telefone
  Dado o formulário de novo cliente
  Quando salvo sem telefone
  Então ou o app barra antes de enviar, com o rótulo "Telefone *", ou a API responde 201
  E o app nunca mostra "(opcional)" e recebe 400 "telefone e obrigatorio"

Cenário: ano obrigatório anunciado no campo
  Dado o formulário de novo veículo e a decisão de manter o ano obrigatório
  Quando salvo sem ano
  Então o campo Ano mostra o erro de ano obrigatório, e não só "Confira este campo."
```

**F-API-1 (ampliado de novo).** Além de ARQ-03, 04, 07, 08 e 11, entram ARQ-20, ARQ-21 e ARQ-22. Continuam sendo só
anotações OpenAPI e javadoc em `ClienteController.java` e `VeiculoController.java`.

### 8.6 O que não verifiquei nesta rodada

- Não rodei Maven, Jest nem a API. Esta etapa é leitura e busca; as provas executadas são do ESPRESSO e da ORLA.
- Não chamei `/v3/api-docs`. A ARQ-21 e a ARQ-22 vêm das anotações, não do JSON gerado.
- Não li os PRDs de F03a, F03c e F03d, que não existem no repositório (H-5). Não sei se o card da F09 diz sobre o
  telefone mais do que o resumo em `F35-recebido-da-F03c-criar-cliente.md:15`.

---

## 9. Rodada 4 (CARTOGRAFO, 2026-11-26, rodada 9 do PO)

Pedido do REGENTE: conferir o código de Clientes e Veículos contra os ADRs (pacotes por camada, nenhuma entidade
exposta, regra de negócio só no service, enum como STRING, endpoints no springdoc) e registrar cada desvio com
arquivo e linha, **sem refatorar**. **Nenhum ADR novo** e nenhum código de produto alterado nesta rodada.

### 9.1 Base medida

- `git rev-parse --short origin/main` deu `00f3236`, a mesma base das rodadas 2 e 3.
- `git diff --stat 00f3236 HEAD -- apps` deu só `ClienteDetalheIT.java`, `VeiculoIT.java` e `apps/mobile/jest.config.js`.
  O código de produto medido é o da `main`.
- `git ls-files apps/api | grep -c DS_Store` deu `0`. Os `.DS_Store` de `apps/api/src/main/java/**` existem no disco,
  mas não estão versionados.
- Reli por inteiro: `ClienteController`, `VeiculoController`, `ClienteService`, `VeiculoService`, `TermoBusca`,
  `ClienteMapper`, `VeiculoMapper`, `Cliente`, `Veiculo`, `PlacaVeiculo` e os 9 DTOs de Clientes e Veículos. As linhas
  citadas nas seções 2 a 8 continuam valendo.

### 9.2 Checagens refeitas nesta rodada (Grep)

| # | Regra (ADR) | Busca | Resultado |
|---|---|---|---|
| K1 | Pacote por camada: `controller`, `dto` e `exception` não importam `entity`, `repository` nem `mapper` (ADR-001, ADR-007) | `import ...api.(entity, repository, mapper).` em `controller/`, `dto/` e `exception/` | 2, os mesmos de sempre: `UsuarioResumo.java:3` (enum `Perfil`) e `VeiculoRequest.java:3` (`PlacaVeiculo`, decidido no ADR-022, regra 1). Nenhum controller aparece |
| K1b | Controller sem regra (ADR-001) | `if`, `for`, `while`, `switch` e ternário em `controller/` | 0 |
| K3 | Entidade nunca sai (ADR-007) | leitura dos 8 métodos públicos | todos devolvem `ResponseEntity` de `*Response`, `PaginaResponse` ou `List<VeiculoListResponse>` (`ClienteController.java:73,159,193,261`; `VeiculoController.java:105,139,168,205`) |
| K4 | Enum como STRING (ADR-006) | `ORDINAL`, `@Enumerated`, `@JdbcTypeCode` em `apps/api/src` | `ORDINAL`: 0. 5 `@Enumerated(EnumType.STRING)` (`Financeiro:34`, `MovimentacaoEstoque:42`, `OrdemServico:49`, `Pagamento:42`, `Usuario:41`). `Cliente` e `Veiculo` não têm enum. `HistoricoOsItem.status` é `String` com o `name()` do `StatusOS`, como decide o ADR-025, regra 2 |
| K6 | Toda operação no springdoc (ADR-002, ADR-011) | contagem de `@*Mapping`, `@Operation(` e `responseCode = "500"` | `ClienteController`: 4, 4 e 4. `VeiculoController`: 4, 4 e **0** (ARQ-03, ainda aberto) |
| K10 | Confirmação executável do springdoc (ADR-002) | `paths[` e `/v3/api-docs` em `apps/api/src/test` | 7 das 8 operações são afirmadas em teste. **`GET /api/v1/clientes` não é** (ARQ-23). `security` só é afirmado no GET de detalhe (`ClienteDetalheIT.java:328`) |
| K11 | Exemplo do OpenAPI sem CPF real (política de dados, fixture) | CPF formatado em `apps/api/src/main` | 4 ocorrências, todas `123.456.789-00` ou `12345678900` (`ClienteController.java:103,217`; `ClienteRequest.java:24`; `ClienteDetalheResponse.java:15`). Dígito verificador conferido à mão: o válido seria `-09`, então o exemplo é inválido de propósito. Conforme |
| K12 | Limites do DTO cabem na coluna (ADR-021, linha 65) | `@Size` de `ClienteRequest` contra `@Column` de `Cliente` | `nome` 120 em `VARCHAR(150)` e `email` 120 em `VARCHAR(190)`. Conforme |

### 9.3 Desvios novos

O limite de 5 correções pequenas da F45 já foi usado (seção 4), então nada abaixo é corrigido nesta feature
(US-REV-02-17 e 18).

| ID | Sev. | Regra | Onde | Desvio | Tamanho | Dono | Destino |
|---|---|---|---|---|---|---|---|
| ARQ-23 | Baixa | ADR-002 (Confirmação); ADR-017 | `apps/api/src/test/.../integration/ClienteListagemIT.java` (sem teste de `/v3/api-docs`); comparar `ClienteCriarIT.java:398-409` | A única operação de Clientes e Veículos sem teste que prove a publicação no springdoc é a listagem com busca. Hoje ela aparece só por leitura de anotação (`ClienteController.java:51-86`). O `security` (cadeado do Bearer) só é afirmado no detalhe | pequeno (só teste), excedente | ESPRESSO | F-API-2 (ampliar): afirmar `$.paths['/api/v1/clientes'].get`, as respostas 200, 400 e 401 e o `security` não vazio nas 8 operações |
| ARQ-24 | Baixa | ADR-002 | `VeiculoResponse.java:8-9`; `VeiculoDetalheResponse.java:12-13`; `VeiculoListResponse.java:8`; `HistoricoOsItem.java:12` | `id` e `clienteId` sem `@Schema(example)`, enquanto os DTOs de Clientes trazem exemplo em todos os campos (`ClienteDetalheResponse.java:13`). Não muda contrato | pequeno (doc), excedente | ESPRESSO | F-API-1 (ampliar) |

Estado dos desvios anteriores nesta rodada:
- ARQ-03, 04, 07, 08, 11, 20, 21 e 22 seguem no código, sem mudança, com destino em F-API-1.
- ARQ-09 segue com destino em F-API-2 e F-API-7.
- ARQ-12 e ARQ-13 seguem como ressalva aceita.
- ARQ-14 segue aberta: os ADRs 015 a 031 continuam `Proposto` no `overview.md`, linhas 47 a 63.
- ARQ-15 segue aguardando a ressalva do PO.
- ARQ-17, 18 e 19 seguem aguardando decisão da pessoa (P9 e card F-API-9 / F-APP-12).
- ARQ-16: a `.qa-wt/` e agora também a `.f45-clone/` aparecem no `git status`. Não cabe a este papel apagá-las. O
  destino é decisão da pessoa (critério 15 da revisão humana).

### 9.4 Conforme nesta rodada (sem ação)

- **Regra só no service.** A unicidade de CPF, email e placa é traduzida no ponto único de gravação
  (`ClienteService.java:157-170`, `VeiculoService.java:187-196`). O dono do veículo vem do caminho
  (`VeiculoService.java:58-60`). A checagem de existência do cliente fica em `VeiculoService.java:150`. Os controllers
  só delegam e montam o `Location`.
- **Normalização fora do service.** O mapper (`ClienteMapper.java:58-85`) e o construtor do DTO
  (`ClienteRequest.java:48-56`, `VeiculoRequest.java:53-58`) normalizam formato. Isso foi decidido nos ADR-021, 022,
  024 e 026. É formatação de entrada, não regra de negócio.
- **Mass assignment.** `unmappedTargetPolicy = ERROR`, com `id`, `createdAt`, `cliente` e `quilometragem` ignorados
  (`ClienteMapper.java:29-31, 44-46`; `VeiculoMapper.java:33-43`).
- **`toString` sem dado pessoal.** Os 2 `*Request` e os 5 `*Response` de Clientes e Veículos sobrescrevem `toString`
  e mostram só o id ou um texto fixo. As entidades não têm `@Data` nem `@ToString`.

### 9.5 Respostas aos pontos da revisão humana que tocam este papel

- **Critérios 4 e 12 (cards F03a, F03c, F03d e F35 e D-8).** Não há ADR a escrever. Sem o texto dos cards, a
  conformidade acima prova o código contra os ADRs, não contra os Gherkin aprovados. Quando os cards forem colados em
  `docs/product/`, reconfiro ARQ-17 a 19 contra o texto deles.
- **Critério 15.** Este papel não cria nem apaga diretórios soltos. Nenhum commit desta rodada tem trailer de coautor.

### 9.6 O que não verifiquei nesta rodada

- Não rodei Maven nem a API, e não chamei `/v3/api-docs`. O resultado executado vigente é o da rodada 8 do CRIVO
  (`docs/product/F45-relatorio-crivo-final.md`). `apps/` não mudou desde então.
- O dígito verificador do K11 foi calculado à mão. O script Python inline foi bloqueado pela permissão da sessão.
- Não auditei o app contra os ADR-029 a 031 linha a linha.

---

## 10. Rodada 5 (CARTOGRAFO, 2026-11-30, rodada 14 do PO)

O pedido do REGENTE é o mesmo da rodada 4. Desta vez, porém, a base medida é a `main` atual. Esta rodada não abre ADR novo e não altera código de produto. O único documento alterado além deste foi o ADR-020 (seção 10.4).

### 10.1 Base medida

- `git log --oneline -1 origin/main` deu `4eb0e13` (PR #57). **Não fiz `git fetch`.** O ref local `main` está parado em `00f3236` e não serve de base.
- A contagem `HEAD..origin/main` deu 81 e a `origin/main..HEAD` deu 36, as duas antes dos commits desta rodada. O merge-base é `e14ad13`.
- `git diff --stat e14ad13 HEAD -- apps` saiu vazio, então a branch não altera `apps/`. Já `git diff --stat HEAD origin/main -- apps` mostra 41 arquivos, todos vindos dos 81 commits da `main`. Isso corrige o handoff da BUSSOLA ("`apps/` não tem diferença contra a `main`"): a afirmação só vale contra a base antiga.
- Dos 41 arquivos, estes tocam Clientes e Veículos:
  - `ClienteService.java`, com 22 linhas: a guarda de página saiu para `service/Paginacao.java` (ADR-032, commits `57bca0d` e `bb8084b`, F05a).
  - `dto/ClienteResumo.java` e `dto/VeiculoResumo.java`, novos, da F06a (ADR-037).
  - `ClienteCriarIT.java` e `VeiculoIT.java`, com 1 linha cada: a lista de versões do Flyway vai a 11.
- Li o código com `git show origin/main:<arquivo>`, sem worktree, para não deixar outro diretório solto no `git status`.
- **Resultado executado vigente, que não repeti:** o CRIVO, na rodada 13, rodou `mvn clean verify` na `4eb0e13` e obteve 508 testes, 0 falha e 0 erro (`docs/product/F45-relatorio-crivo-final.md:238`). Essa execução cobre a refatoração da F05a sobre o `ClienteService`.

### 10.2 Checagens refeitas na `origin/main` `4eb0e13`

| # | Regra (ADR) | Busca | Resultado |
|---|---|---|---|
| K1 | Pacote por camada; DTO e controller sem entidade (ADR-001, ADR-007) | `git grep "api\.entity"` em `controller/` e `dto/` | 4 ocorrências. As mesmas 2 de antes (`UsuarioResumo.java:3`, enum `Perfil`; `VeiculoRequest.java:3`, `PlacaVeiculo`) e mais 2 da F06a: `OrdemServicoController.java:6` e `OrdemServicoListResponse.java:3`, ambas com o enum `StatusOS`. Enum de domínio em DTO é permitido (CLAUDE.md, pacote `entity`). Nenhuma das 4 é entidade, e as 2 novas estão fora do escopo da F45 |
| K3 | Entidade nunca sai (ADR-007) | `ClienteController` e `VeiculoController` lidos por inteiro | Os dois arquivos estão iguais aos da rodada 4. Os 8 métodos devolvem `ResponseEntity` de DTO (`ClienteController.java:73,159,193,261`; `VeiculoController.java:105,139,168,205`) |
| K4 | Enum como STRING (ADR-006) | `git grep -c ORDINAL` e `@Enumerated` em `apps/api/src/main` | `ORDINAL`: 0. Os 5 campos usam `EnumType.STRING`. `OrdemServico` passou da linha 49 para a 51 por causa da V11. `Cliente` e `Veiculo` continuam sem enum |
| K5 | springdoc, sem Springfox (ADR-002) | `git grep -i springfox` e `springdoc` | Springfox aparece só na menção em `apps/api/README.md:59`. springdoc 2.8.5 está em `pom.xml:24` e `:90-92` |
| K6 | 500 documentado (ADR-002, ADR-011) | leitura do `VeiculoController` | 0 de 4 operações declaram 500. ARQ-03 segue aberto |
| K10 | Listagem provada no `/v3/api-docs` (ADR-002) | `git grep` do caminho `/api/v1/clientes` nos testes de `paths` | Só o `post` é afirmado (`ClienteCriarIT.java:400-409`). ARQ-23 segue aberto |
| K12 | Regra só no service; regex de restrição duplicada (ARQ-12) | `git grep getConstraintName` | 2 ocorrências: `ClienteService.java:171` e `VeiculoService.java:201`. A F05a não criou a terceira, então a ressalva da ARQ-12 continua valendo |
| K13 | Contrato único de página (ADR-040, regras 1 e 3; ADR-032) | leitura de `ClienteController.java:73-86` e `ClienteService.java:54-69` | Conforme: `int page` e `int size` com `@Min` e `@Max`, sem `Pageable`, e o service pagina só por `Paginacao.paginar` (`:59`). A guarda O3 do ADR-017 foi preservada em `Paginacao.java:24-30` |
| K14 | Documento sem CPF de dígito válido (política, V45-01, LG-05) | Grep de 11 dígitos em `docs/architecture`, com o dígito conferido à mão | 6 valores distintos. Só um tem dígito válido: o de `ADR-020:143`, corrigido nesta rodada (10.4). `12345678900`, `11987654321`, `11912345678`, `20912345678` e `11111111111` são inválidos |

### 10.3 Desvios novos e desvios que mudaram

O limite de 5 correções pequenas já foi usado (seção 4), então nada abaixo é corrigido em código nesta feature (US-REV-02-17 e 18).

| ID | Sev. | Regra | Onde | Desvio | Tamanho | Dono | Destino |
|---|---|---|---|---|---|---|---|
| ARQ-25 | Média | ADR-025, regra 3 ("a Sprint 04 troca o vazio pela consulta"); US-REV-02-11; dúvida 1 da F45 | `VeiculoMapper.java:30` na `origin/main`. A F06a (`bbbeba4`) entrou sem tocar no `historicoOs`, e os ADR-037 e 038 não citam o ADR-025 | A troca da lista vazia pela consulta não tem feature dona. O critério 11 e a dúvida 1 dizem "até a F06 sair", mas a F06a só lista OS e não preenche o histórico. A primeira OS gravada pela API vem da F18 (OS criar), que está bloqueada. Sem dono, o critério 11 fica parcial sem data de fim | não pequeno: consulta nova e conteúdo novo no contrato; o formato não muda (ADR-025, F3) | BUSSOLA e PRUMO decidem onde entra; ESPRESSO executa; CARTOGRAFO atualiza o ADR-025 antes do aceite | Card novo **F-API-10** (10.5). O critério 11 passa a ler "até a F-API-10 sair". Até lá, a linha continua "parcialmente coberto" |
| ARQ-14 (atualizada) | Média | regra de ADR ("nada começa com Proposto") | `git grep "^status:" origin/main -- docs/architecture/adr/` | Na `origin/main`, os ADR-015 a 040 (26 ADRs) estão Proposto. Os de Clientes e Veículos são 016 a 031. Os 032 a 040 são da Sprint 03 e 04 e entram aqui só como informação. O prazo de 2026-11-30 venceu hoje sem aceite | decisão | pessoa, com o CARTOGRAFO | Prazo novo: 2026-12-02, alinhado ao D-PO-17. A ordem de aceite está em 10.4 |

Linhas das rodadas anteriores que mudaram com a refatoração da F05a (o conteúdo é o mesmo, só a posição mudou):
- ARQ-11: o javadoc desatualizado do `ClienteService` agora está em `:25`.
- ARQ-12: o trecho duplicado está em `ClienteService.java:168-176`.
- ARQ-13: `atualizar` agora está em `ClienteService.java:115`.
- ARQ-03, 04, 07, 08, 09, 17, 18, 19, 20, 21, 22, 23 e 24: nenhuma linha citada mudou, porque `ClienteController`, `VeiculoController`, `ClienteRequest`, `VeiculoRequest`, `VeiculoService` e os DTOs de saída são os mesmos na `4eb0e13`.

### 10.4 Respostas aos pontos da revisão humana que tocam este papel

- **Critério 6 (CPF de dígito válido em documento).** Fiz a parte que é minha, porque o ADR-020 está Proposto e por isso pode ser editado:
  - o valor citado na evidência do VIGIA foi trocado por um marcador, e a troca ficou registrada no Histórico do ADR. O resultado da prova (`ERROR 1062` no `uk_clientes_cpf`) e a decisão não mudam;
  - commit `18788f0`;
  - os outros CPFs de documento estão em arquivos do VIGIA e da ORLA (F-DOC-2 e F-APP-8), e os de teste estão em F-API-6 e F-APP-8;
  - não recontei as 43 ocorrências, porque o script de varredura foi bloqueado pela permissão da sessão (10.6). Pela leitura, o esperado é cair 1 ocorrência de documento. A recontagem fica com o CRIVO.
- **Critério 11 (histórico de OS).** Responde a dúvida 1 da F45: tratar o vazio como esperado está certo (ADR-025), mas o gatilho de fim não é a F06. Ver ARQ-25.
- **Critérios 4 e 12 (texto dos cards).** Nada mudou: nenhum PRD de F03a, F03c ou F03d, nem o card da F35, existe em ref nenhuma. A conformidade continua provando o código contra os ADRs, não contra os Gherkin aprovados.
- **Aceite dos ADRs (próximo passo pedido pela BUSSOLA).** Este papel não fala com a pessoa nem registra o aceite por ela. Deixo o pedido pronto, na ordem que destrava mais coisa:
  1. **ADR-017 e ADR-020.** Sem bloqueio técnico. O ADR-020 depende só da P9 (ARQ-19): se o CPF ficar obrigatório, as linhas 69 e 87 mudam antes do aceite (resposta D-PO-5, seção 8.4).
  2. **ADR-018, 019, 021 e 026.** O ADR-021, regra 7, também depende da P9.
  3. **ADR-022, 023, 024, 025, 027 e 028.** O ADR-025 precisa antes do destino da ARQ-25, para que a seção "Mais informações" cite o card dono da troca.
  4. **ADR-016 e 029 a 031.** A linha 184 do ADR-030 tem de ser corrigida no aceite (seção 8.4).
  - Os ADRs aceitos passam a ser imutáveis. Por isso cada correção listada acima entra antes do aceite, nunca depois.
- **Critérios 1, 9, 14 e 15.** São decisões da pessoa (F26, F35, diretórios soltos e `03e7646`). Este papel não opina e não apaga diretório. O commit desta rodada não tem trailer de coautor.
- **D-PO-14 (conflito em `docs/design/figma.md`).** Não há autorização da pessoa registrada, então não abri o conflito. Quando ela autorizar, reviso junto com o ESQUADRO. Do lado da arquitetura, o conflito é só de documento: a branch não altera `apps/` (10.1).

### 10.5 Card novo proposto (texto para a BUSSOLA registrar)

**F-API-10: `feat(api): preencher historicoOs do detalhe do veículo (ADR-025)` (ARQ-25).**
- Dono: ESPRESSO. Depende da F18 (OS criar). Prazo: o da F18 mais 2 dias úteis, a definir pelo PRUMO quando a F18 desbloquear.
- Não precisa de ADR novo. O ADR-025, regra 3, já fixa o que muda:
  - o formato `{id, status, valorTotal}` não muda;
  - a ordem é `data_abertura` decrescente e depois `id` decrescente. A coluna já existe pela V11 (ADR-038);
  - a consulta é uma ida só ao banco, por `veiculo_id`, sem N+1;
  - o tema volta acima de 50 itens por veículo.
- O que muda: `VeiculoMapper.java:30` deixa de fixar a lista vazia, e o `VeiculoService.detalhar` passa a consultar as OS do veículo. A consulta fica no `service`, nunca no mapper.
- Dado pessoal: o item não carrega nome nem documento do cliente, então a finalidade e a retenção são as da política vigente.

```gherkin
Cenário: histórico com as OS do veículo, da mais recente para a mais antiga
  Dado um veículo com duas OS criadas pela API em datas de abertura diferentes
  Quando chamo GET /api/v1/veiculos/{id}
  Então historicoOs tem dois itens com id, status e valorTotal
  E o primeiro item é a OS de abertura mais recente

Cenário: veículo sem OS continua com lista vazia
  Dado um veículo sem nenhuma OS
  Quando chamo GET /api/v1/veiculos/{id}
  Então historicoOs está presente e vazio, e não nulo

Cenário: OS de outro veículo não aparece
  Dado dois veículos do mesmo cliente, cada um com uma OS
  Quando detalho o primeiro veículo
  Então historicoOs traz só a OS do primeiro veículo
```

### 10.6 O que não verifiquei nesta rodada

- Não rodei Maven, Jest nem a API e não chamei `/v3/api-docs`. O resultado executado que vale é o do CRIVO na `4eb0e13` (10.1). As linhas citadas vêm de `git show` e `git grep` na `origin/main`.
- Calculei à mão o dígito verificador do K14. O script de varredura (Python inline e heredoc) foi bloqueado pela permissão da sessão, e por isso a contagem do repositório inteiro não foi refeita.
- Não fiz `git fetch`. Se o remoto tiver commit mais novo que a `4eb0e13`, as contagens de 10.1 mudam.
- Não auditei o app contra os ADR-029 a 031 linha a linha. Não li `docs/design/figma.md` nem o conflito dele.
- Não abri cards no painel nem issues no GitHub. Não tenho painel, e publicar no remoto depende de autorização da pessoa.
