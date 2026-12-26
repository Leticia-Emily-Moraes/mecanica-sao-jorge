# F22 (F07b): registro de pagamento, ajustes do card

Data: 2026-12-24. Autoria: CARTOGRAFO, a partir das decisões da pessoa dona do produto na revisão da F22.

O card fica no app da squad e não pode ser editado por aqui. Este arquivo guarda o texto novo para copiar no card. Enquanto isso não acontece, vale o que está aqui.

## Decisões da revisão

| Tema | Decisão |
|---|---|
| Ordem com a F32 | A F32 não é pré-condição da F22. Ordem: F22 e depois F32 |
| ADR-064 (transação única) e ADR-065 (lock na parcela) | Aceitos |
| Nomes de campo | camelCase, conforme o contrato em [arquitetura-backend.md](../architecture/arquitetura-backend.md) |

## Premissa 6: texto novo

> 6. Pagamentos simultâneos na mesma parcela são processados um por vez (ADR-065). A soma dos pagamentos nunca passa do valor previsto: quem chega depois e não cabe no saldo recebe 422. Se a espera passar de 3 s, a resposta é 409 e nada é gravado. Continua como risco aceito o envio repetido de um pagamento parcial que ainda cabe no saldo (por exemplo, 40,00 duas vezes em 100,00). A F43 reduz esse risco desabilitando o botão durante a requisição.

O item "Controle de concorrência entre pagamentos simultâneos" sai de "Fora do escopo".

## Nomes de campo

Valem para o escopo e para os critérios 2, 3, 10, 11 e 12.

| No card original | No contrato |
|---|---|
| `forma_pagamento` | `formaPagamento` |
| id do lançamento | `lancamentoId` |
| `valor_previsto` | `parcela.valorPrevisto` |
| `total_pago` | `parcela.valorPago` |
| `saldo_restante` | `parcela.saldo` |
| `status` da parcela | `parcela.status` |

`id`, `valor` e `data` não mudam. Na entrada, `forma_pagamento` também é aceito, como já acontece na criação de OS. O nome do campo no erro é sempre `formaPagamento`.

`forma_pagamento` e `pagamento_id` continuam sendo os nomes das colunas no banco.

## Dúvidas do card

| Dúvida | Situação |
|---|---|
| D1, lista de formas | Resolvida no card |
| D2, parcela de OS cancelada | Não acontece hoje: parcela só nasce em OS `FINALIZADA` ou `ENTREGUE`, que não vão para `CANCELADA`. Sem código na F22 (ADR-065) |
| D3, vencida com pagamento parcial | `ATRASADO`, pela precedência da F07a |
| D4, dono da migration | F22, pela V17. A coluna `pagamento_id` já existe desde a V2 |

## Ainda depende da oficina ou da contabilidade

- Confirmar que o financeiro não precisa separar débito, crédito e transferência (premissa 8).
- Confirmar base legal e retenção de 5 anos.
