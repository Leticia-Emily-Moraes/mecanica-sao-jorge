---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, ANCORA, PERGAMINHO]
---

# Serializar toda escrita em `pecas` com lock pessimista na linha da peça e limitar a espera de lock a 3 s

Histórico de status:

* 2026-11-27: proposto (pedido do comandante na etapa do CARTOGRAFO da F05a), ramo `docs/f05a-cartografo-adr047-lock-estoque`, a partir de `docs/f05a-cartografo-adr045-046-catalogo` (1b55c80). Evidência em `mysql:8.4` (8.4.13) nesta data. VIGIA e ANCORA ainda não revisaram.
* 2026-12-22: revisto, continua proposto (F14, CARTOGRAFO, pedido do comandante: "definir a estratégia de concorrência no saldo da peça, lock pessimista ou versão, que a F16 reaproveita"). A escolha não muda (opção C). Correções de referência e estado de implementação na seção "Revisão de 2026-12-22".

Vínculos: F16 (movimentação de estoque, US-EST-01 a US-EST-07), F15 (editar peça, US-PEC-07), F14 (criar peça com `ENTRADA` inicial, US-PEC-04) e a baixa de estoque da OS na Sprint 04 (F19 e F20). Critérios de origem: `docs/product/F05a-criterios-redistribuidos.md` (critérios 20 a 26, redistribuídos para a F16). **Complementa** o [ADR-045](ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md) (proposto): troca a mitigação "atualização condicional no service" da F16 pelo lock deste ADR e mantém o `ck_pecas_quantidade_nao_negativa` da V12 como última barreira. Usa sem mudar o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (409 para deadlock e espera de lock), o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (`GRAVACAO_SIMULTANEA`), o [ADR-046](ADR-046-limitar-espera-por-conexao-com-o-banco-a-3-s-no-pool-hikaricp.md) (espera por conexão de 3 s), o [ADR-009](ADR-009-configuracao-por-variavel-de-ambiente-e-segredos-fora-do-codigo.md) (configuração por variável de ambiente) e o [ADR-001](ADR-001-organizar-pacotes-por-camada.md) (regra só no `service`).

## Escopo deste ADR e o que já está decidido em outro lugar

O comandante pediu um ADR do Catálogo com três pontos. A regra da casa é uma decisão por ADR, e dois dos três pontos já têm ADR. Repetir a decisão aqui criaria duas fontes para a mesma regra. Este ADR decide **só o terceiro ponto**. Os outros dois ficam registrados abaixo, com onde estão e o status.

| Ponto pedido | Onde está decidido | Status em 2026-11-27 | Lacuna |
|---|---|---|---|
| Envelope de paginação (20 por página, máximo 100, 400 acima) reutilizado pela F17 | [ADR-017](ADR-017-padronizar-listagem-com-busca-e-paginacao.md) (contrato), [ADR-032](ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md) (`service.Paginacao` e regras para a F17), ADR-040 (contrato único, casos P1 a P11, ramo `docs/f17-adr040-contrato-paginacao`) e ADR-043 (contrato compartilhado entre serviços e peças, ramo `docs/f17-cartografo-adr043-044`) | 017 e 032 aceitos; 040 e 043 propostos | nenhuma regra nova. Falta o aceite do 040 e do 043, que repetem os valores do 017 |
| Collation `utf8mb4` sem acento e sem caixa para unicidade de nome e código | [ADR-042](ADR-042-comparar-nome-de-servico-pela-collation-ai-ci-com-aparo-das-pontas-na-escrita-e-na-busca.md) (`servicos.nome`, `utf8mb4_0900_ai_ci`, aparo das pontas), ADR-036 (`pecas` inteira, inclusive `codigo` e o índice `uq_pecas_codigo`, ramo `docs/f17-adr-pecas-listar`) e ADR-045 (`CHECK` de pontas em `pecas.codigo` na V12) | 042 aceito; 036 e 045 propostos | a **unicidade de `servicos.nome`** depende da D4 (BUSSOLA e pessoa), ainda aberta. Se a D4 for sim, a V13 da F11 cria o `UNIQUE` sobre a collation já fixada pela V9, sem decisão nova de collation |
| Lock pessimista na movimentação de estoque | **este ADR** | proposto | — |

## Revisão de 2026-12-22

