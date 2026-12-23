# Registro — critérios da F05 redistribuídos (7 a 29)

- Autora: BUSSOLA (Product Owner)
- Data: 2026-12-23 (**revisão 5 do registro**, junto do PRD revisão 7; a revisão 4 era de 2026-12-22, a 3 de 2026-11-30, a 2 de 2026-11-26 e a 1 de 2026-11-25)
- Origem: card F05 (29 critérios, 10 tarefas), cortado para `GET /api/v1/servicos` por instrução do comandante e pela revisão humana.
- PRD que ficou na F05a: `docs/product/F05a-servicos-listar.md` (critérios 1 a 6).
- Estado: **registro de produto, sem código nem teste nesta etapa.** Os destinos F11, F12, F14, F15, F16 e F17 estão `Bloqueada` ou `Pronta` no panorama; F11, F12, F14, F15 e F16 **não têm PRD próprio** no repositório (a F17 tem, no ramo `docs/f17-bussola-prd-pecas-listar`). Este documento é o que impede os critérios de ficarem órfãos.

> **O que mudou na revisão 5 (23/12), após a revisão humana de 23/12 às 07:50.** Corte mantido: 9 e 10 na F12; 17 a 19 na F15 e F16; 20 a 29 na F16; 5 e 14 só na parte de movimentações (F16). Esses critérios foram aceitos como atendidos na F05a **sem evidência de execução**: a prova é dos cartões donos. O que cada dono deve provar, com as palavras da revisão, está na seção 2A (abaixo). Se F12, F15 e F16 não entrarem nesta rodada, **mover os cartões**. Não alterei o texto dos critérios da seção 2; a seção 2A só acrescenta.
>
> **O que mudou na revisão 4 (22/12), após a revisão humana de 22/12 às 15:06.** Os comentários dos critérios 10, 19 e 29 chegaram ao cartão da F05a, mas **os três critérios são de outras features** (corte mantido pela pessoa: 9 e 10 da F12, 17 a 19 da F15 e F16, 20 a 29 da F16). Não os reabri na F05a: cada comentário foi anexado ao critério do dono, abaixo, em "Acréscimo da revisão humana de 22/12". O critério 5 ficou na F05a (PRD, seção 7). Se F15 e F16 não entrarem nesta rodada, a pessoa pediu **mover o cartão em vez de reprovar a F05a**.
>
> **O que mudou na revisão 3 (30/11).** A **D4 do card (nome de serviço único) está fechada** e a regra entrou nos critérios 7 a 9 (seção 2, bloco "Regra de unicidade do nome de serviço") e na seção 3. F11 e F12 deixam de se contradizer: **todos os serviços, ativos e inativos, contam**. Fonte e custo no próprio bloco.
>
> **O que mudou na revisão 2.** (1) Cada critério agora traz o **texto completo do card**, para o card poder ser cortado sem perda. (2) D2 e D3 do card foram **respondidas** (seção 3). (3) Dois achados mudam a ordem entre F14 e F16: a F14 precisa gravar movimentação se a D3 for "sim", e a `movimentacoes_estoque` da V2 não tem coluna de usuário nem de data (seção 5).

## 1. Regras de leitura

- O **ID** (`US-SRV-07` etc.) não muda. Quem herda o critério usa o mesmo ID, para o teste rastrear até aqui.
- O texto em citação é **o do card, sem alteração**. Quem herda pode quebrá-lo em cenários menores, mantendo o ID e acrescentando letra (07a, 07b).
- "O destino deve provar" é o que a revisão humana pediu para cada critério, mais a borda que o texto deixava solta.
- Todo destino que expõe endpoint repete o cenário de **401** (US-SRV-05 está aberto fora de `GET /servicos`) e usa erro no formato do handler global.
- Premissa e dúvida usam os números do card (P1 a P9, D1 a D5). A seção 3 diz para onde cada uma foi.
- Tamanho (INVEST): cada destino é uma história de até 3 dias. Se uma passar disso, a própria feature quebra e avisa o PRUMO.

## 2. Critérios 7 a 29

### Serviços: escrita (F11 e F12)

**Critério 7 · US-SRV-07 · dono F11**
> Cenário criação de serviço com sucesso: Dado nome, valor padrão de mão de obra e tempo estimado em horas decimais (ex: 1.5) válidos, Quando chamo POST /api/v1/servicos, Então a API responde 201 com o serviço ativo e o id gerado

Provar: hoje o POST responde 405; a F11 troca por 201. Corpo traz `ativo=true` e `id`. Herda a regra de unicidade do nome (cenários US-SRV-07a a 07c, abaixo).

**Critério 8 · US-SRV-08 · dono F11**
> Cenário criação de serviço com dado inválido: Dado nome em branco, valor padrão negativo ou tempo estimado menor ou igual a zero, Quando chamo POST /api/v1/servicos, Então a API responde 400 com a mensagem de validação em português por campo e nada é gravado

