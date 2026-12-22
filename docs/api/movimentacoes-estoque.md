# API de Movimentação de Estoque (F16)

Registra entrada, saída e ajuste manual de estoque de uma peça e consulta o histórico. Exige usuário autenticado; ADMIN e FUNCIONARIO têm o mesmo acesso. Só API: as telas são da F36.

- **Base:** `/api/v1`
- **Contrato gerado:** `GET /v3/api-docs` (OpenAPI). Não conferi o JSON gerado, só as anotações em `MovimentacaoEstoqueController`.
- **Decisões:** ADR-047 (lock e espera), ADR-053 (movimentação imutável), ADR-020 (409 de regra de negócio)
- **Códigos de erro:** `docs/api/erros.md`
- **Migrations:** nenhuma nova. As colunas vêm da V13 e da V14.

> **Como os exemplos foram obtidos.** Em 2026-12-22, subi a API da branch `feat/f14-saldos-movimentacao-estoque` (working tree, antes da correção do `sub` não numérico e do `400` de saldo) com `./mvnw spring-boot:run` contra um MySQL 8.4 descartável (Docker, porta 3399), com todas as migrations aplicadas e um usuário fictício. Rodei as chamadas com `curl` e colei as respostas. Troquei a porta de teste (8089) por `8080` e tirei o token. O `timestamp` dos erros muda a cada chamada.

## Resumo

| Método | Rota | Sucesso | Erros possíveis |
|---|---|---|---|
| `POST` | `/pecas/{id}/movimentacoes` | `201` | 400 (inclui `ESTOQUE_INSUFICIENTE` e `tipo` fora do enum), 401, 404, 409 (`GRAVACAO_SIMULTANEA`), 415, 500 |
| `GET` | `/pecas/{id}/movimentacoes` | `200` | 400, 401, 404, 500 |

`PUT`, `PATCH` e `DELETE` em `/pecas/{id}/movimentacoes` respondem `405`. Não existe rota `/pecas/{id}/movimentacoes/{movId}`: ali a resposta é `404`. O histórico é imutável. Não há estorno nem edição.

## Autenticação

Peça o token em `POST /api/v1/auth/login` e envie `Authorization: Bearer <token>`. Sem token, ou com token inválido ou expirado, a resposta é `401` e nada é gravado. Nos exemplos, `$TOKEN` guarda o campo `token` do login.

O usuário da movimentação é o do token. O corpo não aceita usuário.

## Campos do corpo (`POST`)

| Campo | Obrigatório | Regra |
|---|---|---|
| `tipo` | sim | `ENTRADA`, `SAIDA` ou `AJUSTE` |
| `quantidade` | sim | inteiro. `ENTRADA` e `SAIDA`: a diferença, maior ou igual a 1. `AJUSTE`: a contagem física final, maior ou igual a 0 e diferente do saldo atual |
| `motivo` | sim | 1 a 255 caracteres depois de tirar os espaços das pontas. O texto gravado é o aparado |

## Campos da resposta

| Campo | Tipo | Observação |
|---|---|---|
| `id` | número | |
| `tipo` | texto | `ENTRADA`, `SAIDA` ou `AJUSTE` |
| `quantidade` | inteiro | **variação com sinal**: `SAIDA` de 4 volta `-4`. No `AJUSTE`, é a diferença (10 para 7 volta `-3`), não a contagem enviada |
| `quantidadeAnterior` | inteiro | saldo antes |
| `quantidadePosterior` | inteiro | saldo depois |
| `motivo` | texto | |
| `criadoEm` | texto | ISO 8601 em UTC |
| `usuario` | objeto | só `id` e `nome`. Nunca email |

O tipo vem em texto próprio, separado de quantidade, motivo e data. Nenhum campo depende de cor ou ícone.

> **`criadoEm` muda de precisão.** O `POST` devolve a hora com microssegundos (`2026-12-22T17:01:57.408141Z`). O `GET` devolve a mesma movimentação sem frações (`2026-12-22T17:01:57Z`). Não compare os dois por igualdade de texto. A ordem do histórico é data decrescente e, em empate, `id` decrescente (`MovimentacaoEstoqueService.ORDEM_HISTORICO`).

