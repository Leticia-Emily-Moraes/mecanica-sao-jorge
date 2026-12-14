# F45: catálogo reconciliado dos cards de correção (rodada 10)

Data: 2026-11-26. Autor: BUSSOLA (PO). Branch `docs/f45-revisao-sprint-02-rodada-2`.
Responde ao critério 13 da revisão humana de 26/11 08:17: reconciliar a contagem de cards e conferir se F-API-9 e F-CI-1 têm Gherkin próprio.
**Esta é a lista para abrir no painel.** Ela substitui as contagens de 21, 23 e 25. O texto dos cards já escritos continua nos
documentos de origem; aqui estão o índice e o que faltava.

Verificado nesta rodada: busca dos IDs `F-(API|APP|DOC|CI)-n` em `docs/` e leitura dos trechos citados.
Não verificado: o painel (não tenho acesso). **Nenhum card foi aberto.** Quem abre é a pessoa (tarefa 14).

## 1. O que a reconciliação achou

| # | Achado | Resolução |
|---|---|---|
| R-1 | A contagem de 25 estava errada. Há **28 IDs distintos** (29 desde a rodada 15, com F-API-10 do `historicoOs`; ver 4.4): F-API-1 a 11 (11), F-APP-1 a 12, 14 e 15 (14), F-DOC-1 e 2 (2), F-CI-1 (1). A rodada 9 disse que F-APP-12 a 14 "não existem", mas F-APP-12 está em `F45-conformidade-adr-clientes-veiculos.md` (seção 8.5) e F-APP-14 em `F45-vigia-auditoria-lgpd-jwt.md` (seção 10.5). **F-APP-13 não existe**: o número ficou sem uso | **28 IDs.** Dois ficam fora do painel por ora (F-API-5, F-API-8): **26 para abrir** |
| R-2 | **Colisão de ID.** `F-API-9` significa duas coisas: recusar token de usuário inativo (VIGIA, VG-01 a VG-03) e alinhar obrigatoriedade de telefone e ano (CARTOGRAFO, ARQ-17 e ARQ-18, "F-API-9 / F-APP-12") | `F-API-9` fica com o **token** (VIGIA). O par de telefone e ano passa a ser **F-API-11 / F-APP-12** |
| R-3 | O relatório do CRIVO diz que F-API-9 "só começa depois do ADR-044 aceito". O ADR-044 é outro assunto: "repartir as mudanças de schema de peças por feature dona" (branch `docs/f17-cartografo-adr043-044`, fora da `main`). O VIGIA fala em atualizar o **ADR-004** (JWT) | Dependência correta: **ADR-004 atualizado pelo CARTOGRAFO**. Não editei o texto do CRIVO; registro aqui |
| R-4 | **Colisão de ARQ-24.** Para o CARTOGRAFO, ARQ-24 é `@Schema(example)` ausente nos DTOs de veículo (F-API-1). Para o VIGIA (seção 10.5), "ARQ-24" é o `ClienteDetalhe` inteiro, com CPF e endereço, guardado no estado do formulário de veículo (F-APP-14). O "ARQ-31" citado por VIGIA e CRIVO não existe no documento do CARTOGRAFO, que termina em ARQ-24 | No card F-APP-14 a origem se chama **VG-ARQ24** (parecer do VIGIA). ARQ-24 fica só com o CARTOGRAFO |
| R-5 | F-API-9 e F-CI-1 estavam citados sem Gherkin próprio | Texto na seção 4 |
| R-6 | F-API-5 e F-API-8 não têm Gherkin | Não abrir agora (seção 3). O Gherkin entra quando forem priorizados |

## 2. Catálogo dos 29 IDs

Prazos são **propostas** a partir de 2026-11-26. "Texto" diz onde está o Gherkin; "registro" é `F45-registro-do-po-e-cards-de-correcao.md`.
Estado: **Abrir** = pode abrir já; **Bloqueado** = abrir, mas só começa depois da decisão citada; **Depois** = não abrir ainda.

