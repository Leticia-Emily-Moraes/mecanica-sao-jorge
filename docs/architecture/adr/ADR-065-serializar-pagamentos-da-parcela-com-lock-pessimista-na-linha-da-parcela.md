---
status: aceito
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, ESPRESSO, CRIVO, VIGIA]
---

# Serializar os pagamentos da parcela com lock pessimista na linha da parcela

Histórico de status:

* 2026-12-24: proposto (F22, CARTOGRAFO).
* 2026-12-24: aceito pela pessoa dona do produto, na revisão da F22. A concorrência entra no escopo e a premissa 6 do card muda.

Vínculos: F22 e F43. Par do [ADR-064](ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md) (transação única). Mesmo mecanismo do ADR-047 (peça, espera de 3 s) e do ADR-060 (OS). Usa sem mudar o ADR-027 (409 sem nova tentativa).

**Mudança de escopo.** A premissa 6 original do card da F22 deixava a concorrência fora desta fase. A instrução do comandante pediu a proteção, e o aceite a confirmou. O texto novo está em [`F22-registro-pagamento.md`](../../product/F22-registro-pagamento.md). O motivo: o custo é um método de repository, e o erro evitado é dinheiro registrado a mais, que não tem estorno nesta fase.

## Contexto e problema

O saldo não é coluna: é o valor previsto menos a soma dos pagamentos. Duas requisições simultâneas podem ler o mesmo saldo, aprovar os dois valores e gravar mais do que a parcela deve. Isso acontece com duas pessoas ou com dois toques no botão. Como impedir que a soma dos pagamentos passe do valor previsto?

### Evidência

`mysql:8.4` (8.4.13, `REPEATABLE-READ`), com V1 a V16 e a V17 do ADR-064, parcela de 100,00, duas sessões pagando 60,00 e espera de lock de 3 s:

| # | Cenário | Resultado |
|---|---|---|
| C1 | Sem lock | as duas gravam: total **120,00** |
| C2 | `SELECT ... FOR UPDATE` da parcela como **primeira** consulta | a segunda espera, lê 60,00 pagos e é recusada: total 60,00 e 1 lançamento |
| C3 | Leitura comum **antes** do `FOR UPDATE` | total **120,00**: a leitura fixou o snapshot, e a soma saiu velha mesmo com o lock |
| C4 | Parcelas diferentes da mesma OS | as duas gravam sem esperar (a segunda em 0,1 s) |
| C5 | Parcela presa por 6 s | erro `1205` em 3,1 s, nada gravado |
| C6 | OS presa por 6 s | erro `1205` em 3,1 s, nada gravado: a FK `financeiro.ordem_id` espera a linha da OS |
| C7 | OS presa por 1,5 s | espera e grava |

O teste foi por SQL direto. Hibernate e API ficam para os ITs da Confirmação.

## Fatores de decisão

* F1. `SUM(pagamentos.valor) <= parcelas.valor_previsto` em 100% dos casos.
* F2. Quem perde a disputa recebe a regra de negócio (422), e não um conflito técnico, se a espera ficar abaixo de 3 s.
* F3. Pagar parcelas diferentes não gera fila.
* F4. 0 colunas e 0 dependências a mais.

## Opções consideradas

* A. Manter como está na premissa 6: sem proteção na API, botão desabilitado na F43.
* B. Lock pessimista na linha da parcela.
* C. Lock otimista com `@Version` na `Parcela`.
* D. Lock na linha da OS, com o `buscarParaAtualizar` do ADR-060.
* E. Chave de idempotência enviada pelo app.

## Resultado da decisão

Opção escolhida: "B", porque é a única que atende F1 a F4.

* A falha F1 (C1): o botão protege um aparelho, não duas pessoas.
* C falha F4 (coluna `versao`) e F2. Além disso, o `INSERT` em `pagamentos` não altera a parcela: seria preciso forçar o incremento.
* D falha F3 e exigiria ler a parcela antes, para achar a OS, o que cai em C3.
* E falha F1 (dois pagamentos legítimos e diferentes ainda passam do saldo) e F4 (tabela de chaves).

### Regras normativas

1. **Repository.** `ParcelaRepository.buscarParaAtualizar(id)`, com `@Lock(PESSIMISTIC_WRITE)` e `select p from Parcela p where p.id = :id`. Sem `join fetch`, para não travar OS e cliente.
2. **Primeira consulta da transação.** Nada é lido antes dela, nem `existsById` nem `findById`. É o que separa C2 de C3. O erro é silencioso.
3. **Soma depois do lock.** `PagamentoRepository.somarPorParcela(id)`, com `coalesce(sum(valor), 0)`.
4. **Ordem das checagens.** Data futura (400, antes de qualquer consulta), parcela existe (404), parcela quitada (422), valor maior que o saldo (422).
5. **Comparação.** `BigDecimal.compareTo` com escala 2. Sem `double` e sem arredondar a entrada.
6. **Quitada.** Vem de `CalculoStatusParcela.calcular(...) == PAGO`, a mesma função da F07a. Nenhuma regra de status é reescrita.
7. **Espera esgotada ou deadlock.** 409 `GRAVACAO_SIMULTANEA`, pelo handler que já existe. Sem nova tentativa.
8. **Ordem de locks: parcela, depois OS** (esta pela FK do lançamento). Transação que já travou a OS não pode travar parcela existente. Hoje nenhuma faz isso: a F21 só insere parcelas novas.

