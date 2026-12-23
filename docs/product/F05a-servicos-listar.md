# PRD — F05a: Serviços, listar com busca (card F05)

- Prioridade: P1
- Área: **Backend** (o card dizia Full-stack; a tela é da F36)
- Sprint: Sprint 03: Catálogo e Estoque
- Autora: BUSSOLA (Product Owner)
- Data: 2026-12-23 (**revisão 7**, após a revisão humana de 23/12 às 07:50; a revisão 6 era de 2026-12-22, a 5 de 2026-11-30, a 4 de 2026-11-27 e a 3 de 2026-11-26)
- Etapa da rota: **BUSSOLA (1/4)** → CARTOGRAFO → ESPRESSO → CRIVO
- Depende de: F00, F02. Bloqueia: F11, F12, F36 (e, por código, a F17, ver seção 9).
- Estado: **escopo de um endpoint.** Decisões das revisões 3 a 7 fechadas (seção 11); restam dúvidas abertas (seção 6), cada uma com padrão adotado e dono.

> **O que mudou na revisão 7 (23/12), após a revisão humana de 23/12 às 07:50.**
> 1. **Escopo reconfirmado, sem mudança.** A instrução do comandante (F05 só com `GET /api/v1/servicos` e a migration de `servicos.nome`) segue cumprida. O card desta rodada ainda traz os 29 critérios e as 11 tarefas; o texto de corte está na seção 14 e o que saiu, com o dono, na seção 4. **Não devolvi nada para a F05a.**
> 2. **Critério 5: aceito como atendido na F05a** para `servicos` e `pecas` (401 sem token e 200 com token, por `jwt()` simulado; 403 não se aplica). **A parte de movimentações é da F16**: lá, acrescentar ao `CatalogoFluxosCriticosIT` o 2xx ou 404 `PECA_NAO_ENCONTRADA` com token em `/pecas/{id}/movimentacoes`. Li o IT em `HEAD`: já tem `shouldReturnOkWhenServicosHasToken` (linha 66), então a lacuna da revisão 6 está escrita; **não executei**. Texto do critério na seção 7.
> 3. **Critérios 9, 10 e 17 a 29: aceitos como atendidos na F05a por corte, sem evidência de execução.** A prova é dos cartões donos (F12, F15, F16); cada comentário de 23/12 foi anexado ao dono no registro dos critérios, em "Acréscimo da revisão humana de 23/12". Se F12, F15 e F16 não entrarem nesta rodada, **mover os cartões** (pedido da pessoa).
> 4. **Critério 14: aceito como atendido na F05a, com prova só pelo banco** (`PecaCriarIT`). Divergência que registro: o corte coloca a criação de peça na F14. Mantenho a F14 como dona do texto e **a F16 repete a prova pela API** quando o `GET` de movimentações existir.
> 5. **Tarefas do cartão:** abertas 1 a 6, 9, 10 e 11; feitas 7 e 8. Não marco nem desmarco (seção 10). Pelo corte, 6, 7 e 10 não são da F05a.
> 6. **Pendências novas (seção 12, itens 15 a 18):** rebase sobre a `origin/main` com conflito esperado em `docs/architecture/overview.md`; evidência do `verify` vale para `6893f53` e não para o `HEAD`; aceite de ADR-023, 047 e 055; e a D5 do card (LGPD e desligamento), que **não é** a D5 da tabela da seção 6 (Checkstyle).

> **O que mudou na revisão 6 (22/12).**
> 1. **Escopo reconfirmado.** A instrução do comandante (F05 só com `GET /api/v1/servicos` e a migration de `servicos.nome`) já estava cortada nas revisões 4 e 5 e **continua**. O que saiu e para onde foi está na seção 4 e na seção 14, e o texto integral em `docs/product/F05a-criterios-redistribuidos.md` (revisão 4). A pessoa **manteve o corte** na revisão de 22/12: critérios 9 e 10 são da F12, 17 a 19 da F15 e F16, 20 a 29 da F16. Se F15 e F16 não entrarem nesta rodada, **move-se o cartão em vez de reprovar a F05a**.
> 2. **Critério 5 (fica na F05a).** O texto agora exige as três famílias de rota (servicos, pecas, movimentacoes) provadas **no mesmo IT**, o `CatalogoFluxosCriticosIT`: 401 sem token e, com token, 2xx (servicos) ou 2xx e 404 `PECA_NAO_ENCONTRADA` (pecas e movimentacoes). **Falta o 2xx de `GET /servicos` com token nesse IT.** Cenários US-SRV-05b e 05c, seção 7. **403 não se aplica**: não existe permissão por perfil (premissa 10).
> 3. **Critérios 10, 19 e 29 não são da F05a.** Cada comentário da revisão humana foi anexado ao dono (F12, F15 e F16) no registro dos critérios. O 10 pede o curl real do `PUT` e declara que o valor congelado só se prova na Sprint 04 (destino F19). O 19 pede um IT por rota. O 29 recebeu recomendação do VIGIA pela **opção A** ("nenhum log contém e-mail"), **ainda sem aceite da pessoa**.
> 4. **Estado das tarefas do cartão** atualizado na seção 10, conforme a observação da pessoa. Corrigi as notas que diziam "etapa de PRD, sem código": o código existe no repositório; o que eu não fiz foi rodá-lo.
> 5. **Correção de fato:** a premissa 7 dizia que `POST /api/v1/servicos` responde 405. Em `HEAD` (`d6e4e7f`) o `ServicoController` já tem `@PostMapping`. `PUT` ainda **não** existe nesta branch.

> **O que mudou na revisão 5 (30/11).**
> 1. **Unicidade do nome de serviço decidida e registrada nos critérios** (D8, seção 6). F11 e F12 se contradiziam (ativos e inativos contra só ativos). **Vale "todos": nome único entre ativos e inativos, sem caixa, acento e espaços nas pontas; 409 ao criar e ao renomear; ativar nunca conflita.** Os cenários estão em `docs/product/F05a-criterios-redistribuidos.md`, bloco "Regra de unicidade do nome de serviço" (US-SRV-07a a 07c e 09a a 09c), e entram no texto do cartão (seção 14). A decisão vem do aceite do ADR-048 pela pessoa em 27/11; **não a consultei de novo nesta rodada** (ver seção 11).
> 2. **Escopo da F05a conferido contra o comandante:** continua só `GET /api/v1/servicos`. Nada de POST, PUT, peças nem movimentação aqui; a unicidade do nome é regra de escrita e **não muda nenhum cenário US-SRV-01 a 06**.
> 3. **Correção de fato da revisão 4:** eu escrevi que o código "não está na `main`". Pela lista de arquivos da `origin/main` (li com `git ls-tree`, não compilei), ela já tem `V9__adicionar_nome_em_servicos.sql`, `ServicoController`, `ServicoService`, `ServicoRepository`, `Paginacao` e o ADR-032/033. **Os PRDs rev 3, 4 e 5 e o registro dos critérios revisão 3 ainda não estão na `main`**: lá o PRD é a revisão 2 (25/11). Seção 12, item 6.
> 4. A linha da etapa da rota passa a ser 1 de 4 (BUSSOLA, CARTOGRAFO, ESPRESSO, CRIVO), como na rota desta rodada.

> **O que mudou na revisão 4 (27/11).**
> 1. **Corte do cartão registrado** (seção 14): a F05 fica só com `GET /api/v1/servicos` (US-SRV-01 a 06). POST, PUT, peças e movimentação seguem nas features próprias. Texto pronto para colar no cartão.
> 2. **Tarefas 1 a 8 e 10 do cartão:** a revisão humana as apontou como não feitas. Não é lacuna da F05a: o cartão ainda lista a feature inteira. A seção 10 refaz a tabela com **estado por tarefa e dono**, separando o que é da F05a do que foi para outra feature. A tarefa 1 vale só para `servicos.nome`.
> 3. **D2 (aceite dos ADR):** a pessoa aceitou ADR-017, 032, 033, 041 e 042 em 27/11. Falta o CARTOGRAFO gravar o `status` nos arquivos. ADR-045 e 046 seguem **sem aceite**.
> 4. **D5 (Checkstyle e Spotless):** relatado como passando no commit `65cd755` (CRIVO, `verify` em clone limpo). Dado da revisão humana; **não reexecutei**.
> 5. **Achado novo:** `overview.md` no ramo `docs/f05a-pergaminho-servicos-listar` ainda descreve a V9 como "especificada, não escrita", embora `V9__adicionar_nome_em_servicos.sql` exista. A linha da matriz da tarefa 1 precisa fechar (seção 10).
> 6. **D3 (ordem V9, V10, V11)** continua aberta e depende da pessoa.