**Decisão reafirmada: lock pessimista (C), não versão (B).** O pedido do comandante deixa as duas abertas; o comparativo continua o da seção "Resultado da decisão" e a evidência L1 a L7 vale sem mudança. O que mudou desde 27/11 e não altera a escolha:

* O custo de B ficou maior, não menor: com a V13 na `main` e a V14 na PR #88, a coluna `versao` seria a terceira migration em `pecas` dentro da Sprint 03 e ainda exigiria nova tentativa no service para responder pela regra de saldo (F1 e F7).
* O ADR-053 trouxe `quantidade_anterior` e `quantidade_posterior`. Com eles, o lock passa a proteger também o encadeamento `anterior(n) = posterior(n - 1)`, que nenhum `CHECK` consegue garantir. Sem lock, duas movimentações concorrentes gravariam o mesmo `quantidade_anterior` (o mesmo efeito de L1).

Correções de referência (o texto original fica como foi proposto; vale o que está aqui):

| Onde se lê | Leia | Motivo |
|---|---|---|
| `ck_pecas_quantidade_nao_negativa` "da V12" (vínculos, regra 7, tabela de ameaças, risco residual, pendências) | da **V13** | a V12 da `main` ficou com `servicos` (F11); o `CHECK` de `pecas` entrou na V13 pela PR #75 (linha 15 do arquivo) |
| F2: `SUM(movimentacoes_estoque.quantidade)` igual a `pecas.quantidade_estoque` | a **consulta de auditoria do ADR-053** devolve 0 linhas | com o expurgo por retenção (regra 8 do ADR-053) a soma deixa de fechar; o encadeamento continua valendo. A soma vale enquanto não houver expurgo |
| Dado pessoal: retenção "permanente (premissa 9 e D1)" | conflito em aberto entre o ADR-045 (permanente) e o ADR-053 e a P20 do registro LGPD (5 anos) | decisão da pessoa com o VIGIA, já registrada no `overview.md`; este ADR não decide retenção |

Estado da implementação, conferido na `main` (ba747a6) em 2026-12-22:

* `application.yml` tem só o `connection-timeout` do ADR-046. O `sessionVariables: innodb_lock_wait_timeout=${DB_LOCK_WAIT_TIMEOUT_S:3}` da regra 6 **não está aplicado**. A F14 não precisa dele (não há lock na criação); é a primeira tarefa de infraestrutura da F16, junto com o IT de configuração da Confirmação.
* `PecaRepository.buscarParaAtualizar` ainda não existe. Entra com a F16 (ou com a F15, se ela chegar antes).
* `MovimentacaoEstoqueService.registrar` (PR #88) já calcula os dois saldos a partir da peça recebida e é o ponto único de escrita. Contrato para a F16: quem chama passa uma `Peca` **obtida por `buscarParaAtualizar` na mesma transação**; na F14, a peça recém-inserida.

Concorrência na criação (F14, US-CAT-19a), sem lock de linha:

* Duas criações com o mesmo código disputam o `uq_pecas_codigo`. A segunda transação ou recebe `1062` (V14-10 do ADR-053, provado em sessão única) ou espera o lock do índice da primeira. Os dois caminhos acabam em 409: `PECA_CODIGO_DUPLICADO` pelo ADR-049 ou `GRAVACAO_SIMULTANEA` pelo ADR-027, se o InnoDB escolher deadlock. A `ENTRADA` inicial vai na mesma transação e cai junto. A prova concorrente pela aplicação está no `PecaCriarIT` da PR #88 (`shouldCreateExactlyOnePecaAndOneMovementWhenTwoRequestsRunConcurrently` e o de dez requisições); não executei esses testes nesta revisão.

## Contexto e problema

A V2 guarda o saldo em `pecas.quantidade_estoque` e não tem nenhum controle de concorrência. O caminho natural do JPA é ler a peça, calcular o saldo em Java e gravar a entidade. O MySQL usa `REPEATABLE-READ` por padrão (conferido na prova). Nesse isolamento, duas transações que leem a mesma linha sem lock leem o mesmo saldo. A prova L1 mostra o resultado: duas `SAIDA` de 3 sobre saldo 5 foram aceitas, o saldo final ficou 2 e o histórico ficou com duas saídas somando -6. O critério US-EST-07 exige o contrário: uma aceita, a outra recusada, saldo 2 e nunca negativo.

Há mais dois pontos:

* O `AJUSTE` (US-EST-04) grava a diferença entre a quantidade contada e o saldo **no momento da gravação**. Se o saldo mudar entre a leitura e a escrita, o delta do histórico fica errado, e `SUM(quantidade)` por peça deixa de bater com `quantidade_estoque` (invariante do ADR-045).
* O PUT de peça (F15) não altera a quantidade, mas o Hibernate grava todas as colunas mapeadas no `UPDATE` (é o padrão quando não há `@DynamicUpdate`). Um PUT que leu a peça antes de uma `SAIDA` gravaria de volta o saldo antigo.

Como garantir que toda escrita na linha de uma peça veja o saldo atual e grave sem perder a escrita concorrente, com o menor código que o time consegue manter?

## Evidência (2026-11-27, `mysql:8.4` 8.4.13, contêiner descartável, `REPEATABLE-READ`, `innodb_lock_wait_timeout` padrão 50)

Base: tabelas reduzidas da V2 com o `CHECK` previsto para a V12, `pecas (id, codigo, quantidade_estoque, ck_pecas_quantidade_nao_negativa)` e `movimentacoes_estoque (id, peca_id, tipo, quantidade)`. Duas sessões do cliente `mysql`, a segunda iniciada 0,5 s depois da primeira, sem dado real. A prova não passou pela aplicação, pelo Hibernate nem pelo Flyway.

| Id | Cenário | Resultado |
|---|---|---|
| L1 | Sem lock: `SELECT` simples, sono de 2 s, `UPDATE` com saldo absoluto calculado fora do banco. Duas `SAIDA` de 3 sobre 5 | T1 leu 5 e T2 leu 5. As duas gravaram. `saldo=2 movs=2 soma=-6`: perda de escrita |
| L2 | `SELECT ... FOR UPDATE` nas duas; T2 recusa se ler menos de 3. Duas `SAIDA` de 3 sobre 5 | T2 esperou o commit de T1 e leu 2. `saldo=2 movs=1 soma=-3` |
| L3 | `FOR UPDATE`: `SAIDA` de 4 (T1) e `AJUSTE` para 8 (T2) sobre 10 | T2 esperou, leu 6 e gravou delta +2. `saldo=8 movs=2 soma=-2` (= 8 - 10): invariante preservada |
| L4 | `UPDATE pecas SET quantidade_estoque = quantidade_estoque - 3 WHERE id = 1 AND quantidade_estoque >= 3` em duas sessões, sobre 5 | uma sessão com 1 linha afetada e a outra com 0. Saldo 2 |
| L5 | T1 segura `FOR UPDATE` por 6 s; T2 roda `SET SESSION innodb_lock_wait_timeout=3` e pede `FOR UPDATE` | T2 recebeu `ERROR 1205 (HY000) Lock wait timeout exceeded` cerca de 3,1 s depois de começar (31,673 s → 34,770 s) |
| L6 | T1 segura `FOR UPDATE` por 3 s; T2 faz `SELECT` simples | T2 leu na hora, sem esperar: leitura consistente não espera lock de escrita |
| L7 | `UPDATE pecas SET quantidade_estoque = -1` | `ERROR 3819 Check constraint 'ck_pecas_quantidade_nao_negativa' is violated` |

Nota sobre L2: o `now(3)` do MySQL marca o **início** do comando, por isso o horário impresso por T2 é anterior ao commit de T1. O que prova a espera é o valor lido, 2, que só existe depois do commit de T1.

Não verificado nesta etapa: o SQL que o Hibernate 7 gera para `@Lock(PESSIMISTIC_WRITE)` no MySQL (esperado: `for update`), a tradução do 1205 para `CannotAcquireLockException` pelo caminho JPA e o efeito de `sessionVariables` do Connector/J dentro do Hikari. Tudo isso fica nos testes da Confirmação.

## Fatores de decisão

* F1. US-EST-07: duas `SAIDA` de 3 simultâneas sobre saldo 5 terminam com uma aceita, a outra recusada pela regra de saldo, saldo 2 e uma movimentação gravada.
* F2. Invariante do ADR-045: depois de qualquer intercalação de `ENTRADA`, `SAIDA`, `AJUSTE` e PUT de peça, `SUM(movimentacoes_estoque.quantidade)` da peça é igual a `pecas.quantidade_estoque` (para peças criadas depois da V12).
* F3. Sem migration nova e sem dependência nova no `pom.xml` (G5 do ADR-045: a F16 não tem migration).
* F4. Espera máxima por disputa da mesma peça de até 3 s, seguida de 409 `GRAVACAO_SIMULTANEA`. Fica abaixo do teto de 5 s da premissa 12 do PRD da F05a e alinhada aos 3 s do ADR-046.
* F5. `GET /api/v1/pecas` e o histórico nunca esperam lock.
* F6. Uma regra só, que a baixa de estoque da OS (Sprint 04) reusa sem caso especial.
* F7. Custo de manutenção: uma consulta nova no repository, nenhuma classe de infraestrutura nova, nenhuma nova tentativa automática.

## Opções consideradas

* A. Manter como está: `findById`, saldo calculado em Java e `save`.
* B. Lock otimista com `@Version` em `Peca`.
* C. Lock pessimista: leitura da peça com `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`) em toda escrita na linha, e `innodb_lock_wait_timeout` de 3 s na sessão.
* D. `UPDATE` condicional atômico (`quantidade_estoque = quantidade_estoque - :q WHERE id = :id AND quantidade_estoque >= :q`), que o ADR-045 citava.
* E. Isolamento `SERIALIZABLE` nas transações de estoque.