Provar: um caso por campo, mensagem em português por campo, e contagem de linhas antes e depois (nada gravado). Nome só de espaços (inclusive NBSP) é 400 por campo, não 409. Herda a regra de unicidade do nome.

**Critério 9 · US-SRV-09 · dono F12**
> Cenário edição de serviço: Dado um serviço existente e dados válidos, Quando chamo PUT /api/v1/servicos/{id}, Então a API responde 200 com os dados atualizados, e com id inexistente responde 404

Provar: 200 com dados novos; **id inexistente responde 404**. Herda a regra de unicidade do nome (cenários US-SRV-09a a 09c, abaixo).

**Critério 10 · US-SRV-10 · dono F12**
> Cenário inativação de serviço: Dado um serviço ativo usado em OS, Quando chamo PUT /api/v1/servicos/{id} com ativo=false, Então ele deixa de aparecer em GET /api/v1/servicos?ativo=true e as OS existentes mantêm o valor congelado

Provar: o serviço some do filtro de ativos **e a OS antiga mantém o valor congelado** (ler o valor da junção antes e depois da inativação). Premissa 3. Depende de existir OS com serviço (Sprint 04): se ainda não existir, a F12 prova com linha inserida na junção e diz isso. Como a F05a fixou `ativo` em só `true` e `false`, o `PUT` com `ativo` fora de booleano também responde 400 (a F12 escreve o cenário).

**Acréscimo da revisão humana de 22/12 (dono F12).** (a) Anexar o **curl real** do `PUT` com `ativo=false`, mostrando o serviço sumindo de `GET /servicos?ativo=true` e continuando em `GET /servicos` sem filtro; se a API não puder subir, registrar que a evidência é o IT por MockMvc e **por que** ela não subiu. (b) Escrever no critério que **o valor congelado na OS só é testável na Sprint 04**, porque não existe OS com serviço antes disso. Destino rastreado: **F19** (OS detalhe com itens de serviço de valor congelado) herda a prova "inativar o serviço não muda o valor da junção". Até a F19, a F12 prova só o desaparecimento do filtro, e o trecho do valor congelado fica **declarado como não provado**, não como passado. Estado que conferi por Git: o `CatalogoFluxosCriticosIT` (commit `4c43e45`, fora desta branch) tem o teste do desaparecimento por MockMvc; **não vi curl real e não executei o teste**.

#### Regra de unicidade do nome de serviço (D4 do card, **fechada em 27/11**)

**Decisão.** O nome de serviço é **único entre todos os serviços, ativos e inativos**. Dois nomes são o mesmo quando são iguais sem diferenciar caixa, acento e espaços nas pontas (`Troca de oleo`, `Troca de óleo` e `TROCA DE ÓLEO ` são um serviço só). Violação responde **409**, identificando o campo `nome`; nada é gravado. Vale para criar (F11) e para renomear (F12). **Ativar nunca conflita**, porque o nome já era único. O nome de serviço inativo continua reservado: para voltar a usá-lo, reativa-se o serviço antigo.

**Por que "todos" e não "só ativos".** A F11 dizia "ativos e inativos" (premissa 3) e a F12 dizia "só ativos" (dúvida 1): a contradição bloqueava a F11. Escolhi "todos" porque (1) a lista de serviços mostra inativos quando não há filtro, e dois "Alinhamento", um ativo e outro inativo, não se distinguem para quem monta a OS; (2) com "só ativos", reativar um serviço poderia conflitar com outro ativo de mesmo nome, e a F12 teria de tratar 409 também na ativação; (3) o histórico por nome em relatório de faturamento fica sem ambiguidade. **Custo:** um serviço inativo segura o nome; quem quiser reaproveitá-lo reativa o antigo ou o renomeia. Se a oficina quiser o contrário, a mudança é ADR novo mais migration nova (índice só de ativos), não ajuste de texto.

**Fonte (o que li e o que não li).** Li o ADR-048 no ramo `docs/f11-cartografo-adr048-aceite-e-integracao` (`status: aceito`): a pessoa dona do produto aceitou na revisão humana de 27/11 (22:23), e o ADR diz que a dúvida 1 da F12 fecha em "todos", "confirmada pela BUSSOLA em 27/11". **Não perguntei de novo à pessoa nesta rodada** e não tenho o texto do cartão da F12, onde a contradição estava escrita. Quem edita o cartão corrige o trecho "só ativos" (PRD da F05a, seção 12). Se a pessoa discordar, esta decisão reabre.