> **O que mudou na revisão 3.**
> 1. Critério 3: o texto do card é reescrito (seção 7) com a próxima página derivada de `pagina + 1 < totalPaginas`. Campo explícito fica fora.
> 2. Critério 4: **`ativo` aceita só `true` e `false`; `1`, `yes`, `on` e o valor vazio viram 400** (D4). O teste que hoje fixa o comportamento permissivo precisa ser invertido.
> 3. Critério 5: continua **aberto**; listei os endpoints que ainda devem repetir o 401, com dono.
> 4. Critério 6: atendido com o MySQL parado (evidência da revisão humana); **30 s não é aceitável** e entra o cenário US-SRV-06a com limite de 5 s (premissa 12).
> 5. D2 e D3 do card respondidas no registro dos critérios 7 a 29, com achados que mudam a ordem entre F14 e F16.
> 6. O registro dos critérios 7 a 29 agora traz o **texto Gherkin completo** de cada critério, para o card poder ser cortado sem perder nada.

> **Como ler.** Separo o que li do que suponho. Esta etapa é documento: **não rodei código, teste nem curl.** Li, por `git show`, o ramo `docs/f05a-cartografo-adr042-comparacao-nome` (tip `7436ad6`, com os commits da F05a e os ADR-041 e 042 como `proposto`): `ServicoController`, `ServicoListagemIT`, `application.yml`. Li também o `ci-api.yml` da `main`. Os números de curl, as sete variações de token e o tempo de ~30 s do 500 vêm do texto da revisão humana e **não foram reexecutados por mim**.

## 1. Visão e histórias

Quem monta uma ordem de serviço, ou cadastra um serviço novo, precisa achar rápido o serviço do catálogo pelo nome e ver se ele ainda está ativo. Esta feature entrega o **contrato de leitura do catálogo de serviços**, para a F36 (tela), a F11 e a F12 (escrita) e a Sprint 04 (OS) consumirem sem adivinhar campo.

- **H1.** Como **atendente da oficina**, quero buscar serviço por um trecho do nome e ver só os ativos quando eu pedir, para escolher o serviço certo sem rolar o catálogo inteiro.
- **H2.** Como **app mobile (F36)**, quero um contrato de lista estável (campos, página, erro), para montar a tela e os estados vazio, carregando e erro sem ler texto livre.
- **H3.** Como **responsável pela oficina**, quero que a lista exija login e não grave o termo buscado nem token em log, para um vazamento de log não expor quem consultou o quê.
- **H4.** Como **atendente da oficina**, quero que a lista falhe rápido quando o banco estiver fora, para não ficar olhando um indicador de carregamento por meio minuto.

Tamanho (INVEST): migration V9, entidade, repository, DTO, service, controller, uma configuração de limite de espera e os testes de um endpoint de leitura cabem em até 3 dias.

## 2. Escopo

### Dentro
- `GET /api/v1/servicos` com `q` (trecho do nome), `ativo` (opcional, só `true` ou `false`), `page` e `size`, devolvendo `PaginaResponse<ServicoListResponse>`: `itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`. Item: `id`, `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras` (pode ser `null`), `ativo`.
- Migration Flyway **V9** aditiva com `servicos.nome` (`VARCHAR(150) NOT NULL`, `CHECK` de preenchimento, collation `utf8mb4_0900_ai_ci`) e a linha da matriz de reconciliação do `overview.md` (ADR-033). A tarefa 1 vale **só** para `servicos.nome`.
- Reaproveitamento do contrato do ADR-017 por `service.Paginacao` (ADR-032).
- 400, 401 e 500 no formato do handler global (`timestamp`, `status`, `erro`, `mensagem`, `path`; o campo `codigo` do ADR-041 entra se o ADR for aceito).
- **Limite de tempo da falha de banco** (US-SRV-06a): configuração, não código novo. Vale para a API toda.
- Documentação do endpoint no springdoc-openapi, log sem dado pessoal e testes dos critérios US-SRV-01 a 06.

### Fora (explícito)
- **POST e PUT de serviço, ativar e inativar:** F11 e F12.
- **Peças** (lista, criação, edição, alerta de estoque mínimo) e **movimentação de estoque:** F17, F14, F15 e F16.
- **Telas, estados de tela, acessibilidade visual e paridade com o Figma:** F36 (liberada pelo protótipo da F27). Aqui a API só entrega o dado em texto e o `ativo` em booleano.
- **Limite de tempo de requisição no app** (hoje o app só cancela, não tem limite de tempo): F36 e camada de serviço do app, ver seção 11.
- Busca por categoria, descrição ou valor; ordenação escolhida pelo cliente (a ordem é fixa).
- Campo `temProxima` no corpo (exigiria mudar o ADR-017 de todas as listagens).
- Exclusão de serviço (nunca: inativar, na F12).
- Migrations de `pecas.nome` (F17) e de `movimentacoes_estoque` (F14/F16, ver registro de redistribuição).

### Fica para depois (priorização, por valor para quem usa)
1. Criar e editar serviço (F11, F12): sem eles o catálogo só se enche por SQL.
2. Peças e estoque (F17, F14, F15, F16).
3. Tela (F36).
4. Ordenação e filtro por faixa de valor: sem pedido da oficina, fica sem dono.

## 3. Glossário

- **Serviço**: item do catálogo de mão de obra da oficina (ex.: "Troca de Óleo"), com valor padrão e tempo estimado, reaproveitável entre ordens.
- **Valor congelado**: valor gravado na OS no momento da inclusão; mudança posterior no catálogo não o altera. **Não é exercitado nesta feature** (não há OS nem escrita de serviço ainda); a prova é da F12.
- **Ativo**: serviço disponível para novas OS. Inativo continua no banco e nas OS antigas.
- **Envelope de página**: `PaginaResponse` (ADR-017), com os nomes em português acima. Os nomes `content`, `totalElements` e `totalPages` do Spring **não** existem neste JSON.
- **Próxima página**: não é campo. Deriva-se de `pagina + 1 < totalPaginas`.
- **Handler global**: `GlobalExceptionHandler` e `RestAuthenticationEntryPoint`, formato do ADR-011.
- **Falha rápida**: a API desiste de obter conexão com o banco e responde 500 dentro do limite da premissa 12, em vez de esperar o padrão do pool de conexões.

## 4. Reparticionamento (resumo)

| Critérios do card | Assunto | Dono |
|---|---|---|
| 1, 2, 3, 4 (US-SRV-01 a 04) | busca, página, filtro ativo | **F05a** (reescritos na seção 7) |
| 5 (US-SRV-05) | 401 | **F05a para servicos e pecas (aceito em 23/12)**; movimentacoes na **F16** |
| 6 (US-SRV-06) | 500 | **F05a**, atendido com MySQL parado; o tempo da resposta vira US-SRV-06a |
| 7, 8 (US-SRV-07, 08) | POST de serviço, **com 409 de nome repetido (07a a 07c)** | F11 |
| 9, 10 (US-SRV-09, 10) | PUT, inativação, **com 409 ao renomear (09a a 09c)** | F12 |
| 11, 12, 13 (US-PEC-01 a 03) | lista de peças e alerta | F17 |
| 14, 15, 16 (US-PEC-04 a 06) | criar peça | F14 |
| 17, 18 (US-PEC-07, 08) | editar peça | F15 |
| 19 (US-PEC-09) | peça inexistente | F15 (PUT) e F16 (movimentação) |
| 20 a 29 (US-EST-01 a 10) | movimentação | F16 |