## Resultado da decisão

Opção escolhida: "C", porque é a única que atende F1 a F7 juntos, com prova em L2, L3, L5, L6 e L7.

* A falha em F1 e F2 (L1).
* B precisa da coluna `versao` (falha F3). Além disso, o perdedor recebe `OptimisticLockException`. Para responder pela regra de saldo, como pede o US-EST-07, o service teria de tentar de novo, o que falha F7.
* D atende F1 para `SAIDA` (L4). O `AJUSTE`, porém, precisa do saldo anterior para gravar o delta, e o MySQL não devolve o valor antigo num `UPDATE` (não há `RETURNING`). Seria preciso ler antes, e a corrida volta, ou usar variável de sessão em SQL nativo, o que falha F2 na prática e F7. D também não resolve o PUT da F15 e deixa a entidade em memória desatualizada depois do `UPDATE` nativo.
* E, pelo funcionamento conhecido do InnoDB (não provado nesta etapa), transforma a leitura em lock compartilhado. As duas transações leem, as duas pedem lock exclusivo, e o resultado é deadlock 1213 e 409 (ADR-027), não a recusa por saldo. Falha F1.

### Regras normativas

1. **Leitura com lock.** O `PecaRepository` ganha um método com lock:

   ```java
   @Lock(LockModeType.PESSIMISTIC_WRITE)
   @Query("select p from Peca p where p.id = :id")
   Optional<Peca> buscarParaAtualizar(@Param("id") Long id);
   ```

2. **Toda escrita numa linha existente de `pecas` passa por `buscarParaAtualizar`, dentro de `@Transactional` no `service`.** Vale para a movimentação (F16), para o PUT de peça (F15, que não muda a quantidade mas regrava a linha) e para a baixa da OS (Sprint 04). A criação (F14) não precisa de lock, porque a linha ainda não existe. A `ENTRADA` "Estoque inicial" vai na mesma transação do `INSERT` da peça.
3. **Ordem dentro da transação da movimentação** (`MovimentacaoEstoqueService`):
   1. `buscarParaAtualizar(pecaId)`. Se vier vazio, `PecaNaoEncontradaException` (404, `PECA_NAO_ENCONTRADA`, ADR-041).
   2. Delta pelo tipo: `ENTRADA` soma a quantidade; `SAIDA` subtrai a quantidade; `AJUSTE` grava `quantidadeFinal - saldoLido`. O saldo lido é o que está sob lock.
   3. Se `saldoLido + delta < 0`, lança a exceção de estoque insuficiente. O rollback desfaz tudo e nada é gravado (US-EST-03).
   4. `peca.setQuantidadeEstoque(saldoLido + delta)`, gravado por dirty checking.
   5. `INSERT` da movimentação com `usuario_id` do `sub` do JWT e `data_movimento` do `Clock` (ADR-045).
   6. Commit, que libera o lock.