```gherkin
Cenário: US-SRV-07a criar com nome já usado, sem diferenciar caixa nem acento
  Dado o serviço ativo "Troca de Óleo"
  Quando chamo POST /api/v1/servicos com nome "troca de oleo" e demais campos válidos
  Então a API responde 409 identificando o campo nome
  E nenhuma linha nova é gravada
  E o corpo de erro não repete o nome enviado

Cenário: US-SRV-07b criar com nome de serviço inativo
  Dado o serviço inativo "Freio"
  Quando chamo POST /api/v1/servicos com nome "FREIO"
  Então a API responde 409 identificando o campo nome

Cenário: US-SRV-07c duas criações simultâneas com nomes equivalentes
  Dado que não existe o serviço "Balanceamento"
  Quando duas requisições POST, com "Balanceamento" e "BALANCEAMENTO", chegam ao mesmo tempo
  Então uma responde 201 e a outra 409
  E existe exatamente 1 serviço com esse nome

Cenário: US-SRV-09a renomear para o nome de outro serviço, ativo ou inativo
  Dado os serviços "Alinhamento" (ativo) e "Freio" (inativo)
  Quando chamo PUT /api/v1/servicos/{id de Alinhamento} com nome "freio"
  Então a API responde 409 identificando o campo nome
  E o nome de "Alinhamento" continua o mesmo

Cenário: US-SRV-09b PUT que mantém o próprio nome não conflita
  Dado o serviço "Alinhamento"
  Quando chamo PUT /api/v1/servicos/{id} com nome "ALINHAMENTO" e outro valor de mão de obra
  Então a API responde 200 com os dados atualizados

Cenário: US-SRV-09c ativar serviço nunca conflita
  Dado o serviço inativo "Freio"
  Quando chamo PUT /api/v1/servicos/{id} com ativo true e o mesmo nome
  Então a API responde 200
  E o serviço volta a aparecer em GET /api/v1/servicos?ativo=true
```

Para quem herda: o 409 e o corpo de erro seguem os ADR-041, 048 e 051 (código `SERVICO_NOME_DUPLICADO`). O número da migration (V12 hoje, pelo ADR-048) é decisão do CARTOGRAFO e do PRUMO; o PRD não o fixa. A pré-checagem de nomes repetidos em banco persistente é da F11, antes do deploy.

### Peças: lista, criação, edição (F17, F14 e F15)

**Critério 11 · US-PEC-01 · dono F17**
> Cenário busca de peça com resultado: Dado peças com nomes e códigos distintos, Quando chamo GET /api/v1/pecas?q= com um trecho do nome ou do código, Então a API responde 200 com as peças correspondentes, ordenadas por nome, paginadas como em US-SRV-03

Provar: busca por nome **e** por código, sem diferenciar caixa; paginação com o contrato do ADR-032 e do ADR-040 (`itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`; próxima página derivada de `pagina + 1 < totalPaginas`). Herda P1, P5.

**Critério 12 · US-PEC-02 · dono F17**
> Cenário busca de peça sem resultado: Dado um termo que não corresponde a nenhuma peça, Quando chamo GET /api/v1/pecas?q= com ele, Então a API responde 200 com lista vazia e total 0

Provar: igual ao US-SRV-02, sobre peças. Herda P1.

**Critério 13 · US-PEC-03 · dono F17**
> Cenário alerta de estoque mínimo e borda: Dado uma peça com estoque mínimo 5, Quando a quantidade é 6, 5 e 4, Então estoqueBaixo é false, true e true respectivamente, e a resposta traz quantidade e estoque mínimo para o front escrever o alerta em texto

Provar: **os três pontos de borda** (6, 5, 4 com mínimo 5), um caso cada. A resposta traz `quantidade` e `estoqueMinimo` em número, para o front escrever o alerta em texto, sem depender de cor. Herda D2 (respondida, seção 3).

**Critério 14 · US-PEC-04 · dono F14**
> Cenário criação de peça com sucesso: Dado nome, código único, custo, preço de venda, quantidade inicial e estoque mínimo válidos, Quando chamo POST /api/v1/pecas, Então a API responde 201 com a quantidade inicial como estoque atual e o histórico mostra uma ENTRADA com motivo "Estoque inicial"

Provar: 201 com a quantidade inicial como estoque **e** uma linha ENTRADA "Estoque inicial" na mesma transação da criação (D3 respondida: sim; seção 3). Peça criada com quantidade inicial 0 **não** gera movimentação (seção 3, D3). Herda P7.

**Critério 15 · US-PEC-05 · dono F14**
> Cenário criação de peça com código duplicado: Dado um código já cadastrado (ignorando maiúsculas e espaços nas pontas), Quando chamo POST /api/v1/pecas, Então a API responde 409 identificando o campo código e nada é gravado

Provar: 409 com o campo `codigo` no erro e nada gravado. **Atenção à colisão de acento em `uq_pecas_codigo`**: com a collation `utf8mb4_0900_ai_ci` (V10, ADR-036), `ç` e `c` passam a ser o mesmo código, e o `CONVERT` falha se já houver dois códigos assim. Apontado pelo CARTOGRAFO; a F14 decide e prova com um caso de código que só difere no acento. Herda P4.