Texto completo, o que cada dono deve provar, premissas, dúvidas e as tarefas 1 a 10 repartidas: `docs/product/F05a-criterios-redistribuidos.md`. Os IDs US-SRV-07 a 10 ficam **reservados** nas outras features e não são reutilizados aqui.

## 5. Premissas (numeradas)

1. **Busca**: trecho em `nome`, sem diferenciar maiúsculas de minúsculas **nem acento** (ADR-017, pela collation `utf8mb4_0900_ai_ci` fixada na V9). Isso amplia a premissa 1 do card, que só falava de maiúsculas. A prova em `mysql:8.4` está no ADR-033 (li); a prova pela aplicação é da IT.
2. **Termo literal**: `%` e `_` no `q` são texto, não curinga (`ESCAPE '!'`). `q` ausente, vazio ou só espaços lista sem filtro. `q` com mais de 100 caracteres responde 400. Espaços nas pontas do termo são aparados (ADR-042, `proposto`).
3. **Paginação**: `page` base 0 (padrão 0, mínimo 0), `size` padrão 20, de 1 a 100; fora disso 400, nunca corrigido em silêncio. Página além do fim responde 200 com `itens` vazio e `totalItens` real (ADR-017, O3).
4. **Próxima página é derivada** de `pagina + 1 < totalPaginas`; o contrato não tem campo `temProxima`. **Aceito pela revisão humana de 26/11.** Campo explícito exigiria mudar antes o contrato do ADR-017, para todas as listagens.
5. **Ordem fixa**: `nome` crescente e depois `id`.
6. **`ativo` (decidido na revisão 3)**: ausente lista todos; `true` só ativos; `false` só inativos (sem diferenciar maiúsculas de minúsculas). **Qualquer outro valor presente responde 400** com `Parametro invalido: ativo`: `1`, `0`, `yes`, `no`, `on`, `off`, `abc` e o valor vazio (`ativo=`). Motivo na seção 11.
7. **Dado de teste**: a revisão 5 dizia que o `POST /api/v1/servicos` respondia 405. **Revisão 6: desatualizado.** Em `HEAD` (`d6e4e7f`) o `ServicoController` tem `@PostMapping` (li o arquivo). Seed por SQL ainda serve para montar ativos e inativos sem depender da F11. `PUT` não existe nesta branch.
8. **Linha legada**: serviço criado antes da V9 recebe `nome` provisório `Servico sem nome #<id>` (ADR-033). A tela deve exibi-lo como está; a correção é pela edição (F12).
9. **`tempoEstimadoHoras` pode ser `null`**, porque a coluna é opcional na V2. O campo fica no item porque a F36 precisa dele no card e não é dado pessoal (recomendação do CARTOGRAFO no ADR-032; aguarda aceite).
10. **Perfil**: qualquer usuário autenticado lista, ADMIN ou FUNCIONARIO (briefing).
11. **Erro de parâmetro** usa o handler existente. A mensagem de `ativo` inválido é `Parametro invalido: ativo` (ADR-032), sem acento, como já sai hoje. Texto de interface acentuado e chave i18n ficam na F36; aqui a API não manda chave.
12. **Falha de banco responde em até 5 s** (nova). O número é **escolha minha de produto, sem medição**: uma lista parada por 30 s parece travada para quem está no balcão, e 5 s é o que aceito esperar antes de mostrar o estado de erro. A pessoa pode trocar o valor; o cenário US-SRV-06a muda junto.

## 6. Dúvidas em aberto (numeradas)

| # | Dúvida | Quem decide | Estado e padrão adotado |
|---|---|---|---|
| D1 | A próxima página precisa de **campo explícito**? | — | **FECHADA em 26/11.** Derivado de `pagina + 1 < totalPaginas` (premissa 4). |
| D2 | Aceite do ADR-017, 032, 033, 041 e 042 (a V9, a `Paginacao` e o aparo do nome foram implementados antes do aceite). Aceite de **ADR-045 e 046**. | Pessoa | **Parcialmente fechada em 27/11.** Aceitos: 017, 032, 033, 041, 042 (decisão da pessoa; o CARTOGRAFO grava o `status` nos arquivos, que hoje ainda dizem `proposto`). **Abertos: ADR-045 e 046.** O 046 fixa o pool em 3 s e sustenta a D6. Sem o aceite deles, o PR não faz merge. |
| D3 | Ordem de merge das migrations **V9 (F05a) → V10 (F17) → V11 (F06a, Sprint 04)**. O Flyway sem `outOfOrder` recusa número menor depois de maior. | Pessoa, com PRUMO | **Aberta em 27/11.** Padrão: F05a entra antes da F17; a V9 não troca de número; a V11 só depois das duas. O ADR-045 (sem aceite) reserva as versões do catálogo por trilha. Ver seção 9. |
| D4 | `ativo=1`, `yes` ou `on` são contrato ou 400? | PO | **FECHADA em 26/11: 400.** Premissa 6. O ADR-032 ainda diz o contrário (aceita e "não é contrato"); o CARTOGRAFO corrige o texto. |
| D5 | Checkstyle e Spotless falham no CI. | ESPRESSO | **Fechada em 27/11, por relato.** A revisão humana informa que passam no commit `65cd755` (CRIVO, `verify` em clone limpo). **Eu não executei.** Antes do merge, o CRIVO reanexa a saída de `./mvnw checkstyle:check` e `./mvnw spotless:check` no tip final do ramo. |
| D6 | O limite de 5 s (premissa 12) serve, e cabe no pool usado em carga normal? | Pessoa, CARTOGRAFO e ANCORA | Aberta. Padrão: 5 s no contrato. O commit `7b1a6d1` do ramo limita a espera do pool a 3 s (ADR-046, sem aceite); 3 s fica abaixo do teto de 5 s, então os dois valores convivem. |
| D8 | **Nome de serviço único?** (D4 do card; F11 dizia "ativos e inativos" e F12 dizia "só ativos") | Pessoa (aceite do ADR-048) | **FECHADA em 27/11, registrada em 30/11:** único entre **todos** os serviços, ativos e inativos, sem diferenciar caixa, acento nem espaços nas pontas; 409 em criar e renomear; ativar nunca conflita. Motivo e custo no bloco "Regra de unicidade do nome de serviço" do registro dos critérios. **Não toca a F05a:** a leitura continua listando todos (a V9 não tem índice único); o índice é migration da F11 (ADR-048). |
| D7 | Retenção do log de aplicação, que traz `usuarioId` (pendência P7 da política de dados: proposta de até 90 dias quando houver coletor). | Pessoa e VIGIA | Aberta. Hoje só stdout do contêiner, sem persistência. |

As dúvidas D1 a D5 do **card original** foram redistribuídas. **D2 e D3 do card estão respondidas** no registro dos critérios 7 a 29 (seção 3 dele); D4 (nome único) **está fechada (D8 abaixo)** e é regra de escrita da F11 e da F12; D5 (LGPD e desligamento do funcionário) à F16.

## 7. Critérios de aceitação (Gherkin)

Rota: `GET /api/v1/servicos`. Em todos os cenários com usuário, o token JWT é válido, salvo onde dito o contrário. Formato de erro: `timestamp`, `status`, `erro`, `mensagem`, `path`.

### US-SRV-01 — Busca de serviço (critério 1)

```gherkin
Cenário: US-SRV-01 busca de serviço com resultado
  Dado os serviços "Troca de Óleo", "Alinhamento" e "Balanceamento"
  Quando chamo GET /api/v1/servicos?q=ment
  Então a API responde 200
  E itens contém só "Alinhamento" e "Balanceamento", nessa ordem
  E totalItens é 2

Cenário: US-SRV-01a busca sem diferenciar caixa nem acento
  Dado o serviço "Troca de Óleo"
  Quando chamo GET /api/v1/servicos?q=OLEO e depois ?q=óleo
  Então as duas respostas são 200 e itens contém "Troca de Óleo"

Cenário: US-SRV-01b termo é texto literal e termo em branco não filtra
  Dado os serviços "Troca de Óleo" e "Desconto 10%"
  Quando chamo GET /api/v1/servicos?q=%25
  Então itens contém só "Desconto 10%"
  E ?q=_ não devolve todos os serviços
  E ?q=%20%20 (só espaços) devolve a lista sem filtro

Cenário: US-SRV-01c termo grande demais
  Dado um q com 101 caracteres
  Quando chamo GET /api/v1/servicos?q=<101 caracteres>
  Então a API responde 400 no formato do handler global
  E o corpo de erro não repete o termo enviado
```