| ID | Título (formato do commit) | Origem | Dono | Prazo | Estado | Texto |
|---|---|---|---|---|---|---|
| F-API-1 | `fix(api): completar o OpenAPI de Veículos e cobrir o do detalhe de cliente` | ARQ-03, 04, 07, 08, 11, 20 a 22, 24; R4-03 | ESPRESSO | 2026-12-02 | Abrir | registro, seção 5 |
| F-API-2 | `test(api): cobrir cliente anonimizado no detalhe e o springdoc da listagem` | LAC-03, ARQ-23 | ESPRESSO | 2026-12-02 | Abrir | registro, seção 5 |
| F-API-3 | `fix(api): tolerância do token vencido e coerção de nome` | ESP-01, LG-08, VG-04 | ESPRESSO | 2026-12-11 | Abrir | registro, seção 5 (tabela) |
| F-API-4 | `fix(clientes): tornar CPF opcional conforme P9` | LG-07 | ESPRESSO | 2026-12-04 | **Bloqueado por P9** (2026-12-02) | registro, seção 5 |
| F-API-5 | `fix(api): devolver erros[] no 409 de cliente` | A-06 | CARTOGRAFO (ADR novo), depois ESPRESSO | sem prazo | **Depois**: precisa de ADR que substitua a regra 7 do ADR-023 | sem Gherkin |
| F-API-6 | `test(api): trocar CPF e telefone de fixture por valores inválidos` | LG-06, VG-11 | ESPRESSO | 2026-12-04 | Abrir | registro, seção 5 |
| F-API-7 | `fix(api): ordenar a mensagem do 400 como erros[]` | ARQ-09 | ESPRESSO | 2026-12-11 | Abrir | registro, seção 5 (tabela) |
| F-API-8 | `build(api): import-control do Checkstyle para as fronteiras do ADR-001` | ARQ | ANCORA | sem prazo | **Depois**: sem efeito para quem usa | sem Gherkin |
| F-API-9 | `fix(security): recusar token de usuário inativo, inexistente ou de outro emissor` | VG-01, VG-02, VG-03 | ESPRESSO; CARTOGRAFO atualiza o ADR-004; VIGIA revisa | 2026-12-04 | **Abrir**, antes do primeiro cliente real | **seção 4.1** |
| F-API-12 | `fix(clientes): validar o dígito verificador do CPF na API` | R4-01, B4 | ESPRESSO | decisão em 2026-12-02 | **Bloqueado por P9 e parecer do VIGIA** | CRIVO final, seção 9 |
| F-API-10 | `feat(api): preencher historicoOs do detalhe do veículo (ADR-025)` | ARQ-25, US-REV-02-11 | ESPRESSO | F18 + 2 dias úteis (PRUMO define quando a F18 desbloquear) | **Abrir no painel agora, começa depois da F18** (OS criar, bloqueada) | conformidade ADR, seção 10.5; resumo na seção 4.4 |
| F-API-11 | `fix(clientes): alinhar a obrigatoriedade de telefone e ano entre API, app e Figma` (par de F-APP-12) | ARQ-17, ARQ-18; F-1 e F-2 da LAC-18 | ESPRESSO | 2026-12-04 | **Bloqueado pela decisão da pessoa** (2026-12-02) | conformidade ADR, seção 8.5 (lá chamado F-API-9) |
| F-APP-1 | `fix(mobile): alinhar erro e rótulo obrigatório do TextField` | N-01, N-03, N-04 | ORLA com ESQUADRO | 2026-12-02 | Abrir | registro, seção 5 |
| F-APP-2 | `fix(mobile): alvo de 48 e anel de foco no limpar busca e no fechar aviso` | A-01, A-02 | ORLA | 2026-12-02 | Abrir | registro, seção 5 |
| F-APP-3 | `fix(mobile): título de seção, ícone de editar e texto do cartão sem OS conforme o Figma` | PA-01, PA-02, PA-03 (DIV-6) | ORLA com ESQUADRO | 2026-12-04 | Abrir | registro, seção 5 |
| F-APP-4 | `fix(mobile): anúncio da faixa de erro e foco do diálogo de descarte` | A-03, N-08 | ORLA, CRIVO | 2026-12-09 | Abrir; **só fecha em aparelho** | registro, seção 5 |
| F-APP-5 | `test(mobile): f35-real-api cria as próprias fixtures` | LAC-01 | ORLA | 2026-12-04 | Abrir | registro, seção 5 |
| F-APP-6 | `refactor(mobile): nome acessível em carregamento, Intl, tokens do ícone, hooks e chaves sem uso` | A-04, A-07 a A-10 | ORLA | 2026-12-11 | Abrir | registro, seção 5 (tabela) |
| F-APP-7 | `fix(mobile): CPF opcional conforme P9` | LG-09 | ORLA | 2026-12-04 | **Bloqueado por P9** | registro, seção 5 |
| F-APP-8 | `test(mobile): gerador cpfFicticio no lugar dos CPFs válidos fixos e recaptura da E1` | LG-05, VG-10 | ORLA | 2026-12-04 | Abrir | registro, seção 5 |
| F-APP-9 | `docs(architecture): alinhar chaves de erro de campo ao ADR-030` | A-05 | CARTOGRAFO, ORLA | 2026-12-04 | Abrir | registro, seção 5 (tabela) |
| F-APP-10 | `test(mobile): estabilizar a suíte Jest intermitente` | LAC-10 | ORLA | 2026-12-04 | Abrir; começa por reproduzir | registro, seção 5 |
| F-APP-11 | `test(mobile): busca de espaçamento fora dos tokens com controle positivo` | critério 10 | ORLA | 2026-12-02 | Abrir | registro, seção 5 (tabela) |
| F-APP-12 | par de F-API-11, lado do app (rótulo de telefone; erro de ano obrigatório no campo) | ARQ-17, ARQ-18 | ORLA com ESQUADRO | 2026-12-04 | **Bloqueado pela decisão da pessoa** | conformidade ADR, seção 8.5 |
| F-APP-14 | `fix(mobile): reduzir a resposta do cliente a { nome } no formulário de veículo` | VG-ARQ24 (VIGIA, seção 10.5) | ORLA | 2026-12-11 | Abrir | **seção 4.3** |
| F-APP-15 | `fix(mobile): passo entre campos do formulário conforme o Figma` | DIV-8; DIV-6 se não coberta por F-APP-3 | ORLA | 2026-12-04 | Abrir; conferir antes se DIV-6 já está em F-APP-3 | CRIVO final, seção 9 |
| F-DOC-1 | `docs(architecture): alinhar arquitetura-backend.md aos ADRs` | ARQ | PERGAMINHO | 2026-12-02 | Abrir | registro, seção 5 (tabela) |
| F-DOC-2 | `docs(security): consolidar a política de dados do cliente em uma revisão` | LG-01 | VIGIA | 2026-12-02 | Abrir | registro, seção 5 |
| F-CI-1 | `ci(security): varredura de CPF com dígito válido no repositório inteiro` | VG-12 | ANCORA, regra do VIGIA | 2026-12-11 | Abrir; **entra depois de F-APP-8 e F-API-6** | **seção 4.2** |

