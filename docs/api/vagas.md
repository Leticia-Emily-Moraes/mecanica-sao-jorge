# Vagas da garagem (F48)

São 3 vagas fixas (números 1, 2 e 3), sem cadastro. Todas as rotas exigem `Authorization: Bearer <token>`; `ADMIN` e `FUNCIONARIO` têm o mesmo acesso. `{id}` é o `id` devolvido pela listagem (hoje igual ao número).

Exemplos com dados fictícios, montados a partir do contrato coberto por `VagaIT` (não são captura de um servidor no ar).

## GET /api/v1/vagas

200, todas as vagas por número. `ocupadaDesde` é ISO 8601 em UTC, com até microssegundos.

```json
[
  {
    "id": 1,
    "numero": 1,
    "veiculo": { "id": 12, "modelo": "Uno", "placa": "ABC1D23" },
    "ocupadaDesde": "2026-12-25T12:30:00.123456Z"
  },
  { "id": 2, "numero": 2, "veiculo": null, "ocupadaDesde": null },
  { "id": 3, "numero": 3, "veiculo": null, "ocupadaDesde": null }
]
```

## PUT /api/v1/vagas/{id}/ocupacao

```json
{ "veiculoId": 12 }
```

200 com a vaga (mesmo formato de um item da listagem). A data de entrada é a hora do servidor; campo de data no corpo é ignorado. Repetir com o mesmo veículo devolve 200 e mantém a data original. Para trocar o carro, libere antes.

## DELETE /api/v1/vagas/{id}/ocupacao

204 sem corpo, em vaga ocupada ou já livre. Apaga o veículo e a data de entrada.

## Erros

Formato padrão (`timestamp`, `status`, `erro`, `codigo`, `mensagem`, `path`, `erros`). Decidir por `codigo`.

| Status | `codigo` | Quando |
|---|---|---|
| 400 | `VALIDACAO_CAMPO` | `veiculoId` ausente, nulo, não inteiro, zero ou negativo (`erros[0].campo` = `veiculoId`) |
| 400 | `CORPO_INVALIDO` | JSON malformado, corpo ausente ou que não é objeto |
| 400 | `PARAMETRO_INVALIDO` | `{id}` não numérico, zero ou negativo |
| 401 | `NAO_AUTENTICADO` | token ausente, inválido ou expirado |
| 404 | `VAGA_NAO_ENCONTRADA` | vaga inexistente (`PUT` e `DELETE`) |
| 404 | `VEICULO_NAO_ENCONTRADO` | veículo inexistente (`PUT`) |
| 409 | `VAGA_OCUPADA` | "Vaga já ocupada. Libere a vaga antes de ocupar" |
| 409 | `VEICULO_EM_OUTRA_VAGA` | "Veículo já está em outra vaga" |
| 409 | `GRAVACAO_SIMULTANEA` | espera de lock esgotada |
| 415 | `TIPO_CONTEUDO_NAO_SUPORTADO` | `PUT` sem `application/json` |

## Dados pessoais

A resposta traz id, modelo e placa do veículo e a data de entrada; nunca nome, CPF ou telefone. O log leva só ids. Finalidade, base legal (a confirmar) e retenção em `docs/security/lgpd-registro-dados-pessoais.md`.