### US-SRV-02 — Busca sem resultado (critério 2)

```gherkin
Cenário: US-SRV-02 busca de serviço sem resultado
  Dado um termo que não corresponde a nenhum serviço
  Quando chamo GET /api/v1/servicos?q=zzzz
  Então a API responde 200
  E itens é lista vazia, totalItens é 0 e totalPaginas é 0
  E não há erro no corpo
```

### US-SRV-03 — Paginação e limite (critério 3, **texto reescrito e aceito**)

**Texto para colar no card** (substitui o critério 3):

> **US-SRV-03 Cenário paginação e limite:** Dado mais serviços que o tamanho da página, Quando chamo GET /api/v1/servicos sem parâmetros, Então recebo 200 com a primeira página de 20 itens e os campos `pagina`, `tamanho`, `totalItens` e `totalPaginas`; a existência de próxima página **deriva-se de `pagina + 1 < totalPaginas`** (não há campo `temProxima`); na página intermediária há 20 itens e próxima página; na última vêm os itens restantes e não há próxima; `size=101`, `size=0` e `page=-1` respondem 400.

```gherkin
Cenário: US-SRV-03 primeira página
  Dado 45 serviços cadastrados
  Quando chamo GET /api/v1/servicos sem parâmetros
  Então a API responde 200 com 20 itens
  E pagina é 0, tamanho é 20, totalItens é 45 e totalPaginas é 3
  E há próxima página, porque 0 + 1 < 3

Cenário: US-SRV-03a página intermediária e última página
  Dado 45 serviços cadastrados
  Quando chamo GET /api/v1/servicos?page=1
  Então a API responde 200 com 20 itens, pagina 1 e totalPaginas 3
  E há próxima página, porque 1 + 1 < 3
  Quando chamo GET /api/v1/servicos?page=2
  Então a API responde 200 com 5 itens, pagina 2 e totalPaginas 3
  E não há próxima página, porque 2 + 1 < 3 é falso

Cenário: US-SRV-03b limites do tamanho e da página
  Quando chamo GET /api/v1/servicos?size=101, ?size=0 ou ?page=-1
  Então a API responde 400 em cada caso, no formato do handler global
  E nenhuma página é devolvida
  Quando chamo GET /api/v1/servicos?size=100
  Então a API responde 200 (100 é o máximo aceito)

Cenário: US-SRV-03c página além do fim
  Dado 45 serviços cadastrados
  Quando chamo GET /api/v1/servicos?page=3
  Então a API responde 200 com itens vazio
  E totalItens continua 45 e totalPaginas continua 3
  E não há próxima página
```

Cobertura que li no `ServicoListagemIT` do ramo `docs/f05a-cartografo-adr042-comparacao-nome`: `shouldExposeDataToDeriveNextPageWhenNavigatingFirstMiddleAndLastPage` (03 e 03a), `shouldReturnEmptyItemsWithRealTotalWhenPageIsBeyondTheEnd` (03c) e `shouldReturnBadRequestWhenParametersAreInvalid` (03b). **Não executei.**

### US-SRV-04 — Filtro de ativos (critério 4, **decisão fechada**)

Decisão (D4): o contrato de `ativo` é **só `true` e `false`**. Qualquer outro valor responde 400. Motivo e custo na seção 11.

```gherkin
Cenário: US-SRV-04 só ativos
  Dado serviços ativos e inativos
  Quando chamo GET /api/v1/servicos?ativo=true
  Então a API responde 200
  E todo item tem ativo true e nenhum serviço inativo aparece

Cenário: US-SRV-04a sem filtro traz todos, com o campo ativo preenchido
  Dado serviços ativos e inativos
  Quando chamo GET /api/v1/servicos sem o parâmetro ativo
  Então itens contém ativos e inativos
  E cada inativo traz ativo false e cada ativo traz ativo true
  E ativo é sempre booleano, nunca ausente, para a tela escrever "Inativo" em texto e não só por cor

Cenário: US-SRV-04b só inativos e combinação com busca
  Dado serviços ativos e inativos
  Quando chamo GET /api/v1/servicos?ativo=false
  Então todo item tem ativo false
  E GET /api/v1/servicos?q=<trecho>&ativo=true devolve só ativos que contêm o trecho
  E totalItens conta só os itens que passaram nos dois filtros

Cenário: US-SRV-04c valores de ativo fora do contrato
  Quando chamo GET /api/v1/servicos com ativo=1, depois ativo=0, ativo=yes, ativo=no, ativo=on, ativo=off, ativo=abc e ativo= (vazio)
  Então a API responde 400 em cada caso, com a mensagem "Parametro invalido: ativo"
  E nenhuma lista é devolvida, nem a lista sem filtro
  E o corpo de erro não repete o valor enviado

Cenário: US-SRV-04d caixa do valor booleano
  Quando chamo GET /api/v1/servicos?ativo=TRUE e depois ?ativo=False
  Então a API responde 200 em ambos, filtrando como true e como false
```

**Efeito no teste existente.** O `ServicoListagemIT` do ramo tem `shouldAcceptSpringBooleanSynonymsAndTreatEmptyAsAbsentWhenParsingActive`, que **afirma o contrário** da decisão (`1`, `on` e `yes` filtram; vazio lista tudo). O ESPRESSO inverte esse teste para os valores do 04c e mantém `TRUE` do 04d. O teste `shouldReturnBadRequestWhenActiveIsNotBoolean` (`abc`) continua valendo.

**Evidência por curl.** A revisão humana relatou, por curl, `ativo=true` com 23 itens ativos e a lista sem filtro com 25 itens, `true` e `false` (números dela; **não reexecutei**). Falta o curl de `ativo=false` e o de `ativo=1` respondendo 400, depois da inversão do teste.

### US-SRV-05 — Sem autenticação (critério 5, **aceito na F05a para servicos e pecas; movimentacoes na F16**)

```gherkin
Cenário: US-SRV-05 sem token válido em GET /api/v1/servicos
  Dado uma requisição sem token, com token malformado, com token expirado ou assinado por outra chave
  Quando chamo GET /api/v1/servicos
  Então a API responde 401 no formato do handler global
  E o corpo não contém nenhum item de serviço
```

**Aqui o critério se cumpre só para `GET /api/v1/servicos`** (a revisão humana relata sete variações de token, todas 401; não reexecutei, e o CRIVO lista quais são). O texto original falava de serviços, peças e movimentações. **Mantido aberto**, como pedido. Só fecha quando o 401 for repetido contra cada endpoint real:

| Endpoint | Quem repete o 401 | Situação |
|---|---|---|
| `GET /api/v1/servicos` | F05a | feito, ver acima |
| `POST /api/v1/servicos` | F11 | `@PostMapping` existe em `HEAD`; o 401 está no IT de `4c43e45` (a conferir pelo CRIVO) |
| `PUT /api/v1/servicos/{id}` | F12 | `PUT` ainda não existe nesta branch; o IT de `4c43e45` já prevê o 401 |
| `GET /api/v1/pecas` | F17 | há IT com quatro tokens no ramo da F17, a aprovar lá |
| `POST /api/v1/pecas` | F14 | a escrever |
| `PUT /api/v1/pecas/{id}` | F15 | a escrever |
| `POST` e `GET /api/v1/pecas/{id}/movimentacoes` | F16 | a escrever |

Cada feature carrega o cenário no próprio PRD. O 401 vem **antes** do 404: id inexistente sem token responde 401.

**Revisão 7 (23/12): critério 5 aceito.** A revisão humana aceitou o critério como atendido na F05a: 401 e 200 com token provados em `servicos` e `pecas` (`jwt()` simulado, 403 não se aplica). **A parte de movimentações é da F16.** Texto final para colar no card, no lugar do critério 5:

