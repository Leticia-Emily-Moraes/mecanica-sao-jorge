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
| `PARAMETRO_INVALIDO` | 400 | parâmetro de rota ou query inválido | não |
| `CORPO_INVALIDO` | 400 | JSON malformado, corpo vazio ou tipo errado (texto em número, número em texto; ADR-051) | sim (POST /servicos) |
| `NAO_AUTENTICADO` | 401 | token ausente, inválido ou expirado | sim (POST /servicos) |
| `RECURSO_NAO_ENCONTRADO` | 404 | rota ou recurso sem código próprio | não |
| `METODO_NAO_PERMITIDO` | 405 | método HTTP não aceito pela rota | não |
| `GRAVACAO_SIMULTANEA` | 409 | disputa de gravação sem código de domínio | não |
| `TIPO_CONTEUDO_NAO_SUPORTADO` | 415 | `Content-Type` diferente de `application/json` | sim (POST /servicos) |
| `ERRO_INTERNO` | 500 | erro inesperado; sem detalhe interno no corpo | não |

## De domínio

| Código | HTTP | Rota | Campo em `erros[]` | Visto em execução |
|---|---|---|---|---|
| `AUTH_CREDENCIAIS_INVALIDAS` | 401 | `POST /auth/login` | — | não |
| `CLIENTE_NAO_ENCONTRADO` | 404 | rotas de cliente e de veículo do cliente | — | não |
| `VEICULO_NAO_ENCONTRADO` | 404 | rotas de veículo | — | não |
| `CLIENTE_CPF_DUPLICADO` | 409 | `POST` e `PUT` de cliente | — | não |
| `CLIENTE_EMAIL_DUPLICADO` | 409 | `POST` e `PUT` de cliente | — | não |
| `VEICULO_PLACA_DUPLICADA` | 409 | `POST` e `PUT` de veículo | — | não |
| `SERVICO_NOME_DUPLICADO` (novo, F11) | 409 | `POST /servicos` | `nome`, chave `servico.form.nome.duplicado` | sim |
| `PECA_CODIGO_DUPLICADO` (novo, F14) | 409 | `POST /pecas` | `codigo`, chave `peca.form.codigo.duplicado` | sim |

Os campos de `erros[]` dos códigos de cliente e veículo não foram conferidos aqui. Veja `docs/api/clientes.md` e `docs/api/veiculos.md`.

## Chaves de validação de serviço (F11)

| Campo | Chave |
|---|---|
| `nome` | `servico.form.nome.obrigatorio`, `servico.form.nome.tamanho`, `servico.form.nome.duplicado` |
| `valorPadraoMaoObra` | `servico.form.valorPadraoMaoObra.invalido` |
| `tempoEstimadoHoras` | `servico.form.tempoEstimadoHoras.invalido` |

## Códigos reservados e fora do enum

O ADR-041 reserva códigos como `SERVICO_NAO_ENCONTRADO` para features futuras (F12 em diante). Eles ainda não existem no enum e a API não os emite.