**Critério 16 · US-PEC-06 · dono F14**
> Cenário criação de peça com dado inválido: Dado custo, preço de venda, quantidade inicial ou estoque mínimo negativos, ou nome ou código em branco, Quando chamo POST /api/v1/pecas, Então a API responde 400 com a mensagem de validação por campo

Provar: 400 com **mensagem de validação por campo, em português**; um caso por campo.

**Critério 17 · US-PEC-07 · dono F15**
> Cenário edição de peça sem alterar estoque: Dado uma peça existente e dados válidos, Quando chamo PUT /api/v1/pecas/{id}, Então nome, custo, preço de venda e estoque mínimo são atualizados e a quantidade em estoque permanece igual

Provar: o teste lê a quantidade antes e depois e **prova que não mudou**. Herda P2.

**Critério 18 · US-PEC-08 · dono F15**
> Cenário edição tentando alterar quantidade ou código: Dado um corpo de PUT /api/v1/pecas/{id} contendo quantidade ou código, Quando envio a requisição, Então a API responde 400 e nada é alterado

Provar: **dois testes**, um com `quantidade` no corpo e outro com `codigo`; ambos 400 e nada alterado (ler a peça depois). Herda P2, P4.

**Critério 19 · US-PEC-09 · dono F15 (PUT) e F16 (movimentação)**
> Cenário peça inexistente: Dado um id que não existe, Quando chamo PUT /api/v1/pecas/{id} ou os endpoints de movimentação dessa peça, Então a API responde 404

Provar: **teste dividido**: o 404 do `PUT` na F15; o 404 de `POST` e `GET /api/v1/pecas/{id}/movimentacoes` na F16. Sem token, 401 antes do 404.

**Acréscimo da revisão humana de 22/12 (donos F15 e F16).** A prova passa a ser **um IT por rota**: `PUT /pecas/{id}` (F15), `GET /pecas/{id}/movimentacoes` e `POST /pecas/{id}/movimentacoes` (F16), cada um com **404 e `codigo` `PECA_NAO_ENCONTRADA`** e uma **peça existente como contraponto** (a mesma rota com id válido não dá 404). Hoje GET e POST de movimentação dividem o mesmo teste (US-CAT-38); separar para que a falha de uma rota não esconda a outra.

### Movimentação de estoque (F16)

**Critério 20 · US-EST-01 · dono F16**
> Cenário movimentação de entrada: Dado uma peça com quantidade 10, Quando chamo POST /api/v1/pecas/{id}/movimentacoes com ENTRADA, quantidade 5 e motivo, Então a API responde 201, a quantidade passa a 15 e o histórico registra usuário, data, tipo, quantidade e motivo

Provar: saldo final 15 **e** o histórico com usuário, data, tipo, quantidade e motivo. Herda P8.

**Critério 21 · US-EST-02 · dono F16**
> Cenário movimentação de saída: Dado uma peça com quantidade 10, Quando registro uma SAIDA de 4 com motivo, Então a quantidade passa a 6 e, se ficar igual ou abaixo do estoque mínimo, a peça passa a vir com estoqueBaixo=true na lista

Provar: **borda: quantidade final igual ao estoque mínimo vira `estoqueBaixo=true`** (consulta `GET /pecas` depois da saída). Herda D2.

**Critério 22 · US-EST-03 · dono F16**
> Cenário saída com estoque insuficiente: Dado uma peça com quantidade 3, Quando registro uma SAIDA de 4, Então a API responde 400, a quantidade continua 3 e nenhuma movimentação é gravada

Provar: **nada é gravado**: a quantidade continua 3 e o histórico não ganha linha.

**Critério 23 · US-EST-04 · dono F16**
> Cenário ajuste de estoque: Dado uma peça com quantidade 10, Quando registro um AJUSTE com quantidade final 8 e motivo, Então a quantidade passa a 8 e o histórico guarda a diferença de -2

Provar: **delta negativo** (saldo 10, contagem 8, delta -2 no histórico). Cobrir também delta positivo e delta zero. O card só descreve o -2; **peço à F16 que decida se `delta 0` é aceito ou 400 e escreva no PRD dela. Não decidi.** Herda P6. Pergunta de modelo para a F16 e o CARTOGRAFO: `quantidade` guarda o delta com sinal no AJUSTE e o valor positivo em ENTRADA e SAIDA? A coluna `INT` do `overview.md` comporta os dois.

**Critério 24 · US-EST-05 · dono F16**
> Cenário movimentação sem motivo: Dado motivo ausente, vazio ou só com espaços, Quando tento registrar qualquer movimentação, Então a API responde 400 com validação de campo obrigatório e nada é gravado

Provar: **três casos separados** (ausente, vazio, só espaços). Nada gravado. Atenção: `motivo` na V2 é `VARCHAR(255) NULL`; a obrigatoriedade hoje só pode vir da aplicação.

