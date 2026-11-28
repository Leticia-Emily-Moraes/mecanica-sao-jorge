# API de Peças (F17, F14)

Rotas do catálogo de peças. Todas exigem usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso. Esta página documenta o cadastro (`POST`, F14). A listagem (`GET`, F17) aparece só onde ajuda a conferir o cadastro.

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` e `/swagger-ui.html`
- **Decisões:** ADR-049 (código único), ADR-050 (peça e estoque inicial numa transação)
- **Códigos de erro:** `docs/api/erros.md`

> **Como os exemplos foram obtidos.** Em 2026-11-27, subi `apps/api/target/api.jar` do ramo `feat/f14-pecas-criar` (commit `fc96a1e`) contra um MySQL 8.4 descartável (Docker, removido ao fim), com as 13 migrations aplicadas e um usuário fictício. Rodei as chamadas com `curl` e colei as respostas. Tirei só o token e os cabeçalhos irrelevantes. O `timestamp` muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros |
|---|---|---|---|
| `POST` | `/pecas` | `201` + `Location` | 400, 401, 409, 415 |

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido, a resposta é `401` e nada é criado.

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
- A movimentação guarda o id do usuário que criou a peça (`usuario_id`). Ela não aparece no corpo da resposta. O endpoint de histórico é da F16.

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

## Dado pessoal

O catálogo de peças não guarda dado pessoal. A movimentação de estoque guarda `usuario_id`, o id de quem criou a peça. Isso torna a seção "Dado pessoal: não aplicável" do PRD falsa. Finalidade, base legal (art. 7º, IX) e retenção precisam entrar em `docs/security/lgpd-registro-dados-pessoais.md`. **Não alterei esse registro**: fica com VIGIA e BUSSOLA.

## O que não foi verificado

- O `GET /v3/api-docs` completo. Conferi só a anotação no código (`PecaController.criar`), que declara 201, 400, 401, 409, 415 e 500.
- A criação simultânea e a falha ao gravar a movimentação por `curl`. Só vêm do `PecaCriarIT`.
- Número como texto (`"custo":"18.50"`) e valor acima de `Integer.MAX_VALUE`. Não testei.
- O jar usado é de `target/`, gerado às 22:00. O `mvnw package` rodado antes dos exemplos não regenerou o arquivo. Conferi que o ramo estava em `fc96a1e`, mas não comparei o conteúdo do jar com o commit.
