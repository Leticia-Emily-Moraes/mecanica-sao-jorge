---
status: aceito
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA]
---

# Gravar pagamento e lançamento financeiro numa transação única, com o FinanceiroService como ponto único de escrita

Histórico de status:

* 2026-12-24: proposto (F22, CARTOGRAFO).
* 2026-12-24: aceito pela pessoa dona do produto, na revisão da F22. A F32 deixa de ser pré-condição: a ordem é F22 e depois F32.

Vínculos: F22; vale também para F23, F31 e F32. Par do [ADR-065](ADR-065-serializar-pagamentos-da-parcela-com-lock-pessimista-na-linha-da-parcela.md) (concorrência). Usa sem mudar o ADR-003 e o ADR-013 (Flyway aditivo), o ADR-006 (enum como texto) e o ADR-039 (relógio e fuso). Segue o desenho do ADR-050 (peça e movimentação na mesma transação).

## Contexto e problema

Cada recebimento precisa virar um `Pagamento` e um lançamento `ENTRADA` em `financeiro`. Se só um dos dois for gravado, o saldo da parcela e o caixa passam a discordar sem ninguém perceber. A V2 tem `financeiro.pagamento_id`, mas não tem `financeiro.valor`, a data do lançamento nem a data do pagamento. Quem grava o lançamento, em que transação e com quais colunas?

A F32 (lançamento manual) também vai gravar em `financeiro`. Ela está `Pronta`, sem código em nenhuma branch: não existe uma classe `Lancamento` para reaproveitar. O que existe é a entidade `Financeiro`, da F02.

## Fatores de decisão

* F1. Atomicidade: falha em qualquer das duas gravações deixa 0 pagamentos e 0 lançamentos.
* F2. Exatamente 1 lançamento por pagamento, com repetição barrada também pelo banco.
* F3. A F32 grava o lançamento manual sem outra classe de escrita e sem recriar coluna.
* F4. 0 dependências novas e 1 migration aditiva.
* F5. O dia gravado é o dia de `America/Sao_Paulo`, inclusive entre 21h e 24h.

## Opções consideradas

* A. Uma transação no `PagamentoService`, que chama o `FinanceiroService` com propagação `MANDATORY`.
* B. Evento de domínio, com `@TransactionalEventListener` gravando o lançamento depois do commit.
* C. Trigger no MySQL que cria o lançamento no `INSERT` do pagamento.
* D. Não gravar o lançamento: derivar as entradas de `pagamentos` na leitura.

## Resultado da decisão

Opção escolhida: "A", porque é a única que atende F1 a F5 com a regra visível no service.

* B falha F1: o pagamento já foi confirmado quando o lançamento falha.
* C atende F1, mas tira a regra de negócio do service (regra da casa), e o id do lançamento só chega à resposta com outra consulta.
* D contraria o `CLAUDE.md` e o critério 1, que pedem o lançamento gravado com `pagamento_id`.

### Regras normativas

1. **Dono da transação.** `PagamentoService.registrar` tem `@Transactional` e grava o pagamento, depois o lançamento. Nenhuma exceção é capturada entre as duas gravações.
2. **Ponto único de escrita.** Só o `FinanceiroService` usa `FinanceiroRepository.save`. A F22 cria `registrarEntrada(Pagamento)`, com `@Transactional(propagation = Propagation.MANDATORY)`: chamar fora de uma transação falha em vez de gravar sozinho. A F32 acrescenta o método do lançamento manual na mesma classe.
3. **Nome.** A entidade continua `Financeiro`. Não se cria `Lancamento`: seriam duas classes para a mesma tabela.
4. **Cópia.** `tipo = ENTRADA`, `valor` e `data_movimento` iguais aos do pagamento, `ordem` igual à da parcela e `pagamento` preenchido. A forma de pagamento não é copiada: a F23 a lê pelo `pagamento_id`.
5. **Datas são `DATE` e `LocalDate`.** O service calcula hoje com `clock.withZone(America/Sao_Paulo)`. As colunas não têm default: o `CURRENT_DATE` do banco segue o fuso da sessão, não o da oficina.
6. **Imutável.** Não há `PUT`, `PATCH` nem `DELETE` de pagamento ou de lançamento.

### Migration (V17, número a confirmar no rebase)

`V17__adicionar_data_em_pagamentos_e_valor_e_data_em_financeiro.sql`:

```sql
ALTER TABLE pagamentos
    ADD COLUMN data_pagamento DATE NOT NULL,
    ADD CONSTRAINT ck_pagamento_valor_positivo CHECK (valor > 0);
ALTER TABLE financeiro
    ADD COLUMN valor DECIMAL(10, 2) NOT NULL,
    ADD COLUMN data_movimento DATE NOT NULL,
    ADD CONSTRAINT ck_financeiro_valor_positivo CHECK (valor > 0),
    ADD CONSTRAINT uk_financeiro_pagamento UNIQUE (pagamento_id);
```