4. **O lock dura só o necessário.** A validação de corpo (Bean Validation, 400) acontece no controller, antes da transação, então requisição inválida não pega lock. Dentro da transação não há chamada HTTP, envio de mensagem nem leitura de outra peça fora da regra 5.
5. **Mais de uma peça na mesma transação** (Sprint 04): o lock é tomado numa consulta só, `where p.id in :ids order by p.id`, com `PESSIMISTIC_WRITE`, sempre em ordem crescente de `id`. Assim, duas OS com as mesmas peças não travam uma à outra em ordem cruzada. Deadlock que ainda assim aconteça vira 409 pelo ADR-027.
6. **Espera de lock limitada a 3 s, na sessão do banco.** Em `application.yml`, dentro do bloco `spring.datasource.hikari.data-source-properties` que o ADR-046 já usa:

   ```yaml
   sessionVariables: innodb_lock_wait_timeout=${DB_LOCK_WAIT_TIMEOUT_S:3}
   ```

   Vale para toda conexão do pool. Com isso, nenhum `UPDATE` da API, de qualquer tabela, espera os 50 s padrão do servidor. O 1205 sai como `CannotAcquireLockException`, filha de `PessimisticLockingFailureException`, e o handler do ADR-027 já responde 409 `GRAVACAO_SIMULTANEA`, sem log e sem nova tentativa. O README e o `.env.example` ganham a variável (PERGAMINHO).
   * Descartado: a dica `jakarta.persistence.lock.timeout` na consulta. Pelo que conheço do dialeto MySQL do Hibernate, ele só traduz `0` (`NOWAIT`) e "pular travados", e não um tempo em milissegundos. É suposição não testada. A variável de sessão é do próprio banco e foi provada em L5.
7. **Barreira final no banco:** `ck_pecas_quantidade_nao_negativa` da V12 (ADR-045, provado em L7). Se um bug no service deixar passar, o banco recusa, a requisição cai no 500 genérico e nenhum saldo negativo é gravado.
8. **Sem mudança de contrato HTTP.** Este ADR não cria status nem código de erro. O status de `ESTOQUE_INSUFICIENTE` (400 pelo US-EST-03 e pelo US-EST-07, ou 422 pelo mapeamento de `AppError` do ADR-011) continua sendo decisão da F16, como diz o ADR-041.

### Fluxo e ameaças

```mermaid
sequenceDiagram
    participant A as App F36, requisição 1
    participant B as App F36, requisição 2
    participant Ctl as Controller de movimentação
    participant Svc as MovimentacaoEstoqueService
    participant DB as MySQL (pecas, movimentacoes_estoque)
    A->>Ctl: POST /api/v1/pecas/{id}/movimentacoes SAIDA 3 (JWT)
    Ctl->>Svc: registrar(id, request, sub do JWT)
    Svc->>DB: SELECT ... FOR UPDATE (pega o lock, saldo 5)
    B->>Ctl: POST /api/v1/pecas/{id}/movimentacoes SAIDA 3 (JWT)
    Ctl->>Svc: registrar(id, request, sub do JWT)
    Svc->>DB: SELECT ... FOR UPDATE (espera, no máximo 3 s)
    Svc->>DB: requisição 1: UPDATE saldo 2, INSERT movimentação -3, COMMIT
    Ctl-->>A: 201
    DB-->>Svc: requisição 2 recebe o lock com saldo 2
    Svc->>Svc: 2 - 3 < 0: estoque insuficiente, rollback
    Ctl-->>B: recusa por saldo (status fechado na F16)
```

Dado pessoal: o lock não cria, não lê e não expõe dado pessoal novo. O fluxo de `usuario_id` é o do ADR-045: entra pelo `sub` do JWT, fica como referência e sai só como nome no histórico, com base legal LGPD art. 7, IX e retenção permanente (premissa 9 e D1). A D5 continua aberta. O 409 de espera de lock não gera log (ADR-027). A linha de log da movimentação leva `usuarioId`, `pecaId`, `tipo` e `delta`, nunca o e-mail. A máscara de e-mail da tarefa 10 serve para o caso de algum log precisar dele.

