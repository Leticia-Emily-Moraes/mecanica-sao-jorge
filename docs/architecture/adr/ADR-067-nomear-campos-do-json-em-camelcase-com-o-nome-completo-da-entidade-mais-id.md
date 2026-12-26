---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, ORLA]
---

# Nomear campos do JSON em camelCase, com o nome completo da entidade mais `Id`

Histórico de status:

* 2026-12-24: proposto (F32, CARTOGRAFO).

Vínculos: F32; vale para toda rota nova, a começar por F23, F31 e F43. Complementa o [ADR-007](ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes.md), que fixa nomes de tabela, coluna e classe e não fala do JSON.

## Contexto e problema

Os cards do financeiro chamam a mesma referência de `osId`, `ordemServicoId`, `os_id`, `pagamento_id` e `pagamentoId`. Se cada feature copiar o nome do seu card, o app terá de tratar a mesma OS com nomes diferentes por rota. Qual é o nome único no JSON?

Conferido em `apps/api/src/main/java` em 2026-12-24:

* Todos os campos de saída já estão em camelCase. Não há `@JsonProperty`, `@JsonNaming` nem estratégia de nomes no `application.yml`.
* As referências publicadas são `clienteId`, `veiculoId`, `servicoId`, `pecaId` e `ordemServicoId` (esta em `GET /api/v1/parcelas`, F07a). O ramo da F22 acrescenta `lancamentoId`.
* `osId` e `os_id` não aparecem em nenhum DTO. `ordemId` aparece em variável, log e rota de tela do app, nunca no JSON.
* Três DTOs aceitam snake_case **na entrada**, por `@JsonAlias`: `ItemPecaRequest`, `ItemServicoRequest` e `OrdemServicoCreateRequest`. O ramo da F22 tem mais um, `forma_pagamento`.

## Fatores de decisão

* F1. 1 nome por conceito no JSON, em todas as rotas.
* F2. 0 contratos já publicados quebrados.
* F3. O nome é deduzido sem consultar o schema.
* F4. O desvio é pego por teste, não só por revisão.
* F5. 0 dependências e 0 configuração global nova.

## Opções consideradas

* A. camelCase com o nome completo da entidade mais `Id`: `ordemServicoId`.
* B. camelCase derivado da coluna: `ordemId`.
* C. snake_case em toda a API, por estratégia global do Jackson: `ordem_servico_id`.
* D. Manter como está: cada card define o seu nome.

## Resultado da decisão

Opção escolhida: "A", porque atende F1 a F5 e já é o que o código publica.

* B falha F2: troca o `ordemServicoId` da F07a. Também falha F3, porque o nome depende da coluna.
* C falha F2 e F5: renomeia todas as rotas e o app de uma vez.
* D falha F1 e F4.

### Regras normativas

1. **Formato.** camelCase, em português, sem acento, na entrada e na saída. Vale também para parâmetro de consulta e para `erros[].campo`.
2. **Referência a outro recurso.** Nome completo da entidade no singular, mais `Id`. Sem abreviação.
3. **Id do próprio recurso.** Sempre `id`.
4. **Objeto aninhado.** Quando a resposta traz mais que o id, usa o nome da entidade sem sufixo, com `id` dentro: `cliente {id, nome}`, `parcela {id, saldo}`. Não se devolve `clienteId` e `cliente` juntos.
5. **Coluna não é contrato.** O banco segue em snake_case (`ordem_id`, `pagamento_id`). Quando os nomes diferem, a tradução fica explícita no mapper, nunca em `@JsonProperty`.
6. **Vínculo vazio aparece como `null`.** O campo não some da resposta.
7. **Sem apelido novo.** Nenhum `@JsonAlias` em snake_case a partir daqui. Os já existentes ficam, porque removê-los pode quebrar quem os usa, e não aparecem no OpenAPI.
8. **Card com outro nome.** Vale este ADR. A feature registra a troca numa tabela "card e contrato".

Glossário fechado de referências. Nome novo entra aqui e no teste da Confirmação:

| Conceito | No JSON | Coluna | Não usar no JSON |
|---|---|---|---|
| Ordem de serviço | `ordemServicoId` | `ordem_id` | `osId`, `os_id`, `ordemId`, `ordem_id` |
| Pagamento | `pagamentoId` | `pagamento_id` | `pagamento_id` |
| Lançamento financeiro | `lancamentoId` | `financeiro.id` | `financeiroId`, `lancamento_id` |
| Parcela | `parcelaId` | `parcela_id` | `parcela_id` |
| Cliente | `clienteId` | `cliente_id` | `cliente_id` |
| Veículo | `veiculoId` | `veiculo_id` | `veiculo_id` |
| Serviço do catálogo | `servicoId` | `servico_id` | `servico_id` |
| Peça | `pecaId` | `peca_id` | `peca_id` |
| Usuário | `usuarioId` | `usuario_id` | `usuario_id` |

Corpo do lançamento, igual na F32, na F31 e na F23:

| JSON | Coluna |
|---|---|
| `id` | `id` |
| `tipo` | `tipo` |
| `valor` | `valor` |
| `descricao` | `descricao` |
| `data` | `data_movimento` |
| `ordemServicoId` | `ordem_id` |
| `pagamentoId` | `pagamento_id` |

`data` segue o `PagamentoResponse` da F22: há uma só data de negócio no recurso, então ela dispensa complemento.

Exceção registrada: `ParcelaListResponse.vencimento` e `ParcelaResponse.dataVencimento` são o mesmo conceito com dois nomes já publicados. Ficam como estão. Rota nova usa `dataVencimento`. Unificar exige mudar API e app juntos, em card próprio.

### Consequências

* Bom, porque F23, F31 e F43 nascem com os mesmos nomes da F32.
* Bom, porque nenhuma rota existente muda.
* Bom, porque o app usa um tipo só para o lançamento.
* Ruim, porque `ordemServicoId` e `ordem_id` não se parecem, e o mapper precisa dizer isso.
* Ruim, porque os cards continuam com nomes antigos, e quem testar pelo texto do card erra o campo.
* Ruim, porque a exceção do vencimento permanece.

### Risco residual

Campo desconhecido é ignorado na entrada. Quem mandar `osId` a uma rota que aceita `ordemServicoId` opcional recebe 201 sem o vínculo e sem aviso. Na F32 isso não ocorre, porque a rota não aceita vínculo nenhum. A primeira rota com referência **opcional** na entrada precisa decidir se recusa campo desconhecido.

### Confirmação

* Teste novo na F32, sobre o OpenAPI gerado em `/v3/api-docs`: toda propriedade de `components.schemas` casa com `^[a-z][a-zA-Z0-9]*$`, e toda propriedade terminada em `Id` está no glossário. `osId` acrescentado de propósito precisa derrubar o teste.
* IT da F32: o 201 traz as sete chaves do lançamento e nenhuma outra, com `ordemServicoId` e `pagamentoId` presentes e nulos.
* Revisão de PR: nenhum `@JsonAlias` ou `@JsonProperty` novo.

## Prós e contras das opções

### A. `ordemServicoId`

* Bom, porque já está publicado e é o nome da classe `OrdemServico`.
* Neutro, porque é mais longo.
* Ruim, porque difere da coluna `ordem_id`.

### B. `ordemId`

* Bom, porque é curto e já é usado em variável, log e rota de tela.
* Neutro, porque segue a coluna.
* Ruim, porque quebra a F07a. Custo do descarte: variáveis internas continuam com nome diferente do JSON.

### C. snake_case global

* Bom, porque banco, JSON e texto dos cards ficariam iguais.
* Neutro, porque o Jackson faz isso com uma propriedade.
* Ruim, porque muda todas as respostas e todos os tipos do app no mesmo dia. Custo do descarte: a tradução no mapper.

### D. Manter como está

* Bom, porque não custa nada agora.
* Neutro, porque o código atual é coerente por hábito.
* Ruim, porque F23, F31 e F43 já chegam com nomes diferentes nos cards.

## Mais informações

* Pendência: BUSSOLA ajustar os cards da F23, F31, F32 e F43 para os nomes do glossário.
* O parâmetro de rota do app (`ordens-servico/[ordemId]`) é navegação interna e não muda.
* Revisitar se a API ganhar consumidor externo ou versão `/api/v2`.