## POST /pecas/{id}/movimentacoes

### Entrada

```bash
curl -i -X POST http://localhost:8080/api/v1/pecas/1/movimentacoes \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"tipo":"ENTRADA","quantidade":5,"motivo":"Compra do fornecedor"}'
```

Resposta `201` (peça com saldo 10):

```json
{"id":2,"tipo":"ENTRADA","quantidade":5,"quantidadeAnterior":10,"quantidadePosterior":15,"motivo":"Compra do fornecedor","criadoEm":"2026-12-22T17:01:57.408141Z","usuario":{"id":1,"nome":"Atendente Teste"}}
```

A resposta não traz `Location`: não existe rota para ler uma movimentação sozinha.

### Saída

Corpo `{"tipo":"SAIDA","quantidade":4,"motivo":"Venda no balcão"}`. Resposta `201`:

```json
{"id":3,"tipo":"SAIDA","quantidade":-4,"quantidadeAnterior":15,"quantidadePosterior":11,"motivo":"Venda no balcão","criadoEm":"2026-12-22T17:01:57.428855Z","usuario":{"id":1,"nome":"Atendente Teste"}}
```

Saída igual ao saldo é aceita e o saldo vai a 0. Eu não rodei esse caso com `curl`; ele está no `MovimentacaoEstoqueIT` (relatado pelo ESPRESSO).

### Ajuste

`quantidade` é a contagem física final. Corpo `{"tipo":"AJUSTE","quantidade":7,"motivo":"Contagem física"}` com saldo 11. Resposta `201`:

```json
{"id":4,"tipo":"AJUSTE","quantidade":-4,"quantidadeAnterior":11,"quantidadePosterior":7,"motivo":"Contagem física","criadoEm":"2026-12-22T17:01:57.445598Z","usuario":{"id":1,"nome":"Atendente Teste"}}
```

Ajuste para `0` é aceito (só no `MovimentacaoEstoqueIT`, não rodei com `curl`).

### Alerta de estoque baixo depois da saída

Peça `VI-300` com saldo 8 e mínimo 5. Antes da saída, `GET /api/v1/pecas?q=VI-300` devolve `"quantidadeEstoque":8,"estoqueMinimo":5,"estoqueBaixo":false`. Saída de 3 (`"motivo":"Troca de velas na OS 12"`), `201`, e a consulta seguinte devolve:

```json
{"itens":[{"id":2,"nome":"Vela de ignição","codigo":"VI-300","precoVenda":32.00,"quantidadeEstoque":5,"estoqueMinimo":5,"estoqueBaixo":true}],"pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

O alerta é calculado pela lista de peças (`quantidadeEstoque <= estoqueMinimo`). Esta rota só mantém o saldo correto.

### Erro `400`: estoque insuficiente

Saída de 50 com saldo 7 (corpo de exemplo da rodada anterior, quando ainda respondia 409; o código agora responde 400 e o IT confere isso, mas o `curl` não foi refeito):

```
HTTP/1.1 400

{"timestamp":"2026-12-22T14:01:57.462644-03:00","status":400,"erro":"Bad Request","codigo":"ESTOQUE_INSUFICIENTE","mensagem":"Estoque insuficiente para a saida","path":"/api/v1/pecas/1/movimentacoes","erros":[{"campo":"quantidade","chave":"movimentacao.form.quantidade.insuficiente"}]}
```

O saldo não muda e nenhuma movimentação é criada. A mensagem não repete o valor enviado. **Contrato (ADR-055, revisão de 22/12):** `400` no campo `quantidade`, como pedem os critérios 22 e 26; repetir o pedido dá o mesmo resultado, então não é conflito. O front separa os casos pelo `codigo`: `VALIDACAO_CAMPO` (corrija o campo) e `ESTOQUE_INSUFICIENTE` (o saldo não comporta).

Duas saídas simultâneas de 3 com saldo 5: uma responde `201`, a outra `400 ESTOQUE_INSUFICIENTE`, e o saldo final é 2. Isso vem do `MovimentacaoEstoqueIT` (ESPRESSO). **Não reproduzi com `curl`.**

### Erro `400`: campo inválido

Ajuste para o mesmo valor do saldo (saldo 7, `AJUSTE` de 7):

```
HTTP/1.1 400