| Ameaça (STRIDE) | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering | saldo negativo ou perda de escrita por concorrência | lock na linha (regras 1 a 3) e `CHECK` da V12 | IT concorrente da Confirmação |
| Tampering | PUT de peça regravando saldo antigo | o PUT também lê com `buscarParaAtualizar` (regra 2) | IT de PUT e `SAIDA` juntos |
| Repudiation | histórico que não bate com o saldo | delta calculado sob lock; invariante `SUM = saldo` | asserção da invariante no IT |
| Denial of service | rajada de movimentações na mesma peça ocupando conexões do pool | espera de lock de no máximo 3 s, depois 409; lock só pelo tempo de um `SELECT`, um `UPDATE` e um `INSERT` | IT de espera de lock |
| Denial of service | deadlock entre transações com várias peças (Sprint 04) | ordem crescente de `id` (regra 5) e 409 pelo ADR-027 | IT da F19 ou da F20 |
| Information disclosure | detalhe de SQL no 409 ou no 500 | handlers do ADR-011 e do ADR-027 com mensagem fixa | testes existentes do handler |

### Consequências

* Bom, porque a regra de saldo fica num lugar só (o service), escrita em Java legível, e vale igual para `ENTRADA`, `SAIDA`, `AJUSTE`, PUT e baixa da OS.
* Bom, porque quem perde a disputa recebe a resposta de negócio correta (saldo insuficiente), e não um conflito técnico, sem nova tentativa.
* Bom, porque não há migration nem dependência nova. O custo é um método de repository e uma linha de configuração.
* Bom, porque a espera de lock de 3 s passa a valer para todos os `UPDATE` da API, que hoje herdam 50 s do servidor.
* Ruim, porque movimentações na mesma peça passam a ser processadas uma de cada vez. No volume de uma oficina (poucas por minuto) isso não se nota. Peças diferentes não disputam lock.
* Ruim, porque o `innodb_lock_wait_timeout` de 3 s é global no pool. Uma operação legítima que espere mais de 3 s por um lock passa a falhar com 409. Hoje nenhuma operação da API segura lock por tanto tempo.
* Ruim, porque a regra 2 depende de disciplina: um `findById` seguido de `save` em peça volta a abrir a corrida. A Confirmação tem um `grep` e um item de revisão para isso.
* Neutro, porque a leitura sem lock (lista e histórico) continua vendo o último saldo confirmado, como antes (L6).

### Risco residual

* A tradução do 1205 pelo caminho Hibernate pode chegar ao handler como outra classe. O tratamento é o do ADR-027: o ESPRESSO acrescenta essa classe ao mesmo handler, e não ao handler genérico.
* Se o Hikari não repassar `sessionVariables` ao Connector/J, a espera volta a 50 s sem nenhum erro visível. Mitigação: o IT lê `@@SESSION.innodb_lock_wait_timeout` pela própria aplicação.
* Teste de concorrência é não determinístico. Mitigação: o IT usa `CountDownLatch` para soltar as duas requisições juntas, repete o cenário 20 vezes e só afirma o que vale em qualquer ordem (um 201, uma recusa por saldo, saldo 2, uma movimentação).
* Peças criadas antes da V12 não têm `ENTRADA` inicial, e para elas a invariante não fecha (aceito no ADR-045).
* Um `UPDATE` feito por script direto no banco não passa pelo lock da aplicação. Nesse caso, só o `CHECK` protege.

### Confirmação

* `MovimentacaoEstoqueConcorrenciaIT` (Testcontainers `mysql:8.4`, migrations do zero, F16), cada cenário repetido 20 vezes:
  * duas `SAIDA` de 3 sobre saldo 5, soltas juntas: um 201 e uma recusa por saldo; saldo final 2; uma movimentação; `SUM(quantidade)` igual ao saldo;
  * `SAIDA` de 4 e `AJUSTE` para 8 sobre 10, soltos juntos: saldo final 8 e `SUM(quantidade)` igual ao saldo, nas duas ordens possíveis;
  * PUT de peça (F15) e `SAIDA` juntos: a `SAIDA` não é desfeita.