> **US-SRV-05 Cenário sem autenticação:** Dado uma requisição sem token válido, Quando chamo qualquer endpoint de servicos, pecas ou movimentacoes, Então a API responde 401 e nenhum dado é retornado. **Na F05a o critério se prova para servicos e pecas (401 sem token e 200 com token válido). Para `/pecas/{id}/movimentacoes` a prova é da F16: 401 sem token e, com token, 2xx ou 404 `PECA_NAO_ENCONTRADA`, no mesmo `CatalogoFluxosCriticosIT`. 403 não se aplica: não existe permissão por perfil (premissa 10).**

**Limite da prova:** o aceite vale para o que o IT mostra com `jwt()` simulado do Spring Security Test, que não passa pela emissão real do token no login. A prova com token real (sete variações) é relato da revisão anterior; não reexecutei.

**Revisão 6 (histórico): o critério 5 ganha prova positiva e fica escrito assim.** Texto para colar no card, no lugar do critério 5:

> **US-SRV-05 Cenário sem autenticação:** Dado uma requisição sem token válido, Quando chamo qualquer endpoint de servicos, pecas ou movimentacoes, Então a API responde 401 e nenhum dado é retornado; **com token válido, os mesmos endpoints respondem 2xx, ou 404 `PECA_NAO_ENCONTRADA` para id de peça inexistente, e as três famílias de rota são provadas no mesmo IT (`CatalogoFluxosCriticosIT`). 403 não se aplica: não existe permissão por perfil, ADMIN e FUNCIONARIO acessam tudo (premissa 10).**

```gherkin
Cenário: US-SRV-05b com token válido, GET /api/v1/servicos responde 2xx
  Dado um token JWT válido
  E ao menos um serviço cadastrado
  Quando chamo GET /api/v1/servicos
  Então a API responde 200 com a lista
  E o CatalogoFluxosCriticosIT prova, na mesma execução, 401 sem token em servicos, pecas e movimentacoes
  E prova 2xx com token em GET /servicos e em GET /pecas
  E prova 404 PECA_NAO_ENCONTRADA em /pecas/{id}/movimentacoes de peça inexistente

Cenário: US-SRV-05c 403 não existe nestas rotas
  Dado um token válido de um usuário ADMIN e outro de um usuário FUNCIONARIO
  Quando cada um chama GET /api/v1/servicos
  Então ambos recebem 200
  E nenhuma rota de servicos, pecas ou movimentacoes responde 403 por perfil
```

**Estado em 23/12 (li o arquivo em `HEAD`, não executei):** o `CatalogoFluxosCriticosIT` está nesta branch, com 401 sem token em servicos, pecas e movimentacoes (linhas 48 a 60) e 200 com token em servicos e pecas (linhas 66 e 74). Falta, e é da F16, o 2xx ou 404 com token em movimentacoes. O parágrafo seguinte é o estado da revisão 6, mantido como histórico.

**Estado da revisão 6 (histórico):** o `CatalogoFluxosCriticosIT` existe no commit `4c43e45` (ramos `feat/f05a-servicos-listar-verificacao` e `feat/f14-saldos-movimentacao-estoque`) e **não está nesta branch**. Pela leitura, o teste de 401 cobre `GET` e `POST` de `/servicos` e o `PUT /servicos/1`, e o teste de 2xx e 404 cobre peças (linha 154). **Não achei `GET /servicos` com token nesse IT**, que é a lacuna apontada. Quem escreve é o ESPRESSO. **Não executei nenhum teste.**

### US-SRV-06 — Erro de servidor na lista (critério 6, **atendido**)

```gherkin
Cenário: US-SRV-06 banco indisponível na lista
  Dado a API no ar e o MySQL parado de verdade
  E um token JWT válido emitido antes de parar o banco
  Quando chamo GET /api/v1/servicos
  Então a API responde 500 no formato do handler global
  E o corpo traz timestamp, status 500, erro, mensagem genérica e path
  E o corpo não contém stack trace, nome de classe, SQL, host, porta nem URL de JDBC
  E o log registra a falha uma vez, com a classe da exceção, sem senha do banco e sem o token
```

Estado: a revisão humana relata a prova com o MySQL parado de verdade (500, corpo genérico, log sem SQL nem stack). **Aceito como atendido, com o tempo tratado em US-SRV-06a.** Eu não repeti a prova. O teste com `spy` (`shouldReturnInternalErrorWithoutLeakingDataWhenDatabaseFails`) segue como regressão rápida.

### US-SRV-06a e 06b — Falha rápida quando o banco está fora (critério 6, **novo**)

O tempo de **~30 s** da resposta (relatado na revisão humana) **não é aceitável** para uma tela de lista (premissa 12).

```gherkin
Cenário: US-SRV-06a banco fora responde em até 5 segundos
  Dado a API no ar e o MySQL parado de verdade
  E um token JWT válido
  Quando chamo GET /api/v1/servicos e meço o tempo até a resposta
  Então a API responde 500 no formato do US-SRV-06
  E a resposta chega em até 5 segundos

Cenário: US-SRV-06b com o banco de volta, a API volta sem reiniciar
  Dado que a US-SRV-06a respondeu 500
  Quando o MySQL volta e chamo GET /api/v1/servicos
  Então a API responde 200 com a lista, sem reinício da aplicação
```

Como obter isso é decisão do CARTOGRAFO e do ANCORA. **Suposição minha, não verificada:** os ~30 s coincidem com o tempo padrão de espera por conexão do pool (HikariCP), e o `application.yml` do ramo **não** define limite algum (busca por `hikari` e `timeout` sem resultado, verificado). Se for isso, a correção é uma propriedade de configuração, sem código. Ela vale para todos os endpoints (login, clientes, veículos, serviços), por isso é requisito da API e não só da F05a. Risco a olhar (D6): com o pool cheio sob carga, a espera por conexão também cai para 5 s; para uma oficina pequena é aceitável.

### Reservados (saíram desta feature)

US-SRV-07 a 10 (F11, F12), US-PEC-01 a 09 (F17, F14, F15, F16) e US-EST-01 a 10 (F16). Texto completo e dono em `docs/product/F05a-criterios-redistribuidos.md`.

## 8. Dados pessoais

| Dado | Onde | Finalidade | Base legal | Retenção |
|---|---|---|---|---|
| Nenhum dado de cliente ou de funcionário no catálogo (`nome`, `valor`, `tempo`, `ativo` do serviço) | tabela `servicos` e resposta da lista | n/a | n/a | n/a |
| `usuarioId` (`sub` do JWT, identificador do funcionário) | uma linha INFO no service, `servicos.listar qLen ativo page size total usuarioId` (li no código) | Rastrear quem consultou o catálogo, para apurar uso indevido | LGPD art. 7, IX (legítimo interesse do controle interno), acesso restrito ao time | Log só em stdout do contêiner, sem persistência hoje; **prazo não decidido** (D7, proposta de até 90 dias quando houver coletor) |

- O **termo buscado nunca vai para o log**, só o tamanho (`qLen`). Token e senha também não. É critério de teste: a linha de log da IT não contém o `q` enviado.
- Nos erros 400 o corpo não repete o valor enviado de `q` nem de `ativo`.
- Não há e-mail de usuário nesta feature, então não há máscara a aplicar aqui. A tarefa 10 (máscara do e-mail nos logs de movimentação) é da F16.
- Coleta mínima: a F05a não coleta nada novo; só lê.

## 9. Dependências e sobreposições

