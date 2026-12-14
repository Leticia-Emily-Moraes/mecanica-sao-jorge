# API de Serviços (F05a)

Uma rota, só leitura: lista os serviços do catálogo com busca por nome, filtro de ativo e paginação. Exige usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso.

`POST` e `PUT` de serviço **não existem ainda** (F11 e F12). Peças e movimentação de estoque também não (F14 a F17).

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` (OpenAPI) e `/swagger-ui.html`
- **Decisões:** ADR-032 (contrato da lista), ADR-017 (formato da página), ADR-046 (limite de espera pelo banco), em `docs/architecture/adr/`. Os ADR-032 e ADR-046 estavam como "Proposto" quando escrevi isto; confira o status antes de tratá-los como aceitos.
- **Migration:** `V9__adicionar_nome_em_servicos.sql`

> **Como os exemplos foram obtidos.** Em 2026-11-27, compilei `apps/api/target/api.jar` da branch `feat/f05a-ativo-estrito-timeout-lint` (commit `7b1a6d1`) e subi contra um MySQL 8.4 descartável (Docker, removido ao fim). Inseri à mão um usuário e quatro serviços fictícios. Rodei as chamadas com `curl` e colei as respostas. O que mudei: tirei o token, recortei cabeçalhos irrelevantes e troquei a porta de teste (8089) por `8080`. O `timestamp` dos erros muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros possíveis |
|---|---|---|---|
| `GET` | `/servicos` | `200` | 400, 401, 500 |

Os códigos batem com o `/v3/api-docs` da API que subi (`200`, `400`, `401`, `500`).

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, a resposta é `401`. Nos exemplos, `$TOKEN` guarda o campo `token` do login.

## GET /servicos

### Parâmetros de query

| Parâmetro | Obrigatório | Padrão | Regra |
|---|---|---|---|
| `q` | não | — | trecho do nome, até 100 caracteres. Não diferencia maiúscula nem acento (`OLEO` acha `Troca de óleo`). Vale como texto literal |
| `ativo` | não | — | só `true` ou `false`, **em minúsculas**. Ausente lista ativos e inativos |
| `page` | não | `0` | base 0, mínimo 0 |
| `size` | não | `20` | de 1 a 100 |

Ordem fixa: nome e, em empate, id.

### Campos de cada item

| Campo | Tipo | Observação |
|---|---|---|
| `id` | número | |
| `nome` | texto | |
| `valorPadraoMaoObra` | decimal | valor do catálogo; OS antiga guarda o próprio valor congelado |
| `tempoEstimadoHoras` | decimal ou `null` | horas decimais (`1.50`); `null` quando não informado |
| `ativo` | booleano | |

### Campos da página

`itens`, `pagina` (a pedida, base 0), `tamanho` (o `size` pedido, não a quantidade devolvida), `totalItens` e `totalPaginas` (0 sem resultado).

Não existe campo "tem próxima página". Há próxima quando `pagina + 1 < totalPaginas`.

### Requisição sem parâmetros

```bash
curl -i http://localhost:8080/api/v1/servicos -H "Authorization: Bearer $TOKEN"
```

```
HTTP/1.1 200
Content-Type: application/json