**Critério 25 · US-EST-06 · dono F16**
> Cenário quantidade ou tipo inválido: Dado quantidade zero ou negativa em ENTRADA ou SAIDA, ou um tipo fora de ENTRADA, SAIDA e AJUSTE, Quando tento registrar, Então a API responde 400 com a mensagem por campo

Provar: **quantidade zero, negativa e tipo fora do enum**, mensagem por campo. Tipo inválido não pode virar 500.

**Critério 26 · US-EST-07 · dono F16**
> Cenário saídas simultâneas: Dado uma peça com quantidade 5 e duas SAIDA de 3 enviadas ao mesmo tempo, Quando ambas são processadas, Então só uma é aceita, a outra responde 400 e a quantidade final é 2, nunca negativa

Provar: **teste de concorrência com Testcontainers** (MySQL real, duas requisições ao mesmo tempo); saldo final **2, nunca negativo**; repetir o bastante para não depender de sorte (a F10 usou 100 rodadas, ver `F10-evidencia-corrida-100-rodadas.md`).

**Critério 27 · US-EST-08 · dono F16**
> Cenário usuário responsável vindo do token: Dado um corpo de movimentação que tente informar outro usuário, Quando registro a movimentação, Então o usuário gravado é o do token JWT e o campo do corpo é ignorado

Provar: o teste **manda outro usuário no corpo** e prova que o gravado é o do token. Herda P8.

**Critério 28 · US-EST-09 · dono F16**
> Cenário histórico por peça: Dado uma peça com movimentações, Quando chamo GET /api/v1/pecas/{id}/movimentacoes, Então recebo as movimentações paginadas da mais recente para a mais antiga, com tipo, quantidade, motivo, usuário e data

Provar: **ordem do mais recente ao mais antigo** e paginação (intermediária, última, além do fim), com o contrato do ADR-040. Herda P5. O "usuário" na resposta é dado pessoal; o que sai (id, nome, e-mail) depende da D5 (seção 3), e a F16 não implementa a resposta antes dela.

**Critério 29 · US-EST-10 · dono F16**
> Cenário histórico vazio e dado pessoal em log: Dado uma peça sem movimentações, Quando abro o histórico, Então a API responde 200 com lista vazia; e em qualquer log da operação o e-mail do usuário aparece mascarado

Provar: 200 vazio; e **prova da máscara do e-mail com log real capturado, não por inspeção do código**. Junto vão o registro LGPD e a retenção permanente (seção 3). Herda P9, D1, D5. A tarefa 10 do card (máscara) é desta feature.

**Acréscimo da revisão humana de 22/12 (dono F16), com recomendação do VIGIA, a confirmar pela pessoa: opção A.** Reescrever o critério para: *"Dado uma peça sem movimentações, Quando abro o histórico, Então a API responde 200 com lista vazia; e nenhum log da operação (registrar e listar, inclusive respostas 4xx e 5xx) contém e-mail nem nome do usuário"*. Motivo: o VIGIA leu o código do commit `c13343a` e os logs só levam `usuarioId`, tipo, quantidade e `pecaId`; **não existe linha com e-mail para mascarar**. A opção B (anexar linha com e-mail mascarado) obrigaria a **criar** um log com dado pessoal só para provar o critério, contra a coleta mínima. A resposta do histórico traz só `id` e `nome` do usuário, sem e-mail (o IT confere `$.usuario.email` ausente). **Falta para a prova:** o US-CAT-45 captura a saída só para SAIDA seguida de histórico; é preciso um IT que capture a saída do **histórico vazio**, de **peça inexistente (404)** e de **`size=0` (400)** e aplique `doesNotContain` para e-mail e nome. Suposição do VIGIA, não verificada: nenhum appender ou access log externo ao repositório em produção. **A tarefa 10 fecha por esta decisão** ("mascarar" vira "não logar"); a F16 só a marca depois que o IT existir e passar. Isto altera o texto do critério 29 do cartão, então depende do aceite da pessoa.

## 2A. Acréscimos da revisão humana de 23/12, por dono

Regra: o texto do critério (seção 2) não muda. Cada dono herda o que está abaixo, no mesmo ID. "Hoje" é o que li no Git em `HEAD` (`3e21dd7`); **não executei nenhum teste**.

### F12 (serviços, editar e inativar)

- **US-SRV-09 (critério 9).** Trazer o commit `4f2eed3` (`feat(api): editar e inativar servico via PUT /api/v1/servicos/{id}`; existe no repositório, **não testei se entra sem conflito**, a revisão diz que sim). Provar com IT: **200 com os dados atualizados** e **404 `SERVICO_NAO_ENCONTRADA`**, com um serviço existente como contraponto. Hoje o `ServicoController` não tem `@PutMapping`.
- **US-SRV-10 (critério 10).** Anexar o **curl real** do `PUT` com `ativo=false`: o serviço some de `GET /servicos?ativo=true` e continua em `GET /servicos` sem filtro. Se a prova for só MockMvc, **registrar por que**. O **valor congelado na OS só é testável na Sprint 04** (destino **F19**): até lá a F12 declara esse trecho como **não provado**.