* IT de espera de lock: outra thread segura `SELECT ... FOR UPDATE` na peça por 5 s via `JdbcTemplate`. O POST de movimentação responde 409 com `codigo` `GRAVACAO_SIMULTANEA` em até 3,5 s, e nada é gravado.
* IT de configuração: `SELECT @@SESSION.innodb_lock_wait_timeout` pela `DataSource` da aplicação devolve `3`.
* Teste unitário do `MovimentacaoEstoqueService`, com repository simulado: delta do `AJUSTE` calculado a partir do saldo lido; `SAIDA` maior que o saldo lança a exceção e não grava movimentação.
* `git grep -n "PESSIMISTIC_WRITE" -- apps/api/src/main` mostra só o `PecaRepository` (um método agora, e o de várias peças quando a Sprint 04 chegar).
* `git grep -n "setQuantidadeEstoque" -- apps/api/src/main` mostra só o `MovimentacaoEstoqueService` e a criação no `PecaService` (F14).
* Na revisão dos PRs da F15, da F16 e da Sprint 04, o CRIVO confere que nenhuma escrita em peça existente usa `findById`.

## Prós e contras das opções

### A. Manter como está

* Bom, porque não exige nenhum código a mais.
* Ruim, porque perde escrita e aceita duas saídas que o saldo não cobre (L1). Falha F1 e F2.
* Custo do descarte: nenhum.

### B. Lock otimista com `@Version`

* Bom, porque não segura lock no banco: leitores e escritores nunca esperam.
* Bom, porque protege também o PUT da F15 sem depender de disciplina.
* Ruim, porque exige a coluna `versao` em `pecas` e migration nova (falha F3).
* Ruim, porque quem perde recebe conflito técnico. Para responder pela regra de saldo, como pede o US-EST-07, o service precisaria de nova tentativa (falha F7), e o ADR-027 recusou nova tentativa automática.
* Custo do descarte: abrimos mão de nunca esperar por lock, o que não faz diferença no volume de uma oficina.

### C. Lock pessimista na linha (escolhida)

* Bom, porque a segunda transação lê o saldo já atualizado e a regra de negócio responde (L2, L3).
* Bom, porque não precisa de migration nem de dependência, e a leitura não espera (L6).
* Ruim, porque serializa as escritas por peça e depende de disciplina (regra 2).
* Ruim, porque o tempo de espera de lock é global no pool.

### D. `UPDATE` condicional atômico

* Bom, porque é uma instrução só, sem lock explícito nem espera longa, e resolve a `SAIDA` (L4).
* Ruim, porque o `AJUSTE` não consegue o saldo anterior de forma atômica no MySQL, e o delta do histórico pode sair errado (falha F2).
* Ruim, porque 0 linha afetada não distingue "peça inexistente" de "saldo insuficiente" sem outra consulta, e a entidade em memória fica desatualizada.
* Ruim, porque não cobre o PUT da F15.
* Custo do descarte: uma ida a menos ao banco por movimentação, irrelevante neste volume.

### E. `SERIALIZABLE`

* Bom, porque não exige mudar a consulta.
* Ruim, porque o conflito vira deadlock e 409, e não a recusa por saldo (falha F1), e o isolamento precisa ser configurado por transação.
* Custo do descarte: nenhum.

## Mais informações

* Reprodução da evidência: num `mysql:8.4` descartável, abrir duas sessões; na primeira, `START TRANSACTION; SELECT quantidade_estoque FROM pecas WHERE id=1 FOR UPDATE; DO SLEEP(6); COMMIT;`; na segunda, 0,5 s depois, `SET SESSION innodb_lock_wait_timeout=3; START TRANSACTION; SELECT quantidade_estoque FROM pecas WHERE id=1 FOR UPDATE;`, que deve dar 1205 em cerca de 3 s (L5). L1 a L4 seguem o mesmo molde, com os comandos da tabela de evidência.
* Pendências (revisão de 2026-12-22): aplicar o `sessionVariables` da regra 6 na F16 (ver "Revisão de 2026-12-22"); aceite da pessoa; revisão do VIGIA (ameaças) e do ANCORA (variável `DB_LOCK_WAIT_TIMEOUT_S`); status de `ESTOQUE_INSUFICIENTE` no ADR da F16; aceite do ADR-045 (V12 com o `CHECK`); variável no README e no `.env.example` (PERGAMINHO).
* Pela regra da casa, a F15, a F16 e a baixa de estoque da Sprint 04 só começam depois do aceite deste ADR. A F05a não implementa nada dele.
* Revisitar se a oficina passar a ter integração automática de estoque (compra, leitor de código de barras) com muitas escritas por segundo na mesma peça.