{"itens":[{"id":2,"nome":"Alinhamento e balanceamento","valorPadraoMaoObra":120.00,"tempoEstimadoHoras":1.50,"ativo":true},{"id":3,"nome":"Revisão de freios","valorPadraoMaoObra":180.00,"tempoEstimadoHoras":2.00,"ativo":true},{"id":4,"nome":"Troca de correia dentada","valorPadraoMaoObra":350.00,"tempoEstimadoHoras":null,"ativo":false},{"id":1,"nome":"Troca de óleo","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":0.50,"ativo":true}],"pagina":0,"tamanho":20,"totalItens":4,"totalPaginas":1}
```

### Busca por trecho, sem acento nem maiúscula

```bash
curl -s "http://localhost:8080/api/v1/servicos?q=OLEO" -H "Authorization: Bearer $TOKEN"
```

```json
{"itens":[{"id":1,"nome":"Troca de óleo","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":0.50,"ativo":true}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

### Busca com filtro de ativo

`q=freios&ativo=true` devolve só `Revisão de freios`. `ativo=false` devolve só os inativos:

```json
{"itens":[{"id":4,"nome":"Troca de correia dentada","valorPadraoMaoObra":350.00,"tempoEstimadoHoras":null,"ativo":false}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

### Busca sem resultado

`q=zzz` não é erro:

```json
{"itens":[],"pagina":0,"tamanho":20,"totalItens":0,"totalPaginas":0}
```

### Segunda página

`size=2&page=1` (4 serviços, 2 páginas, esta é a última):

```json
{"itens":[{"id":4,"nome":"Troca de correia dentada","valorPadraoMaoObra":350.00,"tempoEstimadoHoras":null,"ativo":false},{"id":1,"nome":"Troca de óleo","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":0.50,"ativo":true}],"pagina":1,"tamanho":2,"totalItens":4,"totalPaginas":2}
```

Página além do fim (`size=2&page=9`) responde `200`, sem erro, com lista vazia e o total real:

```json
{"itens":[],"pagina":9,"tamanho":2,"totalItens":4,"totalPaginas":2}
```

## Erros

Todo erro vem no formato do handler global: `timestamp`, `status`, `erro`, `mensagem`, `path` e `erros[]`.

### `400` — parâmetro inválido

`size=101`:

```json
{"timestamp":"2026-11-27T00:33:45.311452-03:00","status":400,"erro":"Bad Request","mensagem":"Parametro invalido: size","path":"/api/v1/servicos","erros":[]}
```

A `mensagem` muda só o nome do parâmetro. Respondem `400`, vistos no teste:

| Entrada | `mensagem` |
|---|---|
| `size=101` | `Parametro invalido: size` |
| `page=-1` | `Parametro invalido: page` |
| `ativo=1`, `ativo=yes`, `ativo=TRUE`, `ativo=` (vazio) | `Parametro invalido: ativo` |

Também deve dar `400` com `size=0` e com `q` acima de 100 caracteres, pelas anotações `@Min(1)` e `@Size(max = 100)` do controller. Não rodei esses dois casos com `curl`; só li a anotação. `ativo=0`, `on`, `off`, `no` e `False` aparecem como `400` nos testes do ESPRESSO (`ServicoListagemIT`), não nos meus `curl`.

`erros[]` vem vazio nesta rota: o aviso é só a `mensagem`.

### `401` — sem token ou token inválido

Sem o cabeçalho, ou com `Authorization: Bearer abc`:

```json
{"timestamp":"2026-11-27T00:33:45.364385-03:00","status":401,"erro":"Unauthorized","mensagem":"Nao autenticado","path":"/api/v1/servicos","erros":[]}
```

### `500` — falha interna

Documentado no `/v3/api-docs`. **Não reproduzi o `500` com `curl`.** O ESPRESSO o cobriu em `ServicoFalhaBancoIT`, com o banco recusando conexão: resposta em menos de 5 s, corpo genérico, sem `jdbc:`, senha nem stack, e `200` de novo quando o banco volta. Cobre só "banco parado"; "banco congelado" (conexão aberta que não responde) fica sem teto de tempo até se decidir um `socketTimeout`.

## O que mudou no filtro `ativo`

`ativo` aceita **só** `true` e `false` em minúsculas. Antes desta revisão a rota aceitava sinônimos do Spring (`1`, `yes`, `on`) e tratava valor vazio como ausente. Quem chamava com `ativo=1` passa a receber `400`. Veja o `CHANGELOG.md`.

## Limite de espera pelo banco

A espera por conexão com o banco tem teto de 3 s (`DB_CONNECTION_TIMEOUT_MS`, padrão `3000`). O teste do ESPRESSO exige `500` em menos de 5 s com o banco parado. Os ~30 s da revisão humana e a causa (padrão do pool) são inferência do ADR-046: ninguém mediu a resposta antes da mudança, e eu também não.
