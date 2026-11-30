# API de Serviços (F05a, F11)

Rotas do catálogo de serviços. Todas exigem usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso. Esta página documenta o cadastro (`POST`, F11). A listagem (`GET`, F05a) aparece só onde ajuda a conferir o cadastro.

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` e `/swagger-ui.html`
- **Decisão:** ADR-048 (unicidade do nome), ADR-041 (código de erro estável)
- **Códigos de erro:** `docs/api/erros.md`

> **Como os exemplos foram obtidos.** Em 2026-11-27, compilei `apps/api/target/api.jar` do ramo `feat/f11-servicos-criar-main` (commit `bb0e12c`) e o subi contra um MySQL 8.4 descartável (Docker, removido ao fim), com as 12 migrations aplicadas e um usuário fictício. Rodei as chamadas com `curl` e colei as respostas. Tirei só o token e os cabeçalhos irrelevantes. O `timestamp` muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros |
|---|---|---|---|
| `POST` | `/servicos` | `201` + `Location` | 400, 401, 409, 415 |

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido, a resposta é `401` e nada é criado.

## Campos do corpo

| Campo | Obrigatório | Regra |
|---|---|---|
| `nome` | sim | 1 a 100 caracteres depois de tirar os espaços das pontas. Único entre ativos e inativos, sem diferenciar caixa nem acento |
| `valorPadraoMaoObra` | sim | número maior que zero, até `99999999.99`, no máximo 2 casas decimais |
| `tempoEstimadoHoras` | sim | horas decimais maiores que zero, até `999.99`, no máximo 2 casas decimais (`1.5` = 90 minutos) |

`ativo`, `id` e qualquer outro campo são ignorados. O serviço sempre nasce ativo.

> **Nomes dos campos.** O PRD escreve `valorPadrao` e `tempoEstimado`. O contrato real usa `valorPadraoMaoObra` e `tempoEstimadoHoras`, os mesmos do `GET` da F05a.

## Regra do nome

- A API tira os espaços das pontas e grava o nome sem eles.
- `Troca de oleo` e `Troca de óleo` são o mesmo nome. `FREIO` e `freio` também.
- A regra vale contra serviços inativos. Não dá para reusar o nome de um serviço inativo: reative o antigo.
- A comparação é feita pelo banco (índice `uk_servicos_nome`, migration V12), não em Java.
- Espaço duplo no meio do nome e caracteres invisíveis **não** são tratados. Nomes assim passam como diferentes. Veja os riscos no ADR-048.

## POST /servicos

### Requisição

```bash
curl -i -X POST http://localhost:8080/api/v1/servicos \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"  Troca de óleo  ","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":1.5,"ativo":false}'
```

O nome foi enviado com espaços e `ativo` com `false`. Os dois são tratados como descrito acima.

### Resposta `201`

```
HTTP/1.1 201
Location: /api/v1/servicos/1
Content-Type: application/json