### F14 (peças, criar) e F15 (peças, editar)

- **US-PEC-04 (critério 14).** A revisão **aceitou como atendido na F05a**: 201 e ENTRADA "Estoque inicial" provados **pelo banco** no `PecaCriarIT`. **Divergência que registro:** pelo corte a criação de peça é da F14, e a F05a não tem POST de peça. Não reabro; a F14 segue dona do texto. **A F16 repete a prova pela API** quando o `GET /pecas/{id}/movimentacoes` existir; até lá fica escrito que a prova é **só pelo banco**.
- **US-PEC-07 (critério 17), F15.** Implementar `PUT /pecas/{id}` (hoje **sem `@PutMapping`**, confirmei no `PecaController`). IT que **lê a peça antes e depois**: nome, custo, preço de venda e estoque mínimo mudam; a quantidade fica igual.
- **US-PEC-08 (critério 18), F15.** **Dois ITs, um por campo:** `PUT` com `quantidade` e `PUT` com `codigo` respondem **400 identificando o campo**, e a peça relida do banco fica inalterada.
- **US-PEC-09 (critério 19), F15 e F16.** **Um IT por rota:** `PUT` na F15; `GET` e `POST` de movimentação na F16, **sem GET e POST no mesmo teste**. Cada um com **404 `PECA_NAO_ENCONTRADA`** e uma peça existente como contraponto.

### F16 (movimentação de estoque)

Cada item é um IT, com Testcontainers onde indicado.

| ID | Critério | O que o IT prova |
|---|---|---|
| US-SRV-05 (parte) | 5 | Acrescentar ao `CatalogoFluxosCriticosIT` o 2xx ou 404 `PECA_NAO_ENCONTRADA` **com token** em `/pecas/{id}/movimentacoes` |
| US-EST-01 | 20 | Peça com 10, ENTRADA de 5 com motivo: 201, quantidade 15, histórico com usuário, data, tipo, quantidade e motivo |
| US-EST-02 | 21 | Peça com 10 e mínimo 6, SAIDA de 4: quantidade 6; em `GET /pecas`, `estoqueBaixo` vira `true`; incluir **caso acima do mínimo com `false`** |
| US-EST-03 | 22 | Peça com 3, SAIDA de 4: 400 `ESTOQUE_INSUFICIENTE`, quantidade continua 3, **contagem de movimentações não muda** |
| US-EST-04 | 23 | Peça com 10, AJUSTE para 8: quantidade 8 e delta **-2**; cobrir também **ajuste para cima, com delta positivo** |
| US-EST-05 | 24 | Motivo obrigatório em **qualquer tipo**; três casos (ausente, vazio, só espaços), cada um com 400 no campo `motivo` e nada gravado |
| US-EST-06 | 25 | Quantidade 0 e negativa em ENTRADA e em SAIDA; tipo fora de ENTRADA, SAIDA e AJUSTE; cada um com 400 por campo e nada gravado |
| US-EST-07 | 26 | Concorrência com Testcontainers: peça com 5, duas SAIDA de 3 em threads simultâneas, **um 201 e um 400 `ESTOQUE_INSUFICIENTE`**, quantidade final 2. **Depende do aceite do ADR-047, ainda proposto** |
| US-EST-08 | 27 | Dois usuários: corpo com usuário diferente do token; o histórico grava o do JWT e ignora o do corpo |
| US-EST-09 | 28 | `GET /pecas/{id}/movimentacoes` paginado, com mais movimentações que o `size`, da mais recente para a mais antiga, com tipo, quantidade, motivo, usuário e data |
| US-EST-10 | 29 | Histórico vazio: 200 e lista vazia. Fechar a tarefa 10 pela decisão entre **opção A** (nenhum log contém e-mail nem nome; IT de captura de log no vazio, no 404 e no 400) e **opção B** (movimentação real com e-mail mascarado na linha de log). **Decisão da pessoa com o VIGIA; ainda não tomada** |

Observações do PO sobre esta tabela:
1. **Aceite da pessoa ainda pendente para o critério 26** (ADR-047) e para a escolha A ou B do critério 29. Não decidi no lugar dela.
2. **Fato novo que li no Git:** a `origin/main` local já traz a PR #91 (`feat/f16-f05g-movimentacao-de-estoque`, commit `dcf2453`, "movimentacao manual e historico de estoque"). **Não li esse código nem rodei seus testes.** A F16 pode já ter parte destes ITs; o PRUMO e o REGENTE confirmam o estado do cartão antes de a F16 repetir trabalho.
3. **D5-LGPD** (desligamento do funcionário) continua aberta e precisa fechar antes da gravação em produção (seção 3).

## 3. Premissas e dúvidas do card, com dono