- **F17 usa código da F05a.** O card da F17 depende só de F00 e F02, mas o ADR-032 manda a F17 reusar `service.Paginacao` e a V9, e o ramo da F17 já carrega a V9 e a V10 empilhadas sobre o ramo da F05a. O quadro da Sprint 03 (revisão 2, do PRUMO) já trata as duas como paralelas **dividindo a sequência de migrations**. Recomendo ao PRUMO registrar F05 como dependência da F17.
- **Numeração de migration.** `main` tem V1 a V8. V9 é a da F05a (`servicos.nome`), V10 da F17 (`pecas.nome`), V11 da F06a (Sprint 04). A F05a entra antes da F17 (D3).
- **Conferir a V10.** O registro dos critérios citava "V10, ADR-036" para a collation de `pecas` e o ADR-032 também reserva a V10 para `pecas.nome`. Tudo indica a **mesma V10** (nome e collation numa migration só), mas eu não abri a V10 do ramo da F17. Pergunta para CARTOGRAFO e CORRENTE.
- **F36** depende de F05 e das demais: o card já lista F05, F11, F12, F14, F15, F16 e F17.
- **F11, F12 e F14 a F17** deixam de ser "absorvidas" pela F05a, como o card original sugeria, e voltam a ser cartões próprios. Cada um herda os critérios do registro de redistribuição. A F13 já saiu do quadro (duplicata da F17).
- **ADR-040** (proposto, ramo da F17) centraliza o contrato de paginação e não muda o ADR-032. Se for aceito, US-SRV-03 a 03c seguem valendo sem mudança de texto.
- **ADR-041** (`codigo` estável no corpo de erro) e **ADR-042** (aparo das pontas do nome e do termo): propostos. Se forem aceitos, os 400, o 401 e o 500 passam a trazer `codigo` (`PARAMETRO_INVALIDO`, `NAO_AUTENTICADO`, `ERRO_INTERNO`) e os cenários ganham essa asserção. Se forem recusados, o texto dos cenários vale como está.

## 10. Tarefas da F05a

Como ler. A coluna **Estado** só afirma o que **conferi por leitura de Git** no ramo `docs/f05a-pergaminho-servicos-listar` (tip `65cd755`): se o arquivo existe e se o commit existe. **Não compilei nem rodei teste.** Na revisão 5 conferi que a `origin/main` já traz V9, controller, service e `Paginacao` (lista de arquivos, sem compilar); "existe no ramo" ou "existe na `main`" não é "entregue": entregue é o CRIVO ver o teste passar. O aceite de cada linha é do CRIVO.

| # | Tarefa original | Na F05a | Estado (27/11) | Resto vai para |
|---|---|---|---|---|
| 1 | Migration e matriz | **só `servicos.nome`** (V9) | `V9__adicionar_nome_em_servicos.sql` existe no ramo (commit `6568834`). **Falta fechar a linha da matriz:** `overview.md` ainda diz "especificada, não escrita" (linhas 105 e 144 do ramo). Dono: ESPRESSO, com CARTOGRAFO | `pecas.nome` na F17 (V10); `movimentacoes_estoque.quantidade` na F14/F16 |
| 2 | Entidades | só `Servico` | `Servico.java` existe no ramo | `Peca` (F17, F14, F15), `MovimentacaoEstoque` e enum de tipo STRING (F14/F16) |
| 3 | Repositories | `ServicoRepository.buscar` (nome) | arquivo existe no ramo | busca por nome ou código: F17 |
| 4 | DTOs e mappers | `ServicoListResponse` e `ServicoMapper` | os dois existem no ramo | requests e responses de escrita: F11, F12, F14, F15, F16 |
| 5 | Service de serviços | **só `listar`** | `ServicoService.java` e `Paginacao.java` existem | criar (F11), editar e ativar/inativar (F12) |
| 6 | Service de peças | nada | **não é da F05a** | F17 (listar), F14 (criar, 409), F15 (editar) |
| 7 | Service de movimentação | nada | **não é da F05a** | F16 |
| 8 | Controllers | só `GET /api/v1/servicos` com springdoc | `ServicoController` com `@GetMapping`, `@Tag`, `@Operation`; referência em `docs/api/servicos.md` | os demais: F11, F12, F14 a F17 |
| 9 | Testes unitários e de integração | US-SRV-01 a 06 | já marcada [x] no cartão; **execução é do CRIVO** (ver abaixo) | US-PEC e US-EST: F17, F14, F15, F16 |
| 10 | Máscara do e-mail nos logs de movimentação | nada | **não é da F05a**: não há e-mail de usuário no endpoint | F16 |
| 11 | Commits pequenos, sem coautor | já feito [x] | — | — |

### Estado das tarefas do cartão em 23/12 (revisão 7)

O card desta rodada lista como **não feitas** as tarefas 1 a 6, 9, 10 e 11, e como feitas a 7 e a 8. **Não altero o estado**: marcar é decisão da pessoa, depois de o CRIVO ver o teste passar.

| # | No cartão | O que o corte diz | Observação |
|---|---|---|---|
| 1 | aberta | na F05a vale só `servicos.nome` | a linha de `movimentacoes_estoque` já está no `overview.md` (revisão 6); `pecas.nome` e `quantidade` são de F17, F14 e F16 |
| 2, 3, 4 | abertas | na F05a valem só `Servico`, busca por nome e `ServicoListResponse` | as de `Peca` e `MovimentacaoEstoque` são dos donos |
| 5 | aberta | na F05a vale só `listar` | criar é F11; editar e ativar ou inativar é F12 |
| 6 | aberta | **fora da F05a** | F17 (listar), F14 (criar, 409), F15 (editar) |
| 7, 8 | feitas | 7 **fora** da F05a (F16); 8 só o `GET` | sem mudança |
| 9 | aberta | na F05a valem US-SRV-01 a 06 (o 05 também para peças) | execução é do CRIVO; **eu não rodei teste** |
| 10 | aberta | **fora da F05a** (F16) | depende da decisão A ou B do critério 29, ainda da pessoa |
| 11 | aberta | vale para qualquer entrega | commits pequenos e sem coautor; o ESPRESSO refaz a divisão se a pessoa pedir |

### Estado das tarefas do cartão em 22/12 (revisão 6)

Decisões da pessoa na observação da revisão humana, transcritas. **Não marco nem desmarco nada por conta própria**: o cartão é atualizado pela pessoa. Onde digo "prova", a fonte é o relato do `verify` no commit `c13343a` (fora desta branch); **não reexecutei**.

| # | Tarefa | Situação pedida pela pessoa | Meu registro |
|---|---|---|---|
| 1 | Migration e matriz | **Aberta** até commitar a linha de `movimentacoes_estoque` da matriz no `overview.md` | Em `HEAD` (`d6e4e7f`, árvore limpa) o `overview.md` já tem a linha de `movimentacoes_estoque` na matriz (linhas 233 e 263). O `git diff HEAD c13343a` no `overview.md` só acrescenta ADR-055, V15 e ajustes em `servicos`. Pela leitura a linha **já está commitada**; fechar é decisão da pessoa, com o CRIVO |
| 2 | Entidades, enum STRING | **Aberta** até o squad confirmar o enum | `@Enumerated(EnumType.STRING)` está em `MovimentacaoEstoque` no commit `c13343a` (li); falta a confirmação do squad |
| 3 | Repositories | **Pode marcar** (comportamento provado por IT no verify de `c13343a`) | Prova por relato |
| 4 | DTOs e mappers MapStruct | **Aberta** até o squad confirmar os mappers | Há `@Mapper` para Servico, Peca, MovimentacaoEstoque e outros em `c13343a` (li); falta a confirmação |
| 5 | Service de serviços | **Pode marcar** | Prova por relato |
| 6 | Service de peças | **Pode marcar** | Prova por relato. Pelo corte é da F17, F14 e F15, não da F05a |
| 7, 8 | Service de movimentação, controllers | Feitas | — |
| 9 | Testes | **Aberta** até fechar os critérios 5, 19 e 29 | O 5 tem a lacuna do 2xx de `GET /servicos`; 19 e 29 são de F15 e F16 |
| 10 | Máscara do e-mail nos logs | **Aberta** até a decisão sobre o log com e-mail | Recomendação do VIGIA: opção A (registro dos critérios, critério 29). Decisão da pessoa pendente |
| 11 | Commits pequenos | **Desmarcar**: o commit da F16 ficou grande, num bloco só | Fora do escopo de documento; o ESPRESSO refaz a divisão se a pessoa pedir |

**Resposta à revisão humana sobre as tarefas 1 a 8 e 10.** O cartão continuava com a feature inteira. Com o corte, as tarefas 6, 7 e 10 saem da F05a e as demais ficam reduzidas ao endpoint de listagem. O PO não marca [x] em tarefa de código: isso depende do CRIVO ver o teste passar no tip final.

