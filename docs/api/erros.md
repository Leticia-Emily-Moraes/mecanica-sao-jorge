# Códigos de erro da API

Todo erro tem o corpo abaixo. O campo `codigo` é estável: o app decide pelo código e pela `chave`, nunca pelo texto de `mensagem`. Renomear um código é mudança incompatível (ADR-041).

```json
{"timestamp":"...","status":409,"erro":"Conflict","codigo":"SERVICO_NOME_DUPLICADO","mensagem":"...","path":"/api/v1/servicos","erros":[{"campo":"nome","chave":"servico.form.nome.duplicado"}]}
```

`erros[]` pode vir vazio. Quando há erro de campo, cada item traz `campo` e `chave` (chave de i18n). A resposta nunca repete o valor enviado.

Fonte: `apps/api/src/main/java/br/com/mecanicasaojorge/api/exception/CodigoErro.java` e `GlobalExceptionHandler.java`. O status HTTP de cada linha vem do handler; marquei "visto em execução" só onde chamei a API de verdade.

## Genéricos

| Código | HTTP | Quando | Visto em execução |
|---|---|---|---|
| `VALIDACAO_CAMPO` | 400 | Bean Validation reprovou um ou mais campos | sim (POST /servicos) |
| `PARAMETRO_INVALIDO` | 400 | parâmetro de rota ou query inválido | sim (GET /pecas/{id}/movimentacoes, `size` e `page`) |
| `CORPO_INVALIDO` | 400 | JSON malformado, corpo vazio ou tipo errado (texto em número, número em texto; ADR-051). Exceção: no `PATCH /ordens-servico/{id}/status`, corpo vazio é `VALIDACAO_CAMPO` no campo `status` (ADR-061) | sim (POST /servicos) |
| `NAO_AUTENTICADO` | 401 | token ausente, inválido, expirado ou com `sub` não numérico (F16) | sim (POST /servicos) |
| `RECURSO_NAO_ENCONTRADO` | 404 | rota ou recurso sem código próprio (ex.: `DELETE /pecas/{id}/movimentacoes/{movId}`) | sim |
| `METODO_NAO_PERMITIDO` | 405 | método HTTP não aceito pela rota (ex.: `PUT` e `DELETE` em `/pecas/{id}/movimentacoes`) | sim |
| `GRAVACAO_SIMULTANEA` | 409 | disputa de gravação sem código de domínio, ou espera de lock esgotada (`DB_LOCK_WAIT_TIMEOUT_S`) na movimentação de estoque | não (coberto só por teste de integração, sem `curl`) |
| `TIPO_CONTEUDO_NAO_SUPORTADO` | 415 | `Content-Type` diferente de `application/json` | sim (POST /servicos) |
| `ERRO_INTERNO` | 500 | erro inesperado; sem detalhe interno no corpo | não |

## De domínio

