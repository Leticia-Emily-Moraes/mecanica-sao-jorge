# API de Peças (F17, F14, F15)

Rotas do catálogo de peças: listagem com busca por nome ou código, paginação e o alerta `estoqueBaixo` (`GET`, F17) cadastro com estoque inicial (`POST`, F14) e edição (`PUT`, F15). Exige usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso.

A movimentação de estoque avulsa (F16) está em `docs/api/movimentacoes-estoque.md`. As telas são da F36.

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` (OpenAPI) e `/swagger-ui.html`
- **Decisões da listagem:** ADR-034 (contrato da lista), ADR-035 (regra do estoque baixo), ADR-040 (nomes do envelope), ADR-017 (formato da página), em `docs/architecture/adr/`. Confira o status de cada um antes de tratá-lo como aceito: quando escrevi isto, vários estavam "Proposto".
- **Decisões do cadastro:** ADR-049 (código único), ADR-050 (peça e estoque inicial numa transação)
- **Códigos de erro:** `docs/api/erros.md`
- **Migrations:** `V10__adicionar_nome_em_pecas.sql` (F17) e `V13__completar_pecas_e_movimentacoes_estoque_para_criacao_de_peca.sql` (F14)
- **Contrato resumido para quem implementa:** `docs/architecture/arquitetura-backend.md`, seção "Contrato: `GET /api/v1/pecas`".

> **Como os exemplos do `GET` foram obtidos.** Em 2026-11-27, compilei `apps/api/target/api.jar` da branch `feat/f17-pecas-listar` (commit `6dbdb53`) e subi contra um MySQL 8.4 descartável (Docker, removido ao fim). Inseri à mão um usuário e quatro peças fictícias, todas com `custo` preenchido. Rodei as chamadas com `curl` e colei as respostas. O que mudei: tirei o token, troquei a porta de teste (8089) por `8080` e quebrei o JSON em linhas só nos exemplos longos. O `timestamp` dos erros muda a cada chamada.
>
> Os dados de teste ficaram assim:
>
> | id | nome | código | preço | quantidade | mínimo |
> |---|---|---|---|---|---|
> | 1 | Filtro de óleo | FO-100 | 25.00 | 5 | 5 |
> | 2 | Pastilha de freio | PF-200 | 95.90 | 12 | 4 |
> | 3 | Vela de ignição | VI-300 | 32.00 | 2 | 6 |
> | 4 | Fluido de freio DOT 4 | FF-400 | 19.90 | 0 | 0 |

> **Como os exemplos do `POST` foram obtidos.** Em 2026-11-27, subi `apps/api/target/api.jar` do ramo `feat/f14-pecas-criar` (commit `fc96a1e`) contra um MySQL 8.4 descartável (Docker, removido ao fim), com as 13 migrations aplicadas e um usuário fictício. Rodei as chamadas com `curl` e colei as respostas. Tirei só o token e os cabeçalhos irrelevantes. O `timestamp` muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros possíveis |
|---|---|---|---|
| `GET` | `/pecas` | `200` | 400, 401, 500 |
| `POST` | `/pecas` | `201` + `Location` | 400, 401, 409, 415 |
| `PUT` | `/pecas/{id}` | `200` | 400, 401, 404, 415 |

O `/v3/api-docs` da API que subi lista a rota `/api/v1/pecas` com `GET`. Os códigos 400, 401 e 500 estão nas anotações do controller (`PecaController.java`); não conferi um a um no JSON gerado.

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, a resposta é `401`. Nos exemplos, `$TOKEN` guarda o campo `token` do login. No `POST`, sem token nada é criado.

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

## Erros do `GET`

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

## Campos do corpo

| Campo | Obrigatório | Regra |
|---|---|---|
| `nome` | sim | 1 a 120 caracteres depois de tirar os espaços das pontas |
| `codigo` | sim | 1 a 50 caracteres depois de tirar os espaços das pontas. Único entre peças ativas e inativas, sem diferenciar caixa nem acento. Gravado com a caixa digitada |
| `custo` | sim | maior que zero, até `99999999.99`, no máximo 2 casas decimais |
| `precoVenda` | sim | mesma regra do custo. Pode ficar abaixo do custo |
| `quantidadeInicial` | sim | número **inteiro** maior ou igual a zero |
| `estoqueMinimo` | sim | número **inteiro** maior ou igual a zero |

`id`, `ativo`, saldo, usuário e qualquer outro campo são ignorados. A peça sempre nasce ativa.

> **Quantidade é inteira.** Peça vendida por medida fracionada (óleo em litros) não é suportada. A dúvida 1 do PRD segue aberta. Se a resposta for "sim", coluna, DTO e esta página mudam.

## Regra do código

- A API tira os espaços das pontas e grava o código sem eles, com a caixa digitada.
- `FO-100`, `fo-100` e ` fo-100 ` são o mesmo código.
- Acento também é ignorado: `ÁBC01` e `ABC01` colidem. Está em aberto com o PO (D-049-1).
- A regra vale contra peças inativas. Não dá para reusar o código de uma peça inativa.
- A comparação é feita pelo banco (índice `uq_pecas_codigo`), não só em Java. Por isso duas criações simultâneas com o mesmo código não passam.

## Regra do estoque inicial

- `quantidadeInicial` maior que zero grava uma movimentação `ENTRADA` com motivo `Estoque inicial`, na mesma transação da peça. Se uma das duas falhar, nenhuma fica gravada.
- `quantidadeInicial` igual a zero não gera movimentação.
- A movimentação guarda o id do usuário que criou a peça (`usuario_id`). Ela não aparece no corpo da resposta. O histórico aparece em `GET /pecas/{id}/movimentacoes` (`docs/api/movimentacoes-estoque.md`, F16).

## POST /pecas

### Requisição com quantidade inicial

```bash
curl -i -X POST http://localhost:8080/api/v1/pecas \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"  Filtro de óleo  ","codigo":"  FO-100  ","custo":18.50,"precoVenda":25.00,"quantidadeInicial":10,"estoqueMinimo":5,"ativo":false}'
```

Nome e código foram enviados com espaços e `ativo` com `false`. Os dois são tratados como descrito acima.

```
HTTP/1.1 201
Location: /api/v1/pecas/1
Content-Type: application/json