**Trabalho que a revisão 3 acrescenta à F05a (para o ESPRESSO):**
- inverter o teste de sinônimos de `ativo` (US-SRV-04c e 04d) e fazer o código recusar `1`, `0`, `yes`, `no`, `on`, `off` e vazio com 400;
- configurar o limite de espera de conexão e cobrir US-SRV-06a e 06b;
- corrigir as violações de Checkstyle e Spotless (D5) e anexar a saída de `./mvnw checkstyle:check` e `./mvnw spotless:check`;
- acompanhar o ADR-042 e o ADR-041 conforme o aceite.

**Tarefa 9 (testes).** Existem no ramo `ServicoListagemIT`, `ServicoServiceTest`, `ServicoNomeMigrationIT`, `PaginacaoTest` e `AparoUnicodeTest`. **Eu não os executei**, então não digo que passam. O CRIVO roda no ramo e registra comando e saída. Pelo que li no IT, já existem: página intermediária e última (US-SRV-03a), página além do fim (03c), 401 sem token e 500 por falha simulada. **Não achei** (a conferir pelo CRIVO): 401 com token malformado, expirado e de outra chave em `GET /servicos`; 400 de `ativo` para `1`, `yes`, `on` e vazio; o teste de tempo da US-SRV-06a; e a prova com MySQL parado, que a revisão humana relata ter feito manualmente.

## 11. Decisões da revisão 3 e como cada comentário foi tratado

| Critério | Comentário da revisão humana | O que decidi e fiz |
|---|---|---|
| 3 | Aceita a próxima página derivada; reescrever o texto do critério no card. | Texto novo na seção 7 (caixa "Texto para colar no card"), com a regra `pagina + 1 < totalPaginas`. Campo explícito fica fora e exigiria decidir antes o contrato do ADR-017. A IT já cobre intermediária e última. |
| 4 | Falta decidir se `ativo=1`, `yes` e `on` são contrato ou 400, e cobrir com teste. | **Viram 400**, junto com `0`, `no`, `off` e o valor vazio. A caixa de `true` e `false` não importa. Cenários US-SRV-04c e 04d; o teste de sinônimos do ramo passa a ser invertido. |
| 5 | Manter aberto; repetir o 401 com os endpoints reais. | Mantido aberto, com tabela de quem repete em cada endpoint (seção 7). |
| 6 | Atendido; registrar os ~30 s e decidir se é aceitável. | **Não é aceitável.** Novo cenário US-SRV-06a: 500 em até 5 s; 06b: a API volta sozinha. O número é escolha de produto minha (premissa 12, D6). |

**Por que `ativo` estrito (D4).** (1) A lista serve para escolher serviço ao montar OS. Se `ativo=` ou `ativo=1` for tratado em silêncio, a lista pode sair **sem filtro** e a atendente passa a ver serviço inativo como opção, o que é erro de dado e não de formato. O mesmo princípio já vale para `size` e `page` (premissa 3): inválido é 400, nunca corrigido em silêncio. (2) Um contrato de dois valores é mais simples de testar e de a F36 depender. (3) Aceitar sinônimos por acaso do conversor do Spring cria um contrato que ninguém escreveu. **Custo:** o ADR-032 estimou que restringir exige conversor próprio e não compensa. Discordo do peso: pede-se recusar valores, não criar tipo novo. Se o CARTOGRAFO mostrar que o custo é maior que algumas linhas, devolve a conta para mim antes de mudar.

**O que não decidi por conta própria.** O limite de 5 s é premissa minha, sem medição (D6). A retenção do log (D7) e o aceite dos ADR são da pessoa. O limite de tempo de requisição no app é da F36 e da camada de serviço: hoje o app só cancela (`AbortController` em `use-authenticated-request.ts`) e não tem limite; fica como pendência para ORLA e MERIDIANO, fora da F05a.

### Decisões da revisão 7

| Ponto da revisão humana (23/12) | O que decidi e fiz |
|---|---|
| Critério 5: aceito; movimentações na F16 | Texto final na seção 7, dividido por família de rota. Li o IT em `HEAD`: o 200 de `GET /servicos` com token já existe. A F16 herda o 2xx ou 404 de movimentações |
| Critérios 9 e 10 (F12) | Não são da F05a. Anexados à F12: trazer `4f2eed3` (confirmei que o commit existe; não testei conflito), IT com 200 e 404 `SERVICO_NAO_ENCONTRADA`, curl real do `PUT` com `ativo=false`. Valor congelado: F19, Sprint 04 |
| Critério 14 | Aceito na F05a, prova só pelo banco. A F16 repete pela API. Divergência com o corte registrada no registro dos critérios |
| Critérios 17 a 19 (F15 e F16) | Anexados aos donos. Confirmei que `PUT /pecas/{id}` não existe (`PecaController` só tem `@GetMapping` e `@PostMapping`) |
| Critérios 20 a 29 (F16) | Anexados à F16, com o IT pedido por critério |
| Critério 26 | Depende do aceite do ADR-047, ainda proposto. Não decidi pela pessoa |
| Critério 29 | Opção A ou B segue com a pessoa e o VIGIA. **Não fechei a tarefa 10** |
| Corte mantido; mover cartões se F12, F15 e F16 não entrarem | Seção 12, item 14, dono REGENTE |
| Rebase sobre a `origin/main` | Não fiz: muda o histórico da branch, fora do papel de PO. Item 15 |

### Decisões da revisão 6

| Ponto da revisão humana (22/12) | O que decidi e fiz |
|---|---|
| Critério 5: faltava o 2xx de `GET /servicos` no `CatalogoFluxosCriticosIT` e registrar que 403 não se aplica | Texto do critério reescrito (seção 7), com cenários US-SRV-05b e 05c. O teste é do ESPRESSO; **eu não escrevi nem rodei código** |
| Critério 10: curl real, ou explicar por que não; valor congelado só na Sprint 04 | Não é da F05a. Anexado à F12 no registro dos critérios, com destino F19 para o valor congelado |
| Critério 19: um IT por rota, com contraponto | Não é da F05a. Anexado à F15 (PUT) e à F16 (GET e POST de movimentação) |
| Critério 29: decidir o log com e-mail, com VIGIA e a pessoa | Consultei o VIGIA: **opção A**, porque nenhum log grava e-mail e a opção B obrigaria a criar log com dado pessoal. **A pessoa ainda não decidiu**; a tarefa 10 segue aberta até lá |
| Tarefas do cartão | Tabela da seção 10; sem marcar por conta própria |
| Instrução do comandante (F05 só com `GET /servicos`) | Mantida; nenhuma peça ou movimentação volta para a F05a |

### Decisões da revisão 5

| Ponto | O que decidi e fiz |
|---|---|
| Instrução do comandante: reescrever o escopo da F05 só com `GET /api/v1/servicos` | Já estava cortado na revisão 4 (seção 14). Reconfirmado e mantido; nada de escrita, peças ou estoque na F05a. |
| Decidir com a pessoa dona do produto a unicidade do nome (F11 x F12) | **"Todos", ativos e inativos.** Origem: aceite do ADR-048 pela pessoa em 27/11. **Limite:** não fiz pergunta nova; li o aceite no ADR. Registro nos critérios 7 a 9, seção 14 e D8. |
| "Nada segue para o ESPRESSO sem essa decisão registrada nos critérios" | Registrada em seis cenários Gherkin (07a a 07c, 09a a 09c). A F05a em si não depende dela para o ESPRESSO; a F11 depende. |
| Por que "todos" e não "só ativos" | Dois serviços de mesmo nome na lista sem filtro não se distinguem; reativar poderia conflitar; custo: inativo segura o nome. Detalhe no registro dos critérios. |

### Decisões da revisão 4

| Ponto da revisão humana (27/11) | O que decidi e fiz |
|---|---|
| Tarefas 1 a 8 e 10 não feitas | Tabela da seção 10 refeita com estado e dono. O corte tira as tarefas 6, 7 e 10 da F05a. O código das demais existe no ramo; não rodei teste. |
| Tarefa 1 vale só para `servicos.nome` | Mantido. `pecas.nome` é da F17; `movimentacoes_estoque.quantidade` é da F14/F16. |
| ADR aceitos e não aceitos | D2 atualizada: cinco aceitos, ADR-045 e 046 abertos. Não alterei arquivo de ADR (é do CARTOGRAFO). |
| Checkstyle e Spotless | D5 fechada por relato; o CRIVO reanexa a prova. |
| PRD e critérios 7 a 29 fora da `main` | Registrado como pendência 6. A decisão de merge é da pessoa. |
| Ordem V9, V10, V11 | Segue aberta (D3). |