### Fluxo

```mermaid
sequenceDiagram
    participant App as App F43
    participant Ctl as ParcelaPagamentoController
    participant Pag as PagamentoService
    participant Fin as FinanceiroService
    participant DB as MySQL
    App->>Ctl: POST /api/v1/parcelas/{id}/pagamentos (JWT)
    Ctl->>Ctl: Bean Validation (400 sem consulta)
    Ctl->>Pag: registrar(id, request, sub do JWT)
    Pag->>Pag: data ausente vira hoje em São Paulo, futura é 400
    Pag->>DB: SELECT parcela FOR UPDATE (espera até 3 s)
    Pag->>DB: SUM(valor) dos pagamentos da parcela
    Pag->>Pag: existe (404), quitada (422), saldo (422)
    Pag->>DB: INSERT pagamentos
    Pag->>Fin: registrarEntrada(pagamento)
    Fin->>DB: INSERT financeiro (ENTRADA, pagamento_id)
    Pag->>DB: COMMIT (libera o lock)
    Ctl-->>App: 201 com pagamento, lancamentoId e parcela
    Note over Pag,DB: Qualquer exceção desfaz as duas gravações
```

### D2: parcela de OS cancelada

**Não alcançável hoje, sem código na F22.** Parcela só nasce em OS `FINALIZADA` ou `ENTREGUE` (F21), e dessas duas não se chega a `CANCELADA` (`TransicoesStatusOS`, F20). O diagrama do `CLAUDE.md` diz outra coisa ("de qualquer estado anterior a ENTREGUE"); vale o ADR-061 e o código. Uma checagem agora seria código que nenhuma requisição executa. Se alguém liberar `FINALIZADA → CANCELADA`, a D2 reabre e este ADR precisa de revisão.

### Consequências

* Bom, porque o duplo envio de um pagamento integral vira 422 "Parcela já está quitada".
* Bom, porque a F43 recebe os mesmos 409 e 422 no formato de erro que o app já trata.
* Ruim, porque o duplo envio **parcial** que cabe no saldo (40,00 duas vezes em 100,00) grava dois pagamentos válidos. Só a F43 mitiga isso.
* Ruim, porque a regra 2 é fácil de quebrar numa refatoração, sem exceção que avise.
* Ruim, porque uma mudança de status demorada na mesma OS faz o pagamento esperar (C6 e C7).

### Confirmação

ITs com Testcontainers e MySQL 8.4, com transações reais (sem `@Transactional` na classe de teste):

* Dois `POST` simultâneos de 60,00 numa parcela de 100,00: um 201, um 422, 1 pagamento e 1 lançamento.
* Lock da parcela preso por outra conexão além de 3 s: 409 `GRAVACAO_SIMULTANEA` e nada gravado.
* `TransicoesStatusOSTest` continua provando que `FINALIZADA` só vai para `ENTREGUE` (guarda da D2).
* Revisão de PR: `buscarParaAtualizar` é a primeira linha de `registrar` que toca o banco.

## Prós e contras das opções

### A. Sem proteção

* Bom, porque não há código na API.
* Neutro, porque o uso é de poucas pessoas.
* Ruim, porque o erro é silencioso, em dinheiro, e não há estorno para corrigir.

### B. Lock na parcela

* Bom, porque reaproveita o padrão, o limite de 3 s e o 409 que já existem.
* Neutro, porque a fila é só por parcela.
* Ruim, porque depende da ordem das consultas (C3).

### C. `@Version`

* Bom, porque não segura lock.
* Neutro, porque a coluna é aditiva.
* Ruim, porque exige migration e incremento forçado, e devolve conflito técnico mesmo quando os dois valores cabem no saldo.

### D. Lock na OS

* Bom, porque usa um método pronto e também barra mudança de status simultânea.
* Neutro, porque duas parcelas da mesma OS pagas ao mesmo tempo devem ser raras (suposição).
* Ruim, porque enfileira parcelas independentes e pede leitura antes do lock.

### E. Chave de idempotência

* Bom, porque é a única que resolve o duplo envio parcial.
* Neutro, porque complementa o lock, não o substitui.
* Ruim, porque pede tabela, expurgo e mudança na F43.

## Mais informações

* Contrato, ameaças e fluxo de dado pessoal: seção da F22 em [`arquitetura-backend.md`](../arquitetura-backend.md).
* Pendência: copiar a premissa 6 nova para o card, que fica no app da squad, fora do repositório.
* Revisitar se a D2 reabrir, se aparecer 409 em uso normal ou se a oficina relatar pagamento parcial em dobro (aí a opção E entra).