{"id":1,"nome":"Filtro de óleo","codigo":"FO-100","custo":18.50,"precoVenda":25.00,"quantidadeEstoque":10,"estoqueMinimo":5,"ativo":true,"estoqueBaixo":false}
```

O `Location` é relativo. Esta chamada gravou uma movimentação (consulta direta ao banco):

```
id  peca_id  tipo     quantidade  motivo           usuario_id
1   1        ENTRADA  10          Estoque inicial  1
```

A peça aparece na listagem (`GET /api/v1/pecas?q=FO`, resposta real; a listagem não devolve custo):

```
{"itens":[{"id":1,"nome":"Filtro de óleo","codigo":"FO-100","precoVenda":25.00,"quantidadeEstoque":10,"estoqueMinimo":5,"estoqueBaixo":false}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

### Requisição sem quantidade inicial

```bash
curl -i -X POST http://localhost:8080/api/v1/pecas \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"Pastilha de freio","codigo":"PF-200","custo":42.90,"precoVenda":79.90,"quantidadeInicial":0,"estoqueMinimo":0}'
```

```
HTTP/1.1 201
Location: /api/v1/pecas/2
Content-Type: application/json

{"id":2,"nome":"Pastilha de freio","codigo":"PF-200","custo":42.90,"precoVenda":79.90,"quantidadeEstoque":0,"estoqueMinimo":0,"ativo":true,"estoqueBaixo":true}
```

Nenhuma movimentação foi gravada para a peça 2 (a consulta ao banco só trouxe a linha da peça 1). `estoqueBaixo` é `true` porque `quantidadeEstoque <= estoqueMinimo` (0 <= 0).

> **Escala dos números.** O `POST` devolve o número como veio (`"custo":30` para `30`). Trate custo e preço como número, nunca como texto.

### Preço de venda abaixo do custo

É aceito. Com `custo` 30 e `precoVenda` 20, a resposta é `201`. Margem é decisão do dono da oficina.

### Erro `400`: campo inválido

Vários campos errados de uma vez (nome só com espaços, custo com 3 casas, preço zero, quantidade negativa):

```
HTTP/1.1 400

{"timestamp":"2026-11-27T22:07:19.183598-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"peca.form.quantidadeInicial.invalida; peca.form.nome.obrigatorio; peca.form.custo.invalido; peca.form.precoVenda.invalido","path":"/api/v1/pecas","erros":[{"campo":"custo","chave":"peca.form.custo.invalido"},{"campo":"nome","chave":"peca.form.nome.obrigatorio"},{"campo":"precoVenda","chave":"peca.form.precoVenda.invalido"},{"campo":"quantidadeInicial","chave":"peca.form.quantidadeInicial.invalida"}]}
```

Cada item de `erros[]` traz `campo` e `chave`. A tela associa a mensagem ao campo por esses dois valores, sem ler texto livre.

> **A `mensagem` não é texto em português.** Ela traz as chaves separadas por `; `. O campo com problema está em `erros[].campo`. O PRD pedia que a mensagem nomeasse o campo. A chave faz isso (`peca.form.custo.invalido`), mas o texto legível é responsabilidade da tela (F36). Divergência já registrada pelo ESPRESSO.

Chaves de validação do cadastro:

| Campo | Chave | Quando |
|---|---|---|
| `nome` | `peca.form.nome.obrigatorio` | ausente, vazio ou só espaços |
| `nome` | `peca.form.nome.tamanho` | mais de 120 caracteres depois do aparo |
| `codigo` | `peca.form.codigo.obrigatorio` | ausente, vazio ou só espaços |
| `codigo` | `peca.form.codigo.tamanho` | mais de 50 caracteres depois do aparo |
| `custo` | `peca.form.custo.invalido` | ausente, zero, negativo, acima do teto ou com mais de 2 casas |
| `precoVenda` | `peca.form.precoVenda.invalido` | mesmas condições do custo |
| `quantidadeInicial` | `peca.form.quantidadeInicial.invalida` | ausente ou negativa |
| `estoqueMinimo` | `peca.form.estoqueMinimo.invalido` | ausente ou negativo |

Corpo vazio (`{}`) devolve um erro para cada um dos seis campos obrigatórios. Código com 51 caracteres (resposta real):

```
{"timestamp":"2026-11-27T22:07:19.207767-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"peca.form.codigo.tamanho","path":"/api/v1/pecas","erros":[{"campo":"codigo","chave":"peca.form.codigo.tamanho"}]}
```

### Erro `400`: corpo ilegível

JSON malformado (`{"nome":`), quantidade fracionada (`"estoqueMinimo":1.5`) ou tipo errado dão a mesma resposta, **sem** `erros[]`. Por isso a tela não consegue apontar o campo nesses casos.

```
HTTP/1.1 400

{"timestamp":"2026-11-27T22:07:19.192164-03:00","status":400,"erro":"Bad Request","codigo":"CORPO_INVALIDO","mensagem":"Corpo da requisicao invalido","path":"/api/v1/pecas","erros":[]}
```

Na primeira rodada, um corpo com `quantidadeInicial` negativa **e** `estoqueMinimo` fracionado caiu aqui, e o erro de campo não apareceu. A leitura do JSON falha antes da validação.

### Erro `401`: sem token

```
HTTP/1.1 401

{"timestamp":"2026-11-27T22:07:09.041896-03:00","status":401,"erro":"Unauthorized","codigo":"NAO_AUTENTICADO","mensagem":"Nao autenticado","path":"/api/v1/pecas","erros":[]}
```

### Erro `409`: código duplicado

Já existia `FO-100`. Enviei ` fo-100 `:

```
HTTP/1.1 409

{"timestamp":"2026-11-27T22:07:09.011997-03:00","status":409,"erro":"Conflict","codigo":"PECA_CODIGO_DUPLICADO","mensagem":"Codigo de peca ja cadastrado","path":"/api/v1/pecas","erros":[{"campo":"codigo","chave":"peca.form.codigo.duplicado"}]}
```

A resposta não repete o código enviado nem identifica a outra peça. Nenhuma peça nem movimentação nova é criada.

Duas requisições simultâneas com o mesmo código: uma recebe `201` e a outra `409`, nunca `500`. Essa parte eu **não** reproduzi com `curl`. Vem do `PecaCriarIT` (2 e 10 threads) relatado pelo ESPRESSO. Se a disputa pegar outro caminho, o `409` pode vir como `GRAVACAO_SIMULTANEA`. Veja `docs/api/erros.md`.

### Erro `415`: tipo de conteúdo

Com `Content-Type: text/plain`:

```
HTTP/1.1 415

{"timestamp":"2026-11-27T22:07:09.052402-03:00","status":415,"erro":"Unsupported Media Type","codigo":"TIPO_CONTEUDO_NAO_SUPORTADO","mensagem":"Tipo de conteudo nao suportado","path":"/api/v1/pecas","erros":[]}
```

## PUT /pecas/{id}

Edita nome, custo, preço de venda e estoque mínimo. **Não altera saldo nem código**: `codigo`, `quantidade`, `quantidadeEstoque` e `quantidadeInicial` no corpo, mesmo com `null` explícito, respondem `400 VALIDACAO_CAMPO` com `erros[].campo` e a chave `peca.form.<campo>.naoEditavel`, e nada muda. `ativo` e `id` seguem ignorados. Para mudar o saldo, use `POST /pecas/{id}/movimentacoes`.

| Campo | Obrigatório | Regra |
|---|---|---|
| `nome` | sim | 1 a 120 caracteres depois de tirar os espaços das pontas |
| `custo` | sim | maior que zero, até `99999999.99`, no máximo 2 casas decimais |
| `precoVenda` | sim | mesma regra do custo. Pode ficar abaixo do custo |
| `estoqueMinimo` | sim | inteiro maior ou igual a zero |

Editar o preço não muda o valor já cobrado em ordens de serviço (valor congelado na junção). Isso vem do `PecaAtualizarIT` (ESPRESSO); não conferi por `curl`.

> **Exemplos obtidos em 2026-12-22**, com a API do working tree da branch `feat/f14-saldos-movimentacao-estoque` contra um MySQL 8.4 descartável (Docker, removido ao fim). Troquei a porta de teste 8089 por `8080`.

### Requisição

```bash
curl -i -X PUT http://localhost:8080/api/v1/pecas/1 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"Filtro de óleo premium","custo":20.00,"precoVenda":28.00,"estoqueMinimo":6}'
```

```
HTTP/1.1 200

{"id":1,"nome":"Filtro de óleo premium","codigo":"FO-100","custo":20.00,"precoVenda":28.00,"quantidadeEstoque":10,"estoqueMinimo":6,"ativo":true,"estoqueBaixo":false}
```

`estoqueBaixo` é recalculado com o novo mínimo. O teste antigo com `curl` (peça `VI-300` editada com `"quantidade":999,"codigo":"XX"` respondendo `200`) descrevia o comportamento anterior e deixou de valer. O `PecaAtualizarIT` agora cobre os quatro campos, com valor e com `null`, esperando `400` e o banco igual.

### Erro `400`: campo inválido

Corpo `{"nome":" ","custo":-1,"precoVenda":1,"estoqueMinimo":0}`:

```
HTTP/1.1 400

{"timestamp":"2026-12-22T14:01:57.385941-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"peca.form.nome.obrigatorio; peca.form.custo.invalido","path":"/api/v1/pecas/1","erros":[{"campo":"custo","chave":"peca.form.custo.invalido"},{"campo":"nome","chave":"peca.form.nome.obrigatorio"}]}
```

JSON malformado (`{"nome":`) responde `400 CORPO_INVALIDO` com `erros[]` vazio.

### Erro `404`: peça inexistente

```
HTTP/1.1 404

{"timestamp":"2026-12-22T14:01:57.376188-03:00","status":404,"erro":"Not Found","codigo":"PECA_NAO_ENCONTRADA","mensagem":"Peca nao encontrada","path":"/api/v1/pecas/999","erros":[]}
```

### Erro `401`: sem token

`401 NAO_AUTENTICADO`, mesmo formato dos outros endpoints (rodei `PUT /pecas/1` sem `Authorization`).

### Não verificado no `PUT`

`415` não foi rodado com `curl` no `PUT`. O `PUT` não tem `409`: o código não é editável, então não há disputa de unicidade.

## Dado pessoal

O catálogo de peças não guarda dado pessoal. A movimentação de estoque guarda `usuario_id`, o id de quem criou a peça. Isso torna a seção "Dado pessoal: não aplicável" do PRD falsa. Finalidade, base legal (art. 7º, IX) e retenção precisam entrar em `docs/security/lgpd-registro-dados-pessoais.md`. **Não alterei esse registro**: fica com VIGIA e BUSSOLA.

## O que não foi verificado

- O `GET /v3/api-docs` completo. Conferi só a anotação no código (`PecaController.criar`), que declara 201, 400, 401, 409, 415 e 500.
- A criação simultânea e a falha ao gravar a movimentação por `curl`. Só vêm do `PecaCriarIT`.
- Número como texto (`"custo":"18.50"`) e valor acima de `Integer.MAX_VALUE`. Não testei.
- O jar usado é de `target/`, gerado às 22:00. O `mvnw package` rodado antes dos exemplos não regenerou o arquivo. Conferi que o ramo estava em `fc96a1e`, mas não comparei o conteúdo do jar com o commit.