## 12. Pendências antes de aprovar a F05a

1. **Gravar o `status` aceito** de ADR-017, 032, 033, 041 e 042 (aceite da pessoa em 27/11). Dono: CARTOGRAFO. O ADR-032 também precisa corrigir o trecho sobre `ativo` (D4).
2. **Aceite de ADR-045 e 046** pela pessoa. Sem eles, a F05a não faz merge.
3. **Ordem de merge V9 → V10 → V11** fechada pela pessoa (D3).
4. **Linha da matriz do `overview.md`** para `servicos.nome` fechada (tarefa 1). Dono: ESPRESSO, revisão do CARTOGRAFO.
5. **Testes rodados** (tarefa 9) pelo CRIVO, com a prova de `ativo` por curl e do 500 em até 5 s, e a saída de Checkstyle e Spotless no tip final.
6. **PRD revisão 5, registro dos critérios 7 a 29 (revisão 3) e o corte do cartão** só contam depois do merge na `main`, onde hoje o PRD é a revisão 2. Ramo desta rodada: `docs/f05a-bussola-prd-rev5`; os anteriores estão em `docs/f05a-bussola-prd-rev3` (adbac17, b8ec5cb) e `docs/f05a-bussola-prd-rev4`.
7. **D7**: retenção do log de aplicação (pessoa e VIGIA).
8. **Cartão da F12**: trocar o trecho "só ativos" (dúvida 1) por "todos, ativos e inativos" e herdar US-SRV-09a a 09c. Dono: REGENTE (edita o cartão); sem isso a contradição volta pelo cartão.
9. **Cartão da F11**: herdar US-SRV-07a a 07c; a premissa 3 da F11 já diz "ativos e inativos". Dono: REGENTE.
10. **Confirmação da pessoa** para a D8, se ela quiser revisar o motivo: fonte é o aceite do ADR-048, não pergunta nova. Dono: pessoa.
11. **Critério 29 (revisão 6):** a pessoa decide entre a opção A ("nenhum log contém e-mail", recomendada pelo VIGIA) e a B (anexar linha com e-mail mascarado). Dono: pessoa, com VIGIA. Fecha a tarefa 10.
12. **`CatalogoFluxosCriticosIT` (revisão 6):** acrescentar o 2xx de `GET /servicos` com token e trazer o IT para o ramo da entrega, porque hoje ele só existe em `4c43e45`. Dono: ESPRESSO; CRIVO roda e anexa a saída.
13. **Aceite pendente da pessoa:** ADR-023, ADR-047 e ADR-055 (os dois primeiros dizem `status: proposto` no `HEAD`; o terceiro só existe em `c13343a`). Dono: pessoa; CARTOGRAFO grava o `status`.
14. **Itens de F12, F15 e F16** vindos da revisão humana (curl do `PUT`, IT por rota, IT de log): estão no registro dos critérios. Se F15 e F16 não entrarem nesta rodada, mover o cartão. Dono: REGENTE.
15. **Rebase sobre a `origin/main` (revisão 7).** A revisão humana pediu rebase sobre `0290a7c`. Conferi por Git, sem rebasear: `0290a7c` existe localmente, está 6 commits à frente de `d6e4e7f` (base desta branch) e altera `docs/architecture/overview.md` (27 linhas), que `6893f53` também altera (79 linhas); **o conflito esperado é real**. **A `origin/main` local já está em `838e8d1`**, depois do merge da PR #91 (F16, movimentação), ou seja, além de `0290a7c`. A pessoa confirma o alvo: `0290a7c` (como pedido) ou `838e8d1`. Dono: ESPRESSO executa; CARTOGRAFO revisa a resolução do `overview.md`. Eu não rebaseei.
16. **Validade da evidência do `verify`.** Vale para `6893f53`. O `HEAD` é `3e21dd7`, que mudou **uma linha de `docs/api/servicos.md`** (li o `git show --stat`; só documento). Depois do rebase a evidência perde a validade e o CRIVO roda de novo no tip final. Dono: CRIVO.
17. **Aceite pendente da pessoa:** ADR-023, ADR-047 e ADR-055 (o 047 sustenta o critério 26 da F16). Dono: pessoa; CARTOGRAFO grava o `status`.
18. **D5 do card (LGPD e desligamento do funcionário) segue aberta**, é da F16 e começa na F14. **Numeração:** a D5 da tabela da seção 6 é outra coisa (Checkstyle e Spotless, fechada por relato). Para não misturar, trate a do card como **D5-LGPD**. Fecha antes de qualquer gravação de movimentação em produção. Dono: pessoa, com VIGIA.

## 13. Rastreabilidade

| Critério do card | ID | Cenários | Teste esperado |
|---|---|---|---|
| 1 | US-SRV-01 | 01, 01a, 01b, 01c | `ServicoListagemIT`, `ServicoServiceTest` |
| 2 | US-SRV-02 | 02 | `ServicoListagemIT` |
| 3 | US-SRV-03 | 03, 03a, 03b, 03c | `ServicoListagemIT`, `PaginacaoTest` |
| 4 | US-SRV-04 | 04, 04a, 04b, 04c, 04d | `ServicoListagemIT` (04c e 04d: **inverter e escrever**), curl |
| 5 | US-SRV-05 | 05, 05b, 05c | `CatalogoFluxosCriticosIT`: 401 sem token e 200 com token em servicos e pecas (**existe em `HEAD`, não executei**); movimentacoes com token: **F16**; IT com token malformado, expirado e de outra chave (**a conferir**) |
| 6 | US-SRV-06 | 06, 06a, 06b | spy (regressão); prova com MySQL parado; teste de tempo (**a escrever**) |

## 14. Decisão registrada no cartão F05

**Texto para colar no cartão (substitui Escopo, Dentro e Fora).** Decisão do comandante, registrada pela BUSSOLA em 27/11/2026.

> **F05a fica só com a listagem de serviços.** Dentro: `GET /api/v1/servicos` com `q`, `ativo` (só `true` ou `false`), `page` e `size`; migration V9 só com `servicos.nome`; critérios US-SRV-01 a 06 (o 03 reescrito, o 04 estrito, o 06 com cenário 06a de 5 s).
> **Saem do cartão, sem perder texto:**
> - POST e PUT de serviço, ativar e inativar (US-SRV-07 a 10): **F11** e **F12**.
> - Lista de peças e alerta de estoque (US-PEC-01 a 03): **F17**. Criar peça (US-PEC-04 a 06): **F14**. Editar peça (US-PEC-07 e 08): **F15**. Peça inexistente (US-PEC-09): F15 e F16.
> - Movimentação de estoque (US-EST-01 a 10), tarefa 7 e tarefa 10 (máscara do e-mail): **F16**. A D5 do cartão (LGPD e desligamento) também é da F16.
> - Migrations `pecas.nome` (F17) e `movimentacoes_estoque.quantidade` (F14/F16).
> **Decisão de produto herdada pela F11 e F12 (D8, 30/11):** nome de serviço único entre ativos e inativos, sem caixa, acento e espaços nas pontas; 409 ao criar (F11, US-SRV-07a a 07c) e ao renomear (F12, US-SRV-09a a 09c); ativar nunca conflita. A F12 não usa mais "só ativos".
> **Tarefas do cartão após o corte:** 1 (só `servicos.nome`), 2, 3, 4, 5 (só `listar`), 8 (só `GET`), 9 e 11. As tarefas 6, 7 e 10 saem.
> **Dependências:** F11, F12 e F14 a F17 deixam de ser "absorvidas" e voltam a cartões próprios. A F36 depende de F05 e das demais. Texto completo dos critérios 7 a 29: `docs/product/F05a-criterios-redistribuidos.md`.

Esta decisão não reescreve os critérios das outras features: o texto de cada um fica como no cartão original, com o dono novo.