{"timestamp":"2026-12-22T14:01:57.476337-03:00","status":400,"erro":"Bad Request","codigo":"VALIDACAO_CAMPO","mensagem":"movimentacao.form.quantidade.ajusteIgual","path":"/api/v1/pecas/1/movimentacoes","erros":[{"campo":"quantidade","chave":"movimentacao.form.quantidade.ajusteIgual"}]}
```

Ajuste negativo (`-1`) e quantidade decimal (`1.5`) voltam `400 VALIDACAO_CAMPO` com a chave `movimentacao.form.quantidade.invalida`. Motivo só com espaços volta `400 VALIDACAO_CAMPO` com `movimentacao.form.motivo.obrigatorio`. Nos quatro casos, nada é gravado.

### Erro `400`: tipo fora do enum ou JSON ilegível

`{"tipo":"TRANSFERENCIA","quantidade":1,"motivo":"x"}`:

```
HTTP/1.1 400

{"timestamp":"2026-12-22T14:01:57.513685-03:00","status":400,"erro":"Bad Request","codigo":"CORPO_INVALIDO","mensagem":"Corpo da requisicao invalido","path":"/api/v1/pecas/1/movimentacoes","erros":[]}
```

`{"tipo":1,...}` (número no lugar do texto) também responde `400`; o teste `shouldReturn400WhenTypeIsANumber` está habilitado e passa (rodado em 2026-12-22). Não conferi o `codigo` desse caso com `curl`. `erros[]` vem vazio no caso do `curl` acima: a tela não consegue apontar o campo. Os demais casos de `400` não foram rodados com `curl`: `tipo` ausente, `quantidade` ausente, motivo de 256 caracteres, entrada que estouraria o inteiro. Estão no `MovimentacaoEstoqueIT` e no `MovimentacaoEstoqueManualServiceTest`.

### Erro `404`: peça inexistente

```
HTTP/1.1 404

{"timestamp":"2026-12-22T14:01:57.531556-03:00","status":404,"erro":"Not Found","codigo":"PECA_NAO_ENCONTRADA","mensagem":"Peca nao encontrada","path":"/api/v1/pecas/999/movimentacoes","erros":[]}
```

### Erro `401`: sem token

```
HTTP/1.1 401