| Código | HTTP | Rota | Campo em `erros[]` | Visto em execução |
|---|---|---|---|---|
| `AUTH_CREDENCIAIS_INVALIDAS` | 401 | `POST /auth/login` | — | não |
| `CLIENTE_NAO_ENCONTRADO` | 404 | rotas de cliente, de veículo do cliente e `POST /ordens-servico` | — | não |
| `VEICULO_NAO_ENCONTRADO` | 404 | rotas de veículo e `POST /ordens-servico` | — | não |
| `VEICULO_DE_OUTRO_CLIENTE` (novo, F18) | 422 | `POST /ordens-servico` | — | não (coberto por `OrdemServicoCriarIT`) |
| `CLIENTE_CPF_DUPLICADO` | 409 | `POST` e `PUT` de cliente | — | não |
| `CLIENTE_EMAIL_DUPLICADO` | 409 | `POST` e `PUT` de cliente | — | não |
| `VEICULO_PLACA_DUPLICADA` | 409 | `POST` e `PUT` de veículo | — | não |
| `SERVICO_NOME_DUPLICADO` (novo, F11) | 409 | `POST /servicos`, `PUT /servicos/{id}` | `nome`, chave `servico.form.nome.duplicado` | sim |
| `SERVICO_NAO_ENCONTRADO` (novo, F12) | 404 | `PUT /servicos/{id}` | — | não (corpo travado em `ServicoAtualizarContratoIT`) |
| `PECA_CODIGO_DUPLICADO` (novo, F14) | 409 | `POST /pecas` | `codigo`, chave `peca.form.codigo.duplicado` | sim |
| `PECA_NAO_ENCONTRADA` (novo, F15) | 404 | `PUT /pecas/{id}`, `POST` e `GET /pecas/{id}/movimentacoes` | — | sim (F16) |
| `ESTOQUE_INSUFICIENTE` (novo, F16) | 400 | `POST /pecas/{id}/movimentacoes` | `quantidade`, chave `movimentacao.form.quantidade.insuficiente` | sim |
| `ESTOQUE_INSUFICIENTE` (F19) | 422 | `POST /ordens-servico/{id}/itens-pecas` | — | não (coberto por `OrdemServicoItemIT`) |
| `ORDEM_SERVICO_NAO_ENCONTRADA` (novo, F19) | 404 | `GET /ordens-servico/{id}` e rotas de itens, desconto, status e transições | — | não (idem) |
| `OS_ITEM_NAO_ENCONTRADO` (novo, F19) | 404 | `DELETE` de item da OS | — | não (idem) |
| `OS_STATUS_NAO_EDITAVEL` (novo, F19) | 409 | rotas de itens e desconto | — | não (idem) |
| `SERVICO_INATIVO` (novo, F19) | 422 | `POST /ordens-servico/{id}/itens-servico` | — | não (idem) |
| `PECA_INATIVA` (novo, F19) | 422 | `POST /ordens-servico/{id}/itens-pecas` | — | não (idem) |
| `OS_DESCONTO_MAIOR_QUE_ITENS` (novo, F19) | 422 | `PATCH /ordens-servico/{id}/desconto` | — | não (idem) |
| `OS_DESCONTO_IMPEDE_REMOCAO` (novo, F19) | 422 | `DELETE` de item da OS | — | não (idem) |
| `OS_VALOR_ACIMA_DO_LIMITE` (novo, F19) | 422 | inclusão de item na OS | — | não (idem) |
| `OS_TRANSICAO_INVALIDA` (novo, F20) | 422 | `PATCH /ordens-servico/{id}/status` | — | não (coberto por `OrdemServicoStatusIT`) |
| `OS_PARCELAS_STATUS_INVALIDO` (novo, F21) | 409 | `POST /ordens-servico/{id}/parcelas` | `status`, chave `os.parcelas.status_invalido` | não (coberto por `OrdemServicoParcelaIT`) |
| `OS_PARCELAS_JA_GERADAS` (novo, F21) | 409 | `POST /ordens-servico/{id}/parcelas` | `parcelas`, chave `os.parcelas.ja_geradas` | não (idem) |
| `OS_PARCELAS_TOTAL_ZERO` (novo, F21) | 422 | `POST /ordens-servico/{id}/parcelas` | `valorTotal`, chave `os.parcelas.total_zero` | não (idem) |
| `PARCELA_NAO_ENCONTRADA` (novo, F22) | 404 | `POST /parcelas/{id}/pagamentos` | — | não (coberto por `PagamentoRegistroAceiteIT`) |
| `PARCELA_QUITADA` (novo, F22) | 422 | `POST /parcelas/{id}/pagamentos` | — | não (idem) |
| `PAGAMENTO_EXCEDE_SALDO` (novo, F22) | 422 | `POST /parcelas/{id}/pagamentos` | — | não (idem) |
| `LANCAMENTO_NAO_ENCONTRADO` (novo, F23) | 404 | `GET /financeiro/{id}` | — | não (coberto por `FinanceiroDetalheIT`) |
| `VAGA_NAO_ENCONTRADA` (novo, F48) | 404 | `PUT` e `DELETE /vagas/{id}/ocupacao` | — | não (coberto por `VagaIT`) |
| `VAGA_OCUPADA` (novo, F48) | 409 | `PUT /vagas/{id}/ocupacao` | — | não (idem) |
| `VEICULO_EM_OUTRA_VAGA` (novo, F48) | 409 | `PUT /vagas/{id}/ocupacao` | — | não (idem) |
| `CHAVE_IDEMPOTENCIA_REUTILIZADA` (novo, F43) | 422 | `POST /financeiro` e `POST /parcelas/{id}/pagamentos` | — | não (coberto por `LancamentoManualIT` e `PagamentoIdempotenciaIT`) |