Contagem conferida (rodada 15): 12 + 14 + 2 + 1 = **29**; menos F-API-5 e F-API-8 (Depois) = **27 para abrir**. Na rodada 10 eram 28 e 26; o F-API-10 do `historicoOs` entrou e o CPF passou de F-API-10 para F-API-12 (D-PO-20).
Dos 27, **1 espera a F18** (F-API-10), **5 nascem bloqueados por decisão da pessoa** (F-API-4, F-APP-7, F-API-12, F-API-11, F-APP-12) e **1 precisa de aparelho** (F-APP-4).

## 3. O que não abrir agora, e por quê

- **F-API-5** (`erros[]` no 409 de cliente): muda contrato e não afeta o balcão. Precisa de ADR novo antes do código.
- **F-API-8** (import-control): proteção para o futuro, sem efeito para quem usa.
- **Histórico de OS no detalhe do veículo**: não espera a F06a (a F06a só lista OS e não preenche o `historicoOs`, ARQ-25). É o card **F-API-10**, feature nova e não correção, que se abre agora e começa depois da F18. Texto na seção 4.4.

## 4. Gherkin que faltava

### 4.1 F-API-9: recusar token de usuário inativo, inexistente ou de outro emissor

Como responsável pela oficina, quero que o token de um funcionário desligado deixe de valer na hora, para que o cadastro de clientes
(CPF, telefone, endereço) não fique aberto por até 7 dias depois do desligamento.
Dado pessoal tocado: nome, CPF, telefone, e-mail e endereço do cliente, protegidos pela autenticação. Nenhum dado novo é coletado.
Base legal e retenção: as da política de dados do cliente (proposta P1, ver F-DOC-2). Dependência: ADR-004 atualizado (CARTOGRAFO).

