# API de parcelas

A listagem `GET /api/v1/parcelas` (F07a) está descrita em `docs/architecture/arquitetura-backend.md`.

## Resumo das parcelas em aberto (F52)

`GET /api/v1/parcelas/resumo`

**Autenticação:** `Authorization: Bearer <token>`; qualquer perfil (`ADMIN` ou `FUNCIONARIO`). Somente leitura, sem parâmetros.

Resposta `200` (valores do cenário US-RES-01, conferidos em `ParcelaResumoIT`, não por `curl`):

```json
{ "totalAReceber": 3190.00, "totalEmAtraso": 920.00, "quantidadeEmAberto": 4 }
```

| Campo | Significado |
|---|---|
| `totalAReceber` | soma dos saldos (previsto menos pago) das parcelas em aberto, incluindo as atrasadas |
| `totalEmAtraso` | parte do `totalAReceber` que está em atraso |
| `quantidadeEmAberto` | número de parcelas com saldo maior que zero |

Regras, as mesmas da listagem:

- Em atraso: vencimento anterior a hoje em `America/Sao_Paulo`; o que vence hoje ainda não está em atraso.
- Parcela paga, inclusive com valor acima do previsto, não entra e não abate o saldo de outra.
- Sem parcela em aberto: `0.00`, `0.00` e `0`.

| Status | Quando |
|---|---|
| `401` | token ausente, inválido ou expirado |
| `500` | falha inesperada, como a do banco; mensagem fixa, sem totais, SQL ou stack trace |

Dados pessoais: a resposta não tem nenhum. O log leva só a quantidade e o id do usuário.