| Item do card | Assunto | Dono agora | Estado |
|---|---|---|---|
| P1 | Campos de busca (nome do serviço; nome ou código da peça), por trecho, sem diferenciar caixa | F05a (serviço, ampliada para acento) e F17 (peça) | Em uso |
| P2 | Quantidade em estoque só muda por movimentação; `PUT` de peça com quantidade responde 400 | F15 e F16 | A herdar |
| P3 | Inativar serviço não exclui; OS antigas mantêm o valor congelado | F12 | A herdar |
| P4 | Código da peça é definido na criação e não é editável | F14 e F15 | A herdar |
| P5 | Paginação: `size` 20, máximo 100, acima disso 400 | F05a e F17 (ADR-032, ADR-040); F16 no histórico | Em uso |
| P6 | AJUSTE informa a quantidade final; o histórico guarda o delta calculado no service | F16 | A herdar |
| P7 | Quantidade inicial gera ENTRADA "Estoque inicial" | F14 | **Confirmada pela D3 (abaixo)** |
| P8 | Usuário responsável vem do token JWT, nunca do corpo; acessibilidade da tela é da F36 | F16 e F36 | A herdar |
| P9 | Retenção permanente do usuário e do timestamp da movimentação | F16 | Decidida em 12/11/2026 (D1) |
| D1 | Retenção do histórico | F16 | **Resolvida** em 12/11/2026: permanente, sem expurgo |
| D2 | Alerta de estoque mínimo precisa de destaque além da lista? | F17 | **Respondida pela PO, abaixo** |
| D3 | A movimentação inicial automática está correta? | F14 | **Respondida pela PO, abaixo** |
| D4 | O nome do serviço deve ser único? | F11 (e F12 na edição) | **FECHADA em 27/11: único entre ativos e inativos**, sem diferenciar caixa, acento e espaços nas pontas; 409 em criar e renomear; ativar nunca conflita. Texto, motivo e cenários no bloco "Regra de unicidade do nome de serviço" (seção 2). A F12 não pode mais dizer "só ativos". O padrão antigo ("nomes repetidos aceitos") está **revogado**. |
| D5 | Como a retenção permanente convive com a saída de um funcionário? LGPD art. 15, 16 e 18, VI | F16, **mas começa na F14** (ver D3) | **Aberta; fechar antes de qualquer gravação em produção**, não só antes do endpoint de histórico. Padrão adotado: guardar só o id do usuário no histórico e anonimizar nome e e-mail no desligamento; é a opção que menos coleta, mas a decisão é da pessoa com o VIGIA. |

### D2 respondida: o alerta precisa de destaque além do campo?

**Resposta (PO): não agora.** A lista de peças traz só o campo `estoqueBaixo`, mais `quantidade` e `estoqueMinimo` em número. Sem ordenação das peças em alerta no topo e sem filtro "só estoque baixo". A ordem continua por nome (US-PEC-01).

Por quê: (1) a oficina não pediu o filtro; o PRD da F17 já o deixa no backlog sem dono e depende da pergunta ao cliente sobre o tamanho do catálogo (até ~200 peças, 20 por página e busca atendem; limiar meu, sem medição). (2) Ordenar o alerta no topo quebraria o contrato "ordenado por nome" do critério 11 e misturaria duas ordens na paginação. (3) O destaque visual (texto "Estoque baixo", ícone, não só cor) é da F36; a API já entrega o dado. **Gatilho para rever:** catálogo acima de ~200 peças ou pedido explícito da oficina. Se vier, entra como parâmetro opcional `estoqueBaixo=true` com a mesma regra estrita de valor do `ativo` da F05a.

### D3 respondida: a quantidade inicial gera movimentação?

**Resposta (PO): sim.** `POST /api/v1/pecas` com quantidade inicial maior que zero grava, na mesma transação, uma ENTRADA com motivo "Estoque inicial".

Por quê: sem isso, a soma do histórico não fecha com o saldo da peça e a auditoria nasce com buraco. Consequências que a F14 e a F16 herdam:
1. **Quantidade inicial 0 não gera movimentação**, porque ENTRADA de 0 é inválida pelo US-EST-06. Decisão minha; a F14 escreve o cenário.
2. **O usuário gravado é o do token** de quem criou a peça (P8).
3. **A F14 passa a gravar `MovimentacaoEstoque`.** Hoje a tarefa de migration, entidade e enum da movimentação está na F16, e a F16 depende da F14. A F14 não pode esperar a F16. **Proposta:** migration, entidade e enum de tipo (STRING) passam a ser da **F14**; a F16 reaproveita e acrescenta o endpoint, o service atômico e a máscara. O PRUMO ajusta o quadro e o CARTOGRAFO confirma.
4. **O dado pessoal passa a existir já na F14** (usuário em cada movimentação inicial). Por isso a D5 precisa fechar **antes da F14 gravar em produção**.

O card marcava a premissa 7 como "a confirmar"; a resposta é minha, de produto. **A pessoa pode reverter**: se disser "sem histórico", a F14 não grava movimentação e o texto do critério 14 muda.