Isto resolve a **D4** da F22: `pagamento_id` já existe desde a V2, e a F31 não cria coluna. `financeiro.descricao` fica com a F32. O índice por data fica com a F31.

Prova em `mysql:8.4` (8.4.13), contêiner descartável, dado fictício, V1 a V16 aplicadas antes:

| # | Cenário | Resultado |
|---|---|---|
| D1 | V17 com um pagamento antigo, sem data | erro `1292`: falha em vez de inventar data, antes de alterar `financeiro` |
| D2 | V17 sem pagamentos | aplicada |
| D3 | Índices de `financeiro` | `uk_financeiro_pagamento` substitui o índice criado pela FK |
| D4 | `INSERT` de pagamento sem data | erro `1364` |
| D5 | Pagamento com valor zero | erro `3819` |
| D6 | `INSERT` de 10,005 direto no banco | grava **10,01** sem erro: a recusa de 3 casas tem de ser na API |
| D7 | Dois lançamentos sem pagamento; dois com o mesmo `pagamento_id` | os dois primeiros passam; o repetido dá `1062` |
| C8 | Lançamento falha depois do `INSERT` do pagamento e a conexão fecha sem commit | 0 pagamentos e 0 lançamentos |

O script rodou por cliente `mysql`. O mesmo comportamento pelo Flyway, pelo Hibernate e pela API não foi verificado: fica para a Confirmação.

### Consequências

* Bom, porque saldo da parcela e caixa não divergem por falha parcial.
* Bom, porque a F32 encontra `valor`, `data_movimento` e o service prontos.
* Bom, porque `data_pagamento` dá a data de que o prazo R1 da política de dados precisa (achado A6).
* Ruim, porque valor e data ficam em dois lugares. Só a imutabilidade (regra 6) os mantém iguais: um estorno futuro precisa tratar os dois.
* Ruim, porque a V17 falha em banco local que tenha pagamento inserido à mão. A saída é recriar o banco local.
* Ruim, porque a F32 passa a depender da V17. Se as duas andarem em paralelo, criam a mesma coluna duas vezes.

### Confirmação

* IT com a gravação do lançamento forçada a falhar: 0 pagamentos, 0 lançamentos, e o `GET /api/v1/parcelas` mostra o mesmo saldo e status.
* IT com dois pagamentos na parcela: 2 lançamentos `ENTRADA`, cada um com seu `pagamento_id`, valor e data.
* IT com relógio fixo às 22h de São Paulo: as duas colunas têm o dia local, não o dia UTC.
* IT que chama `registrarEntrada` fora de transação: falha e não grava.
* Revisão de PR: `FinanceiroRepository` só é injetado no `FinanceiroService`.

## Prós e contras das opções

### A. Transação única no service

* Bom, porque usa só o `@Transactional` que o projeto já tem.
* Neutro, porque repete o desenho de peça e movimentação.
* Ruim, porque `MANDATORY` só é conferido em execução, não na compilação.

### B. Evento depois do commit

* Bom, porque `PagamentoService` não conhece `FinanceiroService`.
* Neutro, porque o Spring já traz o mecanismo.
* Ruim, porque exige reprocessamento e conciliação para o lançamento perdido, e o 201 não teria o id do lançamento.

### C. Trigger

* Bom, porque vale até para `INSERT` manual no banco.
* Neutro, porque o Flyway versiona trigger.
* Ruim, porque a regra sai do Java, não é coberta por teste de service e pede uma consulta a mais para o id.

### D. Derivar na leitura

* Bom, porque não há dado duplicado.
* Neutro, porque o volume é pequeno.
* Ruim, porque a F31 teria de unir `pagamentos` e lançamentos manuais em toda página, filtro e total.

## Mais informações

* **Risco residual 1:** não há coluna de autor no pagamento. O id do usuário fica só no log. Se a oficina pedir auditoria de caixa, é coluna nova (`usuario_id`, como no ADR-053) e linha nova no registro LGPD.
* **Risco residual 2:** pagamento digitado errado não tem correção pelo sistema nesta fase.
* O protótipo da F28 (D9) não mostra campo de data: a data é a do registro. O contrato aceita `data` opcional, então a tela pode omitir o campo.
* Pendência: a F32 só começa depois do merge da F22, porque usa as colunas da V17.
* Revisitar quando houver estorno, conciliação bancária ou outra aplicação gravando em `pagamentos`.
