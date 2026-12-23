# API de Serviços (F05a, F11)

Rotas do catálogo de serviços: listagem com busca, filtro de ativo e paginação (`GET`, F05a) e cadastro (`POST`, F11). Exigem usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso.

`PUT /servicos/{id}` (F12) edita, inativa e reativa serviço. A seção [PUT /servicos/{id}](#put-servicosid) traz os exemplos. **O card da F12 diverge do que está implementado** (ADR-048 e ADR-057, este ainda "Proposto"): veja [Divergência do card](#divergência-do-card-da-f12).

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` (OpenAPI) e `/swagger-ui.html`
- **Decisões da listagem:** ADR-032 (contrato da lista), ADR-017 (formato da página), ADR-046 (limite de espera pelo banco), em `docs/architecture/adr/`. Os ADR-032 e ADR-046 estavam como "Proposto" quando a listagem foi documentada; confira o status antes de tratá-los como aceitos.
- **Decisões do cadastro:** ADR-048 (unicidade do nome), ADR-041 (código de erro estável)
- **Códigos de erro:** `docs/api/erros.md`
- **Migrations:** `V9__adicionar_nome_em_servicos.sql` (F05a) e V12 (F11)

> **Como os exemplos do `GET` foram obtidos.** Em 2026-12-22, compilei `apps/api/target/api.jar` do HEAD `d6e4e7f` da branch `feat/f05-f05a-servicos-listar-com-busca` (`mvnw -DskipTests package`) e subi contra um MySQL 8.4 descartável (Docker, parado ao fim), com as migrations aplicadas pela própria API. Inseri à mão um usuário e quatro serviços fictícios, fiz login em `POST /auth/login` e rodei as chamadas com `curl`. As respostas abaixo são essas, coladas. O que mudei: tirei o token, recortei cabeçalhos irrelevantes e troquei a porta de teste (8089) por `8080`. O `timestamp` dos erros muda a cada chamada. A captura de 2026-11-27 foi substituída; a diferença é o campo `codigo` nos erros do `GET`. A branch está hoje em `6893f53`; `git diff --name-only d6e4e7f HEAD` mostra só um teste de integração e documentos, nenhum código de produção. Por isso as respostas valem para o `HEAD`, mas **não refiz a captura** nele.

> **Como os exemplos do `POST` foram obtidos.** Em 2026-11-27, compilei `apps/api/target/api.jar` do ramo `feat/f11-servicos-criar-main` (commit `bb0e12c`) e o subi contra um MySQL 8.4 descartável (Docker, removido ao fim), com as 12 migrations aplicadas e um usuário fictício. Rodei as chamadas com `curl` e colei as respostas. Tirei só o token e os cabeçalhos irrelevantes. O `timestamp` muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros possíveis |
|---|---|---|---|
| `GET` | `/servicos` | `200` | 400, 401, 500 |
| `POST` | `/servicos` | `201` + `Location` | 400, 401, 409, 415 |
| `PUT` | `/servicos/{id}` | `200` | 400, 401, 404, 409, 415, 500 |

No `GET`, os códigos vêm das anotações `@ApiResponse` do `ServicoController` (`200`, `400`, `401`, `500`). Não consultei o `/v3/api-docs` na captura de 2026-12-22.

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, a resposta é `401` (no `POST`, nada é criado). Nos exemplos, `$TOKEN` guarda o campo `token` do login.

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

## Erros do `GET`

Todo erro vem no formato do handler global: `timestamp`, `status`, `erro`, `codigo`, `mensagem`, `path` e `erros[]`.

### `400` — parâmetro inválido

`size=101`:

```
HTTP/1.1 400
Content-Type: application/json

{"timestamp":"2026-12-22T15:32:34.033238-03:00","status":400,"erro":"Bad Request","codigo":"PARAMETRO_INVALIDO","mensagem":"Parametro invalido: size","path":"/api/v1/servicos","erros":[]}
```

A `mensagem` muda só o nome do parâmetro. Respondem `400` com `codigo` `PARAMETRO_INVALIDO`, todos rodados com `curl` em 2026-12-22:

| Entrada | `mensagem` |
|---|---|
| `size=101` ou `size=0` | `Parametro invalido: size` |
| `page=-1` | `Parametro invalido: page` |
| `ativo=1` ou `ativo=TRUE` | `Parametro invalido: ativo` |
| `q` com 101 caracteres | `Parametro invalido: q` |

`ativo=yes`, `ativo=` (vazio), `ativo=0`, `on`, `off`, `no` e `False` também aparecem como `400` nos testes do ESPRESSO (`ServicoListagemIT`); não os repeti com `curl`.

`erros[]` vem vazio nesta rota: o aviso é só a `mensagem`.

### `401` — sem token ou token inválido

Sem o cabeçalho, ou com `Authorization: Bearer abc`:

```
HTTP/1.1 401
Content-Type: application/json;charset=UTF-8

{"timestamp":"2026-12-22T15:32:34.096185-03:00","status":401,"erro":"Unauthorized","codigo":"NAO_AUTENTICADO","mensagem":"Nao autenticado","path":"/api/v1/servicos","erros":[]}
```

`403` não se aplica: não há permissão por perfil.

### `500` — falha interna

Documentado no `/v3/api-docs`. **Não reproduzi o `500` com `curl`.** O ESPRESSO o cobriu em `ServicoFalhaBancoIT`, com o banco recusando conexão: resposta em menos de 5 s, corpo genérico, sem `jdbc:`, senha nem stack, e `200` de novo quando o banco volta. Cobre só "banco parado"; "banco congelado" (conexão aberta que não responde) fica sem teto de tempo até se decidir um `socketTimeout`.

## O que mudou no filtro `ativo`

`ativo` aceita **só** `true` e `false` em minúsculas. Antes desta revisão a rota aceitava sinônimos do Spring (`1`, `yes`, `on`) e tratava valor vazio como ausente. Quem chamava com `ativo=1` passa a receber `400`. Veja o `CHANGELOG.md`.

## Limite de espera pelo banco

A espera por conexão com o banco tem teto de 3 s (`DB_CONNECTION_TIMEOUT_MS`, padrão `3000`). O teste do ESPRESSO exige `500` em menos de 5 s com o banco parado. Os ~30 s da revisão humana e a causa (padrão do pool) são inferência do ADR-046: ninguém mediu a resposta antes da mudança, e eu também não.

## Campos do corpo

| Campo | Obrigatório | Regra |
|---|---|---|
| `nome` | sim | 1 a 100 caracteres depois de tirar os espaços das pontas. Único entre ativos e inativos, sem diferenciar caixa nem acento |
| `valorPadraoMaoObra` | sim | número maior que zero, até `99999999.99`, no máximo 2 casas decimais |
| `tempoEstimadoHoras` | sim | horas decimais maiores que zero, até `999.99`, no máximo 2 casas decimais (`1.5` = 90 minutos) |

No `POST`, `ativo`, `id` e qualquer outro campo são ignorados. O serviço sempre nasce ativo. No `PUT`, `ativo` é obrigatório.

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

## PUT /servicos/{id}

Substitui o serviço inteiro. Os quatro campos são obrigatórios: `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras` e `ativo`. Não há `PATCH`. `ativo: false` inativa; `ativo: true` reativa. Não existe exclusão.

Regras do corpo: as mesmas do `POST` ([Campos do corpo](#campos-do-corpo)), mais `ativo` obrigatório. `id` no corpo é ignorado; vale o do caminho.

- O nome é gravado sem espaços nas pontas.
- O nome é único entre **todos** os serviços, ativos e inativos, sem diferenciar caixa nem acento. O próprio serviço não conta como duplicata: salvar com o mesmo nome dá `200`.
- Reativar nunca dá `409` de nome. Na prática o banco só aceita um serviço por nome, então não existe outro com o mesmo nome (confirmado pelo CARTOGRAFO no ADR-057).
- Inativar ou mudar o valor padrão não altera item de OS já gravado: o valor é congelado na entrada na OS (`valor_cobrado`, `subtotal`). Coberto por `ServicoAtualizarIT`.

> **Como os exemplos do `PUT` foram obtidos.** Em 2026-12-23, na branch `feat/f12-f05c-servicos-editar`, escrevi `ServicoAtualizarContratoIT`. Ele faz cada chamada via MockMvc contra MySQL 8.4 real (Testcontainers) e compara o corpo **inteiro** com o texto abaixo, sem o `timestamp`. Os corpos são esses, não reescritos. **Não subi a API com `curl`**: o ambiente desta sessão não deixou iniciar o processo da API. Por isso não vi cabeçalhos HTTP reais (`Content-Type`) e as respostas abaixo não trazem esse cabeçalho. O `timestamp` muda a cada chamada e aparece aqui só com valor ilustrativo. O banco de teste tinha `1 = Troca de óleo` (ativo) e `2 = Alinhamento` (ativo).

### Resposta `200`: edição

```bash
curl -i -X PUT http://localhost:8080/api/v1/servicos/2 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"  Alinhamento e balanceamento ","valorPadraoMaoObra":120.00,"tempoEstimadoHoras":1.5,"ativo":true}'
```

```
HTTP/1.1 200

{"id":2,"nome":"Alinhamento e balanceamento","valorPadraoMaoObra":120.00,"tempoEstimadoHoras":1.5,"ativo":true}
```

O nome voltou sem os espaços das pontas. O `curl` é o comando equivalente ao que o teste envia; o teste usa MockMvc, não `curl`.

### Resposta `200`: inativar

Mesmo `PUT`, com `"ativo":false`:

```
{"id":2,"nome":"Alinhamento","valorPadraoMaoObra":80.00,"tempoEstimadoHoras":1.0,"ativo":false}
```

O serviço sai de `GET /servicos?ativo=true` e continua em `GET /servicos` sem filtro (`ServicoAtualizarIT`). Para reativar, envie `"ativo":true`.

### Erro `404`: serviço inexistente

`PUT /api/v1/servicos/999`:

```
HTTP/1.1 404

{"timestamp":"2026-12-23T13:17:43.11117-03:00","status":404,"erro":"Not Found","codigo":"SERVICO_NAO_ENCONTRADO","mensagem":"Servico nao encontrado","path":"/api/v1/servicos/999","erros":[]}
```

Nada é gravado.

### Erro `409`: nome já usado por outro serviço

Corpo com `"nome":"  troca de OLEO "`, em edição do serviço 2, havendo o serviço 1 chamado `Troca de óleo`:

```
HTTP/1.1 409

{"timestamp":"2026-12-23T13:17:43.126206-03:00","status":409,"erro":"Conflict","codigo":"SERVICO_NOME_DUPLICADO","mensagem":"Servico ja cadastrado com este nome","path":"/api/v1/servicos/2","erros":[{"campo":"nome","chave":"servico.form.nome.duplicado"}]}
```

O serviço em edição não muda. Caixa, acento e espaços nas pontas não escapam da comparação (`ServicoAtualizarIT`, contra MySQL real). A resposta não repete o nome enviado nem identifica o outro serviço.

Se duas edições disputarem o mesmo nome ao mesmo tempo, uma recebe `200` e a outra `409` (`ServicoAtualizarIT`, com `CountDownLatch`). O `409` pode vir como `GRAVACAO_SIMULTANEA` se o banco derrubar a gravação por espera de lock. Quem recebe pode reenviar.

### Erro `400`: campo inválido

Nome em branco, valor `-1` e tempo `0`, tudo no mesmo envio:

```
HTTP/1.1 400

{"timestamp":"2026-12-23T13:17:43.136538-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"servico.form.nome.obrigatorio; servico.form.valorPadraoMaoObra.invalido; servico.form.tempoEstimadoHoras.invalido","path":"/api/v1/servicos/2","erros":[{"campo":"nome","chave":"servico.form.nome.obrigatorio"},{"campo":"tempoEstimadoHoras","chave":"servico.form.tempoEstimadoHoras.invalido"},{"campo":"valorPadraoMaoObra","chave":"servico.form.valorPadraoMaoObra.invalido"}]}
```

- Use `erros[]` (ordenado por `campo`), não a `mensagem`. A ordem das chaves dentro de `mensagem` mudou entre duas execuções que fiz.
- Chaves: as do `POST` ([Chaves de validação](#erro-400-campo-inválido)) e, só no `PUT`, `servico.form.ativo.obrigatorio`.

`ativo` ausente:

```
{"timestamp":"2026-12-23T13:17:43.14033-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"servico.form.ativo.obrigatorio","path":"/api/v1/servicos/2","erros":[{"campo":"ativo","chave":"servico.form.ativo.obrigatorio"}]}
```

### Erro `400`: corpo ilegível

JSON malformado (`{"nome":`):

```
{"timestamp":"2026-12-23T13:17:43.143107-03:00","status":400,"erro":"Bad Request","codigo":"CORPO_INVALIDO","mensagem":"Corpo da requisicao invalido","path":"/api/v1/servicos/2","erros":[]}
```

### Erros `401` e `415`

Sem token, ou com token inválido: `401` com `codigo` `NAO_AUTENTICADO`, igual ao do `POST`, e nada é alterado. `Content-Type` diferente de `application/json`: `415` com `TIPO_CONTEUDO_NAO_SUPORTADO`. O `401` está coberto por `ServicoAtualizarIT` (só o status). **Não capturei o corpo do `401` nem do `415` do `PUT`**; valem como os do `POST` por serem do mesmo handler, o que é suposição minha.

### Log

Sucesso registra só `servicoId`, `ativo` e `usuarioId`. Conflito de nome registra `servicos.editar.conflito servicoId=… campo=nome usuarioId=…` (antes saía como `servicos.criar.conflito`). O teste unitário `ServicoAtualizarServiceTest` confere o log de sucesso e o do conflito. Não li o log de uma API em execução.

## Divergência do card da F12

O card pede unicidade só entre serviços **ativos** e o código `SERVICO_NOME_EM_USO`. O sistema faz diferente, por decisão já aceita (ADR-048) que o ADR-057 mantém, ainda "Proposto" e sem aceite da pessoa dona do produto:

| Card | Implementado |
|---|---|
| Nome repetido de serviço inativo é permitido (US-SRV-ED-05, `200`) | `409`: o índice `uk_servicos_nome` vale para ativos e inativos |
| Reativar com nome em uso dá `409` (US-SRV-ED-02) | Não acontece: o estado de partida não existe no banco. Reativar dá `200` |
| Código `SERVICO_NOME_EM_USO` | `SERVICO_NOME_DUPLICADO`, o mesmo do `POST` |
| Erro com `mensagem` de serviço não encontrado | `codigo` `SERVICO_NAO_ENCONTRADO` e `mensagem` `Servico nao encontrado` |
| Valor de mão de obra zero a confirmar (dúvida 3) | Recusado (`@Positive`) |

Não escrevi teste nem exemplo de "nome de inativo dá `409`" como definitivo: se a escolha do ADR-057 for outra, esses comportamentos se invertem e esta seção muda.

## O que não foi verificado

- Autenticação nas três famílias de rota: `CatalogoFluxosCriticosIT` (ESPRESSO, 5 testes, passou segundo o relato dele; eu não o rodei) prova 401 em `/servicos`, `/pecas` e `/pecas/{id}/movimentacoes` e 200 com token em `/servicos` e `/pecas`. O 2xx ou 404 `PECA_NAO_ENCONTRADA` de movimentações depende da F16: nesta branch a rota não existe.
- A captura de 2026-12-22 cobre só o `GET`. Os exemplos do `POST` abaixo continuam os de 2026-11-27 (ramo `feat/f11-servicos-criar-main`) e não foram refeitos.
- O `GET /v3/api-docs` completo, em particular a lista de valores de `codigo`. Conferi só a anotação no código (`ServicoController.criar`), que declara 201, 400, 401, 409, 415 e 500.
- Número como texto (`"valorPadraoMaoObra":"150.00"`). Só testei `"abc"`.
- Dados pessoais: serviço de catálogo não guarda dado pessoal. Os logs da operação levam só o id.