### Dados pessoais que seguem para a F14 e a F16

- **Dado:** usuário responsável (nome e e-mail do funcionário) e o timestamp da movimentação.
- **Finalidade:** rastreabilidade de quem alterou o estoque.
- **Base legal:** legítimo interesse do controle interno da oficina (LGPD art. 7, IX), acesso restrito ao time interno.
- **Retenção:** sem prazo, histórico permanente (decisão de 12/11/2026, D1). Ressalva: o tratamento do dado pessoal depois do desligamento depende da D5.
- **Logs e ambientes de teste:** pela opção A proposta no critério 29, **nenhum log contém e-mail nem nome do usuário**, provado com log capturado (se a pessoa preferir a opção B, volta a ser "e-mail mascarado"); ambientes de teste sem dado real.
- **Coleta mínima:** gravar só o id do usuário na movimentação e ler nome e e-mail da tabela `usuarios` ao exibir o histórico, para que anonimizar o desligado não exija reescrever o histórico. Decisão da pessoa com o VIGIA (D5).
- Esta etapa não grava nada disso: a F05a não tem movimentação.

## 4. Tarefas 1 a 10 do card, repartidas

| # | Tarefa | F05a | F11 | F12 | F14 | F15 | F16 | F17 |
|---|---|---|---|---|---|---|---|---|
| 1 | Migration e matriz | `servicos.nome` (V9) | — | — | **`movimentacoes_estoque`** (ver seção 5) | — | endpoint sobre a tabela da F14 | `pecas.nome` (V10) |
| 2 | Entidades | `Servico` | — | — | `Peca`, **`MovimentacaoEstoque`, enum STRING** | `Peca` | reaproveita | `Peca` |
| 3 | Repositories | busca por nome | — | — | — | — | consulta do histórico | busca por nome ou código |
| 4 | DTOs e mappers | lista de serviço | request e response de criação | request de edição | request de criação | request de edição | request e response de movimentação | lista de peça |
| 5 | Service de serviços | `listar` | `criar` | `editar`, ativar e inativar | — | — | — | — |
| 6 | Service de peças | — | — | — | criar (409) e ENTRADA inicial | editar sem quantidade | — | listar com `estoqueBaixo` |
| 7 | Service de movimentação, atômico | — | — | — | — | — | **sim** | — |
| 8 | Controllers | `GET` | `POST` | `PUT` | `POST` | `PUT` | `POST` e `GET` | `GET` |
| 9 | Testes | US-SRV-01 a 06 | US-SRV-07, 08 | US-SRV-09, 10 | US-PEC-04 a 06 | US-PEC-07 a 09 | US-PEC-09, US-EST-01 a 10 | US-PEC-01 a 03 |
| 10 | Máscara do e-mail em log | — | — | — | **se a F14 logar o usuário** | — | **sim** | — |

## 5. Ordem, dependências e achados

Ordem de entrega que sigo: **F05a → F11 → F12**, e **F17 → F14 → F15 e F16**; a F36 espera todas e o protótipo F27.

- **F17 depende também da F05a** (usa `Paginacao` e a V9). O card da F17 diz só F00 e F02. O PRUMO já tratou como paralelas com sequência de migration dividida (quadro, revisão 2).
- **F16 depende da F14** (precisa de peça criada) e, para a prova do histórico com `estoqueBaixo`, da F17.
- **Achado 1: a F14 precisa da tabela de movimentação** (D3 = sim). Ver D3, item 3.
- **Achado 2: o schema não tem o que os critérios 20 e 28 pedem.** Li a V2: `movimentacoes_estoque` tem `id`, `peca_id`, `ordem_id`, `tipo` e `motivo` (`NULL`). **Não tem `usuario_id`.** A matriz do `overview.md` lista `quantidade` e `data_movimento` como colunas a acrescentar, mas **não lista o usuário**. A tarefa 1 do card falava só de `quantidade`. Quem fizer a migration da movimentação (F14, pela proposta acima) precisa de `quantidade`, `data_movimento` e `usuario_id` (FK para `usuarios`). Pergunta para CARTOGRAFO e CORRENTE; número da migration: o próximo livre na hora, sem reservar agora.
- **F12 tem dependência fraca da Sprint 04**: provar que a OS antiga mantém o valor congelado pede OS com serviço. Sem ela, a prova é por linha inserida na junção (critério 10).
- **Baixa automática de estoque ao usar peça na OS** continua fora e vai à Sprint 04.
- **Cada destino carrega o 401** do US-SRV-05 no próprio PRD (tabela no PRD da F05a, seção 7).

## 6. O que continua fora de toda a Sprint 03

Relatório de margem (custo contra preço de venda), fornecedor ou compra automática, edição ou estorno de movimentação já registrada, busca por categoria, rotina de expurgo do histórico (a retenção é permanente), telas (F36, depois do protótipo F27).
