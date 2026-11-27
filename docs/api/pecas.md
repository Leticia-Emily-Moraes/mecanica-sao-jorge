# API de Peças (F17)

Uma rota, só leitura: lista as peças do catálogo com busca por nome ou código, paginação e o alerta `estoqueBaixo`. Exige usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso.

Criar e editar peça (F14, F15) e movimentação de estoque (F16) **não existem ainda**. A tela da lista é da F36.

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` (OpenAPI) e `/swagger-ui.html`
- **Decisões:** ADR-034 (contrato da lista), ADR-035 (regra do estoque baixo), ADR-040 (nomes do envelope), ADR-017 (formato da página), em `docs/architecture/adr/`. Confira o status de cada um antes de tratá-lo como aceito: quando escrevi isto, vários estavam "Proposto".
- **Migration:** `V10__adicionar_nome_em_pecas.sql`
- **Contrato resumido para quem implementa:** `docs/architecture/arquitetura-backend.md`, seção "Contrato: `GET /api/v1/pecas`".

> **Como os exemplos foram obtidos.** Em 2026-11-27, compilei `apps/api/target/api.jar` da branch `feat/f17-pecas-listar` (commit `6dbdb53`) e subi contra um MySQL 8.4 descartável (Docker, removido ao fim). Inseri à mão um usuário e quatro peças fictícias, todas com `custo` preenchido. Rodei as chamadas com `curl` e colei as respostas. O que mudei: tirei o token, troquei a porta de teste (8089) por `8080` e quebrei o JSON em linhas só nos exemplos longos. O `timestamp` dos erros muda a cada chamada.
>
> Os dados de teste ficaram assim:
>
> | id | nome | código | preço | quantidade | mínimo |
> |---|---|---|---|---|---|
> | 1 | Filtro de óleo | FO-100 | 25.00 | 5 | 5 |
> | 2 | Pastilha de freio | PF-200 | 95.90 | 12 | 4 |
> | 3 | Vela de ignição | VI-300 | 32.00 | 2 | 6 |
> | 4 | Fluido de freio DOT 4 | FF-400 | 19.90 | 0 | 0 |

## Resumo

| Método | Rota | Sucesso | Erros possíveis |
|---|---|---|---|
| `GET` | `/pecas` | `200` | 400, 401, 500 |

O `/v3/api-docs` da API que subi lista a rota `/api/v1/pecas` com `GET`. Os códigos 400, 401 e 500 estão nas anotações do controller (`PecaController.java`); não conferi um a um no JSON gerado.

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, a resposta é `401`. Nos exemplos, `$TOKEN` guarda o campo `token` do login.

## GET /pecas

### Parâmetros de query

| Parâmetro | Obrigatório | Padrão | Regra |
|---|---|---|---|
| `q` | não | — | trecho do nome ou do código, até 100 caracteres. Não diferencia maiúscula nem acento. `%` e `_` valem como texto. Ausente, vazio ou só espaços lista tudo |
| `page` | não | `0` | base 0, mínimo 0 |
| `size` | não | `20` | de 1 a 100 |

Ordem fixa: nome (sem diferenciar maiúscula) e, em empate, id.

### Campos de cada item

| Campo | Tipo | Observação |
|---|---|---|
| `id` | número | |
| `nome` | texto | |
| `codigo` | texto | |
| `precoVenda` | decimal | preço de venda atual do catálogo |
| `quantidadeEstoque` | inteiro | |
| `estoqueMinimo` | inteiro | |
| `estoqueBaixo` | booleano | `true` quando `quantidadeEstoque <= estoqueMinimo`. Calculado a cada chamada, não fica gravado |

O **custo da peça não aparece**. Confirmei na resposta real: as quatro peças têm custo no banco e nenhum item o devolve.

### Campos da página

`itens`, `pagina` (a pedida, base 0), `tamanho` (o `size` pedido, não a quantidade devolvida), `totalItens` e `totalPaginas` (0 sem resultado).

Não existe campo "tem próxima página". Há próxima quando `pagina + 1 < totalPaginas`.

### Requisição sem parâmetros: `estoqueBaixo` verdadeiro e falso

```bash
curl -i http://localhost:8080/api/v1/pecas -H "Authorization: Bearer $TOKEN"
```

```json
{
  "itens": [
    {"id":1,"nome":"Filtro de óleo","codigo":"FO-100","precoVenda":25.00,"quantidadeEstoque":5,"estoqueMinimo":5,"estoqueBaixo":true},
    {"id":4,"nome":"Fluido de freio DOT 4","codigo":"FF-400","precoVenda":19.90,"quantidadeEstoque":0,"estoqueMinimo":0,"estoqueBaixo":true},
    {"id":2,"nome":"Pastilha de freio","codigo":"PF-200","precoVenda":95.90,"quantidadeEstoque":12,"estoqueMinimo":4,"estoqueBaixo":false},
    {"id":3,"nome":"Vela de ignição","codigo":"VI-300","precoVenda":32.00,"quantidadeEstoque":2,"estoqueMinimo":6,"estoqueBaixo":true}
  ],
  "pagina": 0, "tamanho": 20, "totalItens": 4, "totalPaginas": 1
}
```

(A resposta real vem numa linha só; quebrei para ler.) Como cada peça chegou ali:

| Peça | Quantidade / mínimo | `estoqueBaixo` | Por quê |
|---|---|---|---|
| Filtro de óleo | 5 / 5 | `true` | **igual** ao mínimo já alerta |
| Vela de ignição | 2 / 6 | `true` | abaixo do mínimo |
| Pastilha de freio | 12 / 4 | `false` | acima do mínimo |
| Fluido de freio DOT 4 | 0 / 0 | `true` | veja a dúvida abaixo |

> **Mínimo 0 ainda não está aprovado.** Uma peça com quantidade 0 e mínimo 0 volta com `estoqueBaixo: true` porque a regra é `<=`. A oficina ainda não respondeu se mínimo 0 quer dizer "sem controle de reposição". Se a resposta for "nunca alertar", esse caso passa a `false`. **Não monte regra de tela em cima do 0/0 até a resposta chegar.**

### Busca por nome, sem maiúscula

```bash
curl -s "http://localhost:8080/api/v1/pecas?q=FILTRO" -H "Authorization: Bearer $TOKEN"
```

```json
{"itens":[{"id":1,"nome":"Filtro de óleo","codigo":"FO-100","precoVenda":25.00,"quantidadeEstoque":5,"estoqueMinimo":5,"estoqueBaixo":true}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

### Busca por código

`q=pf-2` devolve só a Pastilha de freio, com `estoqueBaixo: false`:

```json
{"itens":[{"id":2,"nome":"Pastilha de freio","codigo":"PF-200","precoVenda":95.90,"quantidadeEstoque":12,"estoqueMinimo":4,"estoqueBaixo":false}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

### Busca sem acento

Com este banco, `q=oleo` acha `Filtro de óleo` e `q=IGNICAO` acha `Vela de ignição`. Isso vem da collation `utf8mb4_0900_ai_ci` da V10. Em outro banco com collation diferente o comportamento pode mudar (dúvida 2 da feature).

### Busca sem resultado

`q=zzz` não é erro:

```json
{"itens":[],"pagina":0,"tamanho":20,"totalItens":0,"totalPaginas":0}
```

`q=%` também devolve lista vazia: `%` é texto, não curinga. Termo só com espaços (`q=%20%20`) devolve a lista inteira, igual a não mandar `q`.

### Segunda página

`size=2&page=1` (4 peças, 2 páginas, esta é a última):

```json
{"itens":[{"id":2,"nome":"Pastilha de freio","codigo":"PF-200","precoVenda":95.90,"quantidadeEstoque":12,"estoqueMinimo":4,"estoqueBaixo":false},{"id":3,"nome":"Vela de ignição","codigo":"VI-300","precoVenda":32.00,"quantidadeEstoque":2,"estoqueMinimo":6,"estoqueBaixo":true}],"pagina":1,"tamanho":2,"totalItens":4,"totalPaginas":2}
```

Página além do fim (`size=2&page=9`) responde `200`, sem erro, com lista vazia e o total real:

```json
{"itens":[],"pagina":9,"tamanho":2,"totalItens":4,"totalPaginas":2}
```

## Erros

Todo erro vem no formato do handler global: `timestamp`, `status`, `erro`, `mensagem`, `path`. Nesta branch o corpo **não traz** o campo `erros[]` que aparece na doc de Serviços; a doc de Serviços (F05a) mostra o campo, então o rebase da F17 sobre a F05a pode acrescentá-lo (não verifiquei o motivo nem o ADR). Não trate `erros` como garantido.

### `400` — parâmetro inválido

`size=101`:

```json
{"timestamp":"2026-11-27T00:57:34.935553-03:00","status":400,"erro":"Bad Request","mensagem":"Parametro invalido: size","path":"/api/v1/pecas"}
```

Respondem `400`, todos rodados com `curl`:

| Entrada | `mensagem` |
|---|---|
| `size=101` | `Parametro invalido: size` |
| `size=0` | `Parametro invalido: size` |
| `page=-1` | `Parametro invalido: page` |
| `q` com 101 caracteres | `Parametro invalido: q` |

A mensagem não repete o valor enviado. Pelo `CHANGELOG.md`, `page` não numérico ou acima do limite de `int` também dá `400`; não rodei esses dois com `curl`.

### `401` — sem token ou token inválido

Sem o cabeçalho, ou com `Authorization: Bearer abc`:

```json
{"timestamp":"2026-11-27T00:57:29.321745-03:00","status":401,"erro":"Unauthorized","mensagem":"Nao autenticado","path":"/api/v1/pecas"}
```

Os testes do CRIVO (`PecaListagemIT`) cobrem ainda token com `alg: none`, assinatura adulterada, sem `Bearer`, `Basic` e vazio. Eu rodei só os dois casos acima com `curl`.

### `500` — falha interna

Reproduzi parando o MySQL (Docker) com a API de pé:

```json
{"timestamp":"2026-11-27T00:58:20.051205-03:00","status":500,"erro":"Internal Server Error","mensagem":"Erro interno inesperado","path":"/api/v1/pecas"}
```

Sem SQL, sem `jdbc:`, sem stack.

**A resposta levou 30,05 s** (`curl -w %{time_total}`). Não é um tempo escolhido pela equipe: nenhuma configuração do projeto define esse limite nesta branch. O ADR-046 propõe 3 s (`DB_CONNECTION_TIMEOUT_MS`), e esse valor já existe na F05a. A F17 só o recebe quando for rebaseada sobre a F05a. Até lá, quem consome a rota deve esperar até ~30 s num banco indisponível. O que causa os 30 s (padrão do pool de conexões) é inferência; eu medi o tempo, não a causa.

## Limites conhecidos

- Sem filtro "só estoque baixo" e sem outra ordenação (backlog).
- Sem peça inativa: toda peça cadastrada aparece (premissa 4).
- Quantidade negativa no banco devolve `estoqueBaixo: true`. A V2 não tem `CHECK`; o ADR-045 prevê um na V12. Não testei esse caso com `curl`; ele está em `EstoqueMinimoTest` (-1/0).