```gherkin
Cenário: usuário desativado perde o acesso
  Dado um funcionário que fez login e tem um token válido
  E esse usuário foi desativado no banco
  Quando ele envia o token em GET /api/v1/clientes/{id}
  Então a resposta é 401 no formato de erro do ADR-011
  E o corpo não traz nome, CPF, telefone, e-mail nem endereço de cliente

Cenário: sub de usuário que não existe
  Dado um token assinado com o segredo correto e sub de um usuário inexistente
  Quando ele é enviado em qualquer endpoint de Clientes ou Veículos
  Então a resposta é 401

Cenário: emissor errado ou ausente
  Dado um token com iss "outro-ambiente"
  Quando ele é enviado em GET /api/v1/clientes
  Então a resposta é 401
  E o mesmo vale para um token sem iss

Cenário: usuário ativo segue funcionando
  Dado um funcionário ativo com token válido
  Quando ele chama GET /api/v1/clientes
  Então a resposta é 200

Cenário: log sem dado pessoal
  Dado qualquer um dos 401 acima
  Quando leio o log da aplicação
  Então ele não contém o token, a senha nem dado de cliente
```

Fora: a tolerância de 60 s do vencimento (é da F-API-3; se a F-API-9 montar o validador, usa 5 s e documenta no ADR-004).
Até a entrega: quem desliga um funcionário troca o `JWT_SECRET`, o que derruba todos os tokens (procedimento a entrar na P2).
Tamanho: toca `JwtConfig`, `AuthService` (constante do emissor) e o repositório de usuários. Se o ESPRESSO estimar mais de 3 dias, quebrar em "usuário inativo" primeiro e "emissor" depois.

### 4.2 F-CI-1: varredura de CPF com dígito válido no repositório inteiro

Como controladora dos dados, quero que o CI barre CPF com dígito verificador válido em arquivo versionado, para que um número que pode ser de pessoa real não volte ao repositório.
Dado pessoal tocado: nenhum coletado; a varredura **não imprime** o número encontrado.

```gherkin
Cenário: CPF válido plantado
  Dado um arquivo de teste com um CPF de dígito verificador válido fora da lista de exceções
  Quando o job de varredura roda
  Então o job falha
  E a saída mostra arquivo e linha, mas só o CPF mascarado

Cenário: exemplo inválido passa
  Dado um arquivo com o CPF 123.456.789-00
  Quando o job roda
  Então o job passa

Cenário: gerador marcado como fictício
  Dado o gerador cpfFicticio e o teste do validador, ambos marcados como fictícios
  Quando o job roda
  Então eles não são reportados
  E um terceiro arquivo com a mesma marca é reportado, porque a exceção é por caminho e não por texto

Cenário: abrangência
  Dado os diretórios apps, docs e .github
  Quando o job roda
  Então ele lê os três, incluindo documentos Markdown e scripts de sondagem

Cenário: limite conhecido
  Dado uma captura PNG com CPF
  Então o job não a lê, e isso está dito na saída ou no README do job
```