{"timestamp":"2026-12-22T14:01:57.669261-03:00","status":401,"erro":"Unauthorized","codigo":"NAO_AUTENTICADO","mensagem":"Nao autenticado","path":"/api/v1/pecas/1/movimentacoes","erros":[]}
```

Token com `sub` não numérico também responde `401 NAO_AUTENTICADO` e não grava nada (antes respondia 500). Isso está no `MovimentacaoEstoqueBordasIT` e no `MovimentacaoEstoqueManualServiceTest`; o teste de integração injeta o JWT por `MockMvc`, sem assinatura real. Não rodei com `curl`.

> **Lacuna conhecida (VIGIA, VG-F16-01).** Token válido cujo `sub` é um id de usuário **inexistente** responde `500`, não `401`. A transação volta inteira e nada é gravado. Também não há conferência de usuário desativado: o token vale até expirar (7 dias). Correção ainda não feita; está com o ESPRESSO.

### Erro `415`: tipo de conteúdo

Com `Content-Type: text/plain`: `415` e `codigo` `TIPO_CONTEUDO_NAO_SUPORTADO`.

### Erro `409`: `GRAVACAO_SIMULTANEA`

A peça é travada durante a gravação. Se a espera pelo lock passar de `DB_LOCK_WAIT_TIMEOUT_S` (padrão 3 s), a resposta é `409 GRAVACAO_SIMULTANEA`, o saldo não muda e nada é gravado. Esse caminho tem teste: `MovimentacaoEstoqueIT.shouldReturn409GravacaoSimultaneaAndWriteNothingWhenRowLockTimesOut`, que segura a linha da peça com `SELECT ... FOR UPDATE` em outra conexão até a espera esgotar. Rodei a classe em 2026-12-22 e passou. **Não reproduzi com `curl`**, então não tenho um corpo de resposta real para colar aqui. Repetir o pedido depois de alguns segundos é seguro.

## GET /pecas/{id}/movimentacoes

Da mais recente para a mais antiga.

| Parâmetro | Padrão | Regra |
|---|---|---|
| `page` | `0` | base 0, mínimo 0 |
| `size` | `20` | de 1 a 100 |

Campos da página: `itens`, `pagina`, `tamanho` (o `size` pedido), `totalItens` e `totalPaginas`. Peça sem movimentação responde `200` com `itens` vazio (caso do IT, não rodei com `curl`).

```bash
curl -i http://localhost:8080/api/v1/pecas/1/movimentacoes -H "Authorization: Bearer $TOKEN"
```

```json
{"itens":[
  {"id":4,"tipo":"AJUSTE","quantidade":-4,"quantidadeAnterior":11,"quantidadePosterior":7,"motivo":"Contagem física","criadoEm":"2026-12-22T17:01:57Z","usuario":{"id":1,"nome":"Atendente Teste"}},
  {"id":3,"tipo":"SAIDA","quantidade":-4,"quantidadeAnterior":15,"quantidadePosterior":11,"motivo":"Venda no balcão","criadoEm":"2026-12-22T17:01:57Z","usuario":{"id":1,"nome":"Atendente Teste"}},
  {"id":2,"tipo":"ENTRADA","quantidade":5,"quantidadeAnterior":10,"quantidadePosterior":15,"motivo":"Compra do fornecedor","criadoEm":"2026-12-22T17:01:57Z","usuario":{"id":1,"nome":"Atendente Teste"}},
  {"id":1,"tipo":"ENTRADA","quantidade":10,"quantidadeAnterior":0,"quantidadePosterior":10,"motivo":"Estoque inicial","criadoEm":"2026-12-22T17:01:57Z","usuario":{"id":1,"nome":"Atendente Teste"}}
],"pagina":0,"tamanho":20,"totalItens":4,"totalPaginas":1}
```

(A resposta real vem numa linha só; quebrei para ler.) A movimentação `id 1` é o "Estoque inicial" gravado quando a peça foi criada com `quantidadeInicial` 10 (F14).

### Segunda página

`GET /pecas/1/movimentacoes?size=2&page=1` devolve os itens `id 2` e `id 1`, com `"pagina":1,"tamanho":2,"totalItens":4,"totalPaginas":2`.

### Erros do `GET`

| Caso | HTTP | `codigo` | Visto com `curl` |
|---|---|---|---|
| `size=101` | 400 | `PARAMETRO_INVALIDO`, mensagem `Parametro invalido: size` | sim |
| `page=-1` | 400 | `PARAMETRO_INVALIDO`, mensagem `Parametro invalido: page` | sim |
| peça `999` | 404 | `PECA_NAO_ENCONTRADA` | sim |
| sem token | 401 | `NAO_AUTENTICADO` | sim (no `GET`) |

## Histórico imutável: `405` e `404`

`PUT /pecas/1/movimentacoes` e `DELETE /pecas/1/movimentacoes`:

```
HTTP/1.1 405