{"id":1,"nome":"Troca de óleo","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":1.5,"ativo":true}
```

O `Location` é relativo. O serviço aparece em `GET /api/v1/servicos?q=Troca` (resposta real: `{"itens":[{"id":1,"nome":"Troca de óleo","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":1.50,"ativo":true}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}`).

> **Diferença de escala.** O `POST` devolve `tempoEstimadoHoras` como `1.5` e o `GET` como `1.50`. É o mesmo valor. Quem lê deve tratar como número, não como texto. Não corrigi isso nesta entrega.

### Erro `400`: campo inválido

Nome só com espaços:

```bash
curl -i -X POST http://localhost:8080/api/v1/servicos \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"   ","valorPadraoMaoObra":60.00,"tempoEstimadoHoras":1.5}'
```

```
HTTP/1.1 400

{"timestamp":"2026-11-27T21:31:17.688924-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"servico.form.nome.obrigatorio","path":"/api/v1/servicos","erros":[{"campo":"nome","chave":"servico.form.nome.obrigatorio"}]}
```

Cada item de `erros[]` traz `campo` e `chave`. A tela associa a mensagem ao campo pela chave, sem ler texto livre.

Chaves de validação do cadastro:

| Campo | Chave | Quando |
|---|---|---|
| `nome` | `servico.form.nome.obrigatorio` | ausente, vazio ou só espaços |
| `nome` | `servico.form.nome.tamanho` | mais de 100 caracteres depois do aparo |
| `valorPadraoMaoObra` | `servico.form.valorPadraoMaoObra.invalido` | ausente, zero, negativo, acima do teto ou com mais de 2 casas |
| `tempoEstimadoHoras` | `servico.form.tempoEstimadoHoras.invalido` | ausente, zero, negativo, acima do teto ou com mais de 2 casas |

Exemplo com mais de 2 casas (`60.001`):

```
{"timestamp":"2026-11-27T21:31:17.697767-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"servico.form.valorPadraoMaoObra.invalido","path":"/api/v1/servicos","erros":[{"campo":"valorPadraoMaoObra","chave":"servico.form.valorPadraoMaoObra.invalido"}]}
```

> **Erro repetido.** Com `tempoEstimadoHoras` acima de `999.99` (testei `1000`), a resposta traz o mesmo erro **duas vezes** em `erros[]` (duas regras reprovam o mesmo valor) e a `mensagem` repete a chave separada por `; `. Quem consome deve tirar duplicatas de `campo` + `chave`. Não corrigi isso aqui.

### Erro `400`: corpo ilegível

JSON malformado (`{"nome":`) ou tipo errado (`"valorPadraoMaoObra":"abc"`) dão a mesma resposta. Não há detalhe interno nem stack trace.

```
HTTP/1.1 400

{"timestamp":"2026-11-27T21:31:17.714139-03:00","status":400,"erro":"Bad Request","codigo":"CORPO_INVALIDO","mensagem":"Corpo da requisicao invalido","path":"/api/v1/servicos","erros":[]}
```

### Erro `401`: sem token

```
HTTP/1.1 401

{"timestamp":"2026-11-27T21:31:17.733003-03:00","status":401,"erro":"Unauthorized","codigo":"NAO_AUTENTICADO","mensagem":"Nao autenticado","path":"/api/v1/servicos","erros":[]}
```

### Erro `409`: nome duplicado

Já existia `Troca de óleo`. Enviei `Troca de oleo`:

```
HTTP/1.1 409

{"timestamp":"2026-11-27T21:31:17.672621-03:00","status":409,"erro":"Conflict","codigo":"SERVICO_NOME_DUPLICADO","mensagem":"Servico ja cadastrado com este nome","path":"/api/v1/servicos","erros":[{"campo":"nome","chave":"servico.form.nome.duplicado"}]}
```

A resposta nunca repete o nome enviado nem identifica o outro serviço.

Duas requisições simultâneas com o mesmo nome: uma recebe `201` e a outra `409` com este mesmo código, nunca `500`. Essa parte eu **não** reproduzi com `curl`; vem do teste de concorrência do `ServicoCriarIT` relatado pelo ESPRESSO (2 e 10 threads). Se a disputa pegar outro caminho, o `409` pode vir como `GRAVACAO_SIMULTANEA`. Veja `docs/api/erros.md`.

### Erro `415`: tipo de conteúdo

Com `Content-Type: text/plain`:

```
HTTP/1.1 415

{"timestamp":"2026-11-27T21:31:17.740882-03:00","status":415,"erro":"Unsupported Media Type","codigo":"TIPO_CONTEUDO_NAO_SUPORTADO","mensagem":"Tipo de conteudo nao suportado","path":"/api/v1/servicos","erros":[]}
```

## O que não foi verificado

- O `GET /v3/api-docs` completo, em particular a lista de valores de `codigo`. Conferi só a anotação no código (`ServicoController.criar`), que declara 201, 400, 401, 409, 415 e 500.
- Número como texto (`"valorPadraoMaoObra":"150.00"`). Só testei `"abc"`.
- Dados pessoais: serviço de catálogo não guarda dado pessoal. Os logs da operação levam só o id.