Ordem: entra **depois** de F-APP-8 e F-API-6. Hoje a varredura acha 43 ocorrências em 18 arquivos (reconferido em 2026-11-26); sem a limpeza o job nasce vermelho.
Fora: reescrever o histórico do git. Origem: VG-12; a parte do teste do PRD da F26 já foi corrigida em `2821b70`.

### 4.3 F-APP-14: o formulário de veículo não guarda CPF nem endereço do cliente

Como atendente, quero que o app guarde só o nome do cliente ao cadastrar um veículo, para não manter CPF e endereço em memória sem necessidade (LGPD art. 6, III).
Dado pessoal tocado: CPF e endereço do cliente, hoje em memória da tela. Finalidade do que fica: mostrar o nome do dono no formulário. Retenção: só enquanto a tela está aberta.

```gherkin
Cenário: estado reduzido
  Dado o formulário de novo veículo aberto para um cliente
  Quando o hook carrega o cliente
  Então o estado do hook tem o nome e não tem as chaves cpf nem endereco

Cenário: nome continua na tela
  Dado o mesmo formulário
  Então o nome do dono aparece como antes

Cenário: erro ao carregar
  Dado a API indisponível ao carregar o cliente
  Então a tela mostra o erro com a ação "Tentar novamente", como na F26
```

Ressalva do VIGIA: a resposta do `GET /clientes/{id}` ainda leva o CPF pela rede até a tela. Um endpoint só para o nome seria desproporcional, e a decisão fica aceita.

### 4.4 F-API-10: preencher o historicoOs do detalhe do veículo (rodada 15)

Texto de origem: `docs/architecture/F45-conformidade-adr-clientes-veiculos.md`, seção 10.5 (CARTOGRAFO). Aqui só o que o painel precisa.
Como atendente, quero ver as OS do veículo na tela de detalhe, para saber o histórico antes de abrir uma nova. Dono ESPRESSO. Depende da F18.
Dado pessoal tocado: nenhum novo. O item traz `id`, `status` e `valorTotal`, sem nome nem documento do cliente.
Fora: mudar o formato do item, paginar (o tema volta acima de 50 itens por veículo) e a tela, que já mostra o bloco.

```gherkin
Cenário: histórico da mais recente para a mais antiga
  Dado um veículo com duas OS de datas de abertura diferentes
  Quando chamo GET /api/v1/veiculos/{id}
  Então historicoOs tem dois itens com id, status e valorTotal
  E o primeiro é a OS de abertura mais recente
Cenário: veículo sem OS
  Dado um veículo sem OS
  Então historicoOs está presente e vazio, e não nulo
Cenário: OS de outro veículo do mesmo cliente não aparece
  Dado dois veículos do mesmo cliente, cada um com uma OS
  Quando consulto o primeiro
  Então só a OS dele aparece
Cenário: sem N+1
  Dado um veículo com 20 OS
  Então o detalhe faz uma consulta de OS, e não 20
```

## 5. Premissas e dúvidas em aberto

Premissas
1. Os prazos valem a partir de 2026-11-26 e a pessoa pode trocá-los.
2. A numeração fica como está, com F-APP-13 sem uso; renumerar mudaria referências em vários documentos.
3. O card F-API-11 / F-APP-12 usa o texto que o CARTOGRAFO escreveu na seção 8.5, sem alteração.

Dúvidas em aberto
1. A pessoa aceita o renome para F-API-11 (R-2)? Sem resposta, F-API-9 fica só com o card do token.
2. A pessoa abre os 27 cards no painel (rodada 15; antes eram 26) até 2026-12-02? Sem acesso ao painel, não consigo.
3. F-CI-1 entra já ou só depois de F-APP-8 e F-API-6? Recomendo depois.