No `POST /parcelas/{id}/pagamentos` (F22), o `VALIDACAO_CAMPO` usa os campos `valor`, `formaPagamento` e `data`, com `chave` nula: o texto para o usuário vem em `mensagem`.

`VEICULO_NAO_ENCONTRADO` também sai no `PUT /vagas/{id}/ocupacao`.

`SERVICO_NAO_ENCONTRADO` e `PECA_NAO_ENCONTRADA` também saem na inclusão de item na OS.

Os campos de `erros[]` dos códigos de cliente e veículo não foram conferidos aqui. Veja `docs/api/clientes.md` e `docs/api/veiculos.md`.

## Chaves de validação de serviço (F11)

| Campo | Chave |
|---|---|
| `nome` | `servico.form.nome.obrigatorio`, `servico.form.nome.tamanho`, `servico.form.nome.duplicado` |
| `valorPadraoMaoObra` | `servico.form.valorPadraoMaoObra.invalido` |
| `tempoEstimadoHoras` | `servico.form.tempoEstimadoHoras.invalido` |

## Chaves de validação de movimentação de estoque (F16)

| Campo | Chave | Quando |
|---|---|---|
| `quantidade` | `movimentacao.form.quantidade.invalida` | ausente, decimal, fora da faixa do tipo (ex.: `AJUSTE` negativo) |
| `quantidade` | `movimentacao.form.quantidade.ajusteIgual` | `AJUSTE` igual ao saldo atual |
| `quantidade` | `movimentacao.form.quantidade.insuficiente` | `SAIDA` maior que o saldo (400, `ESTOQUE_INSUFICIENTE`) |
| `motivo` | `movimentacao.form.motivo.obrigatorio` | ausente, vazio ou só espaços |
| `motivo` | `movimentacao.form.motivo.tamanho` | mais de 255 caracteres (chave lida no código; não rodei com `curl`) |

`tipo` fora do enum devolve `CORPO_INVALIDO` com `erros[]` vazio.

## Chaves de validação de peça (F14, F15)

| Campo | Chave |
|---|---|
| `nome` | `peca.form.nome.obrigatorio` |
| `custo` | `peca.form.custo.invalido` |

Lista parcial: só as chaves que vi em resposta real. As demais estão em `PecaRequest.java`.

## Chaves de validação de parcelas (F21)

Vão em `erros[].chave`; `mensagem` traz o texto em português.

| Campo | Chave |
|---|---|
| `numeroParcelas` | `os.parcelas.form.numeroParcelas.invalido` |
| `periodicidade` | `os.parcelas.form.periodicidade.invalida` |
| `diaVencimento` | `os.parcelas.form.diaVencimento.faixa`, `.obrigatorio` (`MENSAL`), `.proibido` (`SEMANAL`) |

## Códigos reservados e fora do enum

O ADR-041 reserva códigos para features futuras. Os códigos de serviço, peça e estoque (F12, F15, F16) já estão no enum. Confira `CodigoErro.java` antes de assumir que um código reservado existe.