{"timestamp":"2026-12-22T14:01:57.634617-03:00","status":405,"erro":"Method Not Allowed","codigo":"METODO_NAO_PERMITIDO","mensagem":"Metodo nao permitido","path":"/api/v1/pecas/1/movimentacoes","erros":[]}
```

`DELETE /pecas/1/movimentacoes/1` responde `404` com `RECURSO_NAO_ENCONTRADO`, porque a rota não existe. **Diverge do card** (critério 19 diz `405` "para ela"). `PATCH` não foi rodado com `curl`; está no `MovimentacaoEstoqueIT`.

## Dado pessoal

- **Dado:** id e nome do usuário que executou a movimentação.
- **Finalidade:** auditoria interna de quem alterou o estoque.
- **Base legal:** legítimo interesse (LGPD, art. 7º, IX).
- **Retenção:** há **conflito aberto**. O card diz "enquanto a peça existir". O ADR-053 e a P20 de `docs/security/lgpd-registro-dados-pessoais.md` dizem 5 anos com expurgo. Como não existe exclusão de peça, na prática o prazo é indeterminado. Decisão com a pessoa dona do produto e o VIGIA. Não alterei o registro LGPD.
- **Minimização:** a resposta traz só `id` e `nome`. O log da F16 leva só ids, tipo e variação (conforme o ESPRESSO e o VIGIA; eu não li o log da API que subi). O ERROR do teste de atomicidade, visto na saída do teste em 2026-12-22, traz só a classe da exceção e o `path`.
- **Texto livre:** `motivo` pode receber dado pessoal digitado pelo atendente (ex.: nome de cliente ou placa), e o histórico é imutável. Não há como apagar. Orientação ao usuário: não informe nome, placa ou telefone no motivo (VIGIA, VG-F16-02). A rotina de anonimização do autor (P2) não existe; o que a API devolve em `usuario.nome` depois dela está indefinido.

## Decisões pendentes com a pessoa dona do produto

| # | Ponto | Situação no código | Efeito se mudar |
|---|---|---|---|
| 1 | Saldo insuficiente: `400` ou `409` (critérios 3 e 16) | `400 ESTOQUE_INSUFICIENTE` (ADR-055). A revisão citava 409; o código não responde 409 nesse caso | só o handler e os testes dos critérios 3 e 16 |
| 2 | `/movimentacoes/{movId}`: `404` ou `405` (critério 19) | `404 RECURSO_NAO_ENCONTRADO`; a coleção dá `405`. A asserção do IT fixa só um valor | só a asserção, ou rota nova só para devolver 405 |
| 3 | Retenção: "enquanto a peça existir" (card) ou 5 anos (ADR-053, P20) | `fk_mov_peca` e `fk_mov_usuario` sem `ON DELETE`: a FK não apaga junto | texto do card e do registro LGPD; cascata exigiria migration |
| 4 | Mínimo do motivo (BUSSOLA propôs 3) | mínimo 1, como no card | uma constante e o teste |

## O que não foi verificado

- O `GET /v3/api-docs` gerado. Conferi só as anotações do controller.
- Concorrência, atomicidade, `GRAVACAO_SIMULTANEA`, saída igual ao saldo, ajuste para zero e `PATCH`: só pelos testes, não por `curl`.
- Os logs da API que subi para esta documentação não foram inspecionados em busca de nome ou email.
- Os exemplos `curl` vêm de uma rodada anterior, feita antes da correção do `sub` não numérico e do `400` de saldo (o corpo do `400` está marcado acima). Não refiz.
- Peça inativa aceita movimentação? O IT aceita 201, 400, 404 ou 409; o comportamento real não está fixado.

## Testes desta documentação

Rodei em 2026-12-22, na branch `feat/f16-f05g-movimentacao-de-estoque` (working tree com os ajustes da revisão):

```
./apps/api/mvnw -f apps/api/pom.xml -o verify -Dtest='MovimentacaoEstoque*Test' -Dit.test='MovimentacaoEstoque*IT' -Dsurefire.failIfNoSpecifiedTests=false
```

Resultado: unitários 24 testes, 0 falhas; `MovimentacaoEstoqueBordasIT` 35, 0 falhas; `MovimentacaoEstoqueIT` 39, 0 falhas; `BUILD SUCCESS`. Não vi o aviso "Surefire is going to kill self fork JVM" nessa execução.
