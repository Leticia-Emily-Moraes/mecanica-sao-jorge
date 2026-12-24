---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, ORLA, PERGAMINHO]
---

# Fixar o contrato de detalhe, itens e desconto da OS com valor congelado do catálogo e detalhe completo como resposta das escritas

Histórico de status:

* 2026-12-24: proposto (F19, CARTOGRAFO). VIGIA e ORLA ainda não revisaram.

Vínculos: F19 (F06c, US-OS-13 a US-OS-20). Bloqueia F20, F21 e F42. Par do [ADR-060](ADR-060-serializar-as-escritas-da-os-com-lock-na-os-antes-da-peca-e-recalcular-o-total-na-mesma-transacao.md), que decide transação, locks e recálculo. Usa sem mudar: [ADR-005](ADR-005-subtotais-da-os-como-coluna-gerada-no-banco.md) (subtotal gerado; o card cita ADR-003 por engano), [ADR-011](ADR-011-handler-global-de-erro-e-mapeamento-de-status.md), [ADR-019](ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md), [ADR-037](ADR-037-listar-ordens-de-servico-com-filtro-de-status-e-busca-por-nome-do-cliente-ou-placa-com-join-fetch.md), [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md), [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md) e [ADR-055](ADR-055-fechar-o-contrato-de-erro-das-escritas-do-catalogo-com-campo-e-chave-em-todo-400.md).

## Contexto e problema

A F18 abre a OS com valores zerados e devolve um `Location` que ainda não responde. A F19 cria a consulta, a inclusão e a remoção de itens e o desconto. O valor de cada item fica congelado no preço do catálogo, e a F42 precisa atualizar itens e total na tela depois de cada escrita. Que rotas, corpos e erros a API expõe, de onde vem o preço e o que cada escrita devolve?

Dois pontos do código atual interferem no contrato:

* `ESTOQUE_INSUFICIENTE` sai como 400 em `POST /pecas/{id}/movimentacoes` (ADR-055, regra 7), e o critério 8 da F19 pede 422.
* `StatusOS` só tem `ABERTA` e `EM_ANALISE`, e os critérios 20 e 21 usam os sete status.

## Fatores de decisão

* F1. O preço do item nunca vem do cliente: 0 campos de valor nos corpos de inclusão.
* F2. Depois de uma inclusão ou de um desconto, a tela mostra itens e total sem segunda chamada: 1 requisição.
* F3. Minimização: do cliente só `id` e `nome`; do veículo `id`, `placa`, `marca` e `modelo`; 0 ocorrências de CPF, endereço, telefone, e-mail e custo da peça.
* F4. Todo erro tem `codigo` estável e mensagem em pt-BR, e nenhum `codigo` publicado muda de significado (ADR-041, regra 8).
* F5. O contrato já publicado da F06a, da F16 e da F18 não muda: 0 asserções existentes alteradas nos testes dessas features.
* F6. Custo: 0 dependências novas e 0 migrations.

## Opções consideradas

* A. Rotas separadas por tipo de item, com o detalhe completo da OS como resposta das escritas com corpo.
* B. Rotas separadas por tipo de item, com só o item criado como resposta.
* C. Rota única `/itens` com campo `tipo` (`SERVICO` ou `PECA`).
* D. `PUT /ordens-servico/{id}` com a OS inteira (itens e desconto) no corpo.

## Resultado da decisão

Opção escolhida: "A", porque é a única que atende F1 a F6 e segue as rotas do card.

* B falha F2: a tela teria de chamar o `GET` depois de cada inclusão para saber o total.
* C diverge das rotas do card e mistura duas tabelas e duas regras (só a peça mexe no estoque). O corpo teria campos condicionais, e o id do item seria ambíguo, porque cada junção tem o seu `AUTO_INCREMENT`.
* D falha F1: abre espaço para o cliente mandar valor. Também exige calcular a diferença entre itens para movimentar estoque e faz a segunda edição simultânea sobrescrever a primeira.

### Rotas

Todas exigem JWT e ficam sob `/api/v1/ordens-servico`.

| Método e rota | Corpo | Sucesso |
|---|---|---|
| `GET /{id}` | nenhum | 200, `OrdemServicoDetalheResponse` |
| `POST /{id}/itens-servico` | `{servicoId, quantidade}` | 201, `OrdemServicoDetalheResponse` |
| `POST /{id}/itens-pecas` | `{pecaId, quantidade}` | 201, `OrdemServicoDetalheResponse` |
| `DELETE /{id}/itens-servico/{itemId}` | nenhum | 204 |
| `DELETE /{id}/itens-pecas/{itemId}` | nenhum | 204 |
| `PATCH /{id}/desconto` | `{desconto}` | 200, `OrdemServicoDetalheResponse` |

### Regras normativas

1. **Valor congelado.** `valor_cobrado` recebe `servicos.valor_padrao_mao_obra` e `valor_unitario_cobrado` recebe `pecas.preco_venda`, lidos no momento da inclusão. Campo de valor enviado no corpo é ignorado, como todo campo desconhecido (ADR-055, regra 5). Nas entidades de junção, valor e quantidade ficam `updatable = false`: o Hibernate nunca emite `UPDATE` desses campos.
2. **Cada inclusão cria uma linha.** Incluir a mesma peça duas vezes gera dois itens. Não há soma de quantidade nem edição de item.
3. **Resposta das escritas.** `POST` e `PATCH` devolvem o detalhe completo já recalculado. O `POST` devolve `Location: /api/v1/ordens-servico/{id}`, porque não existe `GET` de item. O item novo é o de maior `id` na lista do seu tipo.
4. **Corpo de entrada.** `servicoId` e `pecaId` com `IdEstritoOuNuloDeserializer`, `@NotNull` e `@Positive`. `quantidade` com `InteiroEstritoOuNuloDeserializer`, `@NotNull` e `@Positive`. `desconto` com `DecimalEstritoOuNuloDeserializer`, `@NotNull`, `@PositiveOrZero` e `@Digits(integer = 8, fraction = 2)`. Os DTOs aceitam `servico_id` e `peca_id` por `@JsonAlias`, como a F18.
5. **Mensagem do 400 em pt-BR.** O handler copia a mensagem do Bean Validation para `mensagem` (`juntarMensagens`). Usar chave i18n ali, como o ADR-055 faz no Catálogo, deixaria a chave em `mensagem` e descumpriria o critério 22. A F19 segue o padrão da F18: texto em pt-BR na anotação, `erros[].campo` preenchido e `erros[].chave` nula. O app decide por `codigo` e `campo`.
6. **DTO próprio de veículo no detalhe.** `VeiculoResumo` não tem `marca` e é usado pela lista (F06a) e pela resposta da F18. O detalhe usa um record novo, `VeiculoOsDetalhe {id, placa, marca, modelo}`, para não mudar aqueles contratos (F5).
7. **`toString()` sem dado pessoal** nos records novos, como em `OrdemServicoResponse`: só o id.
8. **`StatusOS` completo.** O enum ganha `AGUARDANDO_PECA`, `EM_ANDAMENTO`, `FINALIZADA`, `ENTREGUE` e `CANCELADA`. Todos cabem em `VARCHAR(20)`, sem migration. A regra "aceita alteração" fica num método do próprio enum (`permiteAlteracao()`), verdadeiro em `ABERTA`, `EM_ANALISE`, `AGUARDANDO_PECA` e `EM_ANDAMENTO`. As transições continuam na F20. Efeito colateral aceito: `GET /ordens-servico?status=FINALIZADA` deixa de responder 400 e passa a responder 200.
9. **`ESTOQUE_INSUFICIENTE` com 422 na OS.** O código é o mesmo da F16, porque o significado é o mesmo: o saldo não comporta a saída. O status muda por rota. Na F16 a quantidade é o próprio objeto do pedido (400, com campo). Na OS o corpo é válido e a recusa é regra de negócio (422, `erros` vazio). A F19 cria uma subclasse de `AppError` com esse código e não altera `EstoqueInsuficienteException`.

### Resposta `OrdemServicoDetalheResponse`

| Campo | Tipo | Regra |
|---|---|---|
| `id`, `status` | `Long`, `StatusOS` | |
| `dataAbertura`, `previsaoEntrega` | `Instant` UTC, `LocalDate` | como na F18; `previsaoEntrega` pode ser `null` |
| `descricaoProblema` | `String` | `null` nas OS anteriores à V15 |
| `cliente` | `{id, nome}` | `ClienteResumo`, sem mudança |
| `veiculo` | `{id, placa, marca, modelo}` | regra 6 |
| `itensServico[]` | `{id, servicoId, nome, valorCobrado, quantidade, subtotal}` | ordem por `id`; lista vazia, nunca `null` |
| `itensPecas[]` | `{id, pecaId, nome, codigo, valorUnitarioCobrado, quantidade, subtotal}` | ordem por `id`; sem `custo` e sem saldo |
| `subtotalServicos`, `subtotalPecas`, `desconto`, `valorTotal` | decimal com 2 casas | valores gravados pela última escrita (ADR-060) |

`nome` e `codigo` do item vêm do catálogo atual e não são congelados: renomear um serviço muda o nome mostrado em OS antiga. Só o valor é congelado, como pede o card.

Exemplo (dados fictícios):

```json
{
  "id": 101, "status": "EM_ANALISE",
  "dataAbertura": "2026-12-24T12:30:00Z", "previsaoEntrega": "2026-12-30",
  "descricaoProblema": "Barulho na suspensao dianteira",
  "cliente": { "id": 7, "nome": "Ana Exemplo" },
  "veiculo": { "id": 12, "placa": "ABC1D23", "marca": "Volkswagen", "modelo": "Gol 1.0" },
  "itensServico": [
    { "id": 31, "servicoId": 4, "nome": "Alinhamento", "valorCobrado": 100.00, "quantidade": 2, "subtotal": 200.00 }
  ],
  "itensPecas": [
    { "id": 18, "pecaId": 9, "nome": "Pastilha de freio", "codigo": "PF-210", "valorUnitarioCobrado": 150.00, "quantidade": 2, "subtotal": 300.00 }
  ],
  "subtotalServicos": 200.00, "subtotalPecas": 300.00, "desconto": 50.00, "valorTotal": 450.00
}
```

### Erros

Todos no corpo do handler global. "Novo" marca código a acrescentar em `CodigoErro`, no `CodigoErroTest` e em `docs/api/erros.md`.

| Status | `codigo` | Mensagem | Quando |
|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | texto da anotação | campo inválido; `erros[]` traz `servicoId`, `pecaId`, `quantidade` ou `desconto` |
| 400 | `CORPO_INVALIDO`, `PARAMETRO_INVALIDO` | a do handler | JSON malformado; id de rota não numérico, zero ou negativo |
| 401 | `NAO_AUTENTICADO` | a do entry point | antes do controller; nada da OS é lido nem gravado |
| 404 | `ORDEM_SERVICO_NAO_ENCONTRADA` (novo) | Ordem de serviço não encontrada | OS inexistente, em qualquer rota |
| 404 | `SERVICO_NAO_ENCONTRADO`, `PECA_NAO_ENCONTRADA` | as que já existem | id de catálogo inexistente |
| 404 | `OS_ITEM_NAO_ENCONTRADO` (novo) | Item não encontrado nesta OS | item inexistente ou de outra OS, sem distinguir os dois |
| 409 | `OS_STATUS_NAO_EDITAVEL` (novo) | OS não pode ser alterada no status atual | `FINALIZADA`, `ENTREGUE` ou `CANCELADA` |
| 409 | `GRAVACAO_SIMULTANEA` | a do handler | espera de lock acima de 3 s ou deadlock (ADR-027) |
| 415 | `TIPO_CONTEUDO_NAO_SUPORTADO` | a do handler | `Content-Type` diferente de JSON |
| 422 | `SERVICO_INATIVO` (novo) | Serviço inativo | inclusão de serviço com `ativo = false` |
| 422 | `PECA_INATIVA` (novo) | Peça inativa | inclusão de peça com `ativo = false` |
| 422 | `ESTOQUE_INSUFICIENTE` | Estoque insuficiente | quantidade maior que o saldo lido sob lock |
| 422 | `OS_DESCONTO_MAIOR_QUE_ITENS` (novo) | Desconto maior que o total dos itens | inclusive desconto maior que zero em OS sem itens |
| 422 | `OS_DESCONTO_IMPEDE_REMOCAO` (novo) | Reduza o desconto antes de remover o item | a soma restante ficaria menor que o desconto |
| 422 | `OS_VALOR_ACIMA_DO_LIMITE` (novo) | Valor da OS acima do limite permitido | a soma dos itens passaria de 99.999.999,99 |

**Ordem das checagens**, para a resposta ser determinística: formato (400), OS existe (404), status permite (409), item ou catálogo existe (404), ativo (422), limite de valor (422), saldo ou desconto (422).

`OS_VALOR_ACIMA_DO_LIMITE` não está no card. Sem ele, `valor × quantidade` acima de `DECIMAL(10,2)` faz o MySQL recusar o `INSERT` com erro 1264 (prova P5 do ADR-060), e a resposta seria 500.

### Dado pessoal

| Etapa | Dado | Controle |
|---|---|---|
| Entra | nenhum: os corpos levam só ids, quantidade e desconto | campo desconhecido é ignorado |
| Circula | nome, placa e descrição, lidos do banco no service e no mapper | `toString()` só com id; log só com ids |
| Sai | nome, placa, marca, modelo e descrição, por `GET`, `POST` e `PATCH`, só para o app | JWT; `Cache-Control: no-store` (padrão do Spring Security) |

Base legal: LGPD art. 7º, V (execução de contrato). Retenção: 5 anos após `ENTREGUE` ou `CANCELADA`, **provisória** (dúvida D2 do card, depende da oficina e do contador). A descrição é texto livre e pode trazer dado pessoal que a API não detecta.

### Consequências

* Bom, porque a tela recebe itens e total numa resposta só.
* Bom, porque o preço não tem caminho de entrada: adulterar o corpo não muda o valor cobrado.
* Bom, porque os contratos da F06a, da F16 e da F18 ficam intactos, salvo o filtro de status, que passa a aceitar mais valores.
* Ruim, porque cada escrita relê a OS e os itens e devolve nome e placa mesmo quando a tela já os tem.
* Ruim, porque `ESTOQUE_INSUFICIENTE` passa a ter dois status conforme a rota. Cliente que decidir só pelo status erra; `docs/api/erros.md` precisa das duas linhas.
* Ruim, porque são oito códigos de erro novos para manter.
* Ruim, porque a OS manda texto e o Catálogo manda chave no 400: o app convive com os dois formatos.

### Confirmação

* IT do detalhe: 200 com os campos da tabela; o corpo não contém `cpf`, `endereco`, `telefone`, `email` nem `custo`.
* IT de inclusão com `valorCobrado` no corpo: o valor gravado é o do catálogo.
* IT de mudança de preço no catálogo depois da inclusão: item e total iguais.
* Um caso de teste por linha da tabela de erros, afirmando status, `codigo` e mensagem.
* `CodigoErroTest` com os oito códigos novos na lista congelada.
* Testes existentes da F06a, da F16 e da F18 verdes sem alteração de asserção.

## Prós e contras das opções

### A. Rotas por tipo, resposta com o detalhe

* Bom, porque atende F1 a F6 e cada rota tem um corpo sem campo condicional.
* Neutro, porque o `Location` do 201 aponta para a OS, não para o item.
* Ruim, porque a resposta é maior que o necessário e repete dado pessoal.

### B. Rotas por tipo, resposta só com o item

* Bom, porque a resposta é mínima e não repete nome nem placa.
* Neutro, porque segue o `POST` clássico, que devolve só o que criou.
* Ruim, porque custa um `GET` a mais por escrita e deixa a tela com total antigo se ele falhar.

### C. Rota única `/itens` com `tipo`

* Bom, porque são duas rotas a menos.
* Neutro, porque a lista de itens poderia ser única na resposta.
* Ruim, porque exige validação condicional e id composto (`tipo` mais `id`) para remover.

### D. `PUT` da OS inteira

* Bom, porque a tela salvaria tudo de uma vez.
* Neutro, porque o `PUT` é idempotente, mas só se o corpo trouxer os ids dos itens.
* Ruim, porque o servidor teria de calcular a diferença para gerar movimentações, e a segunda gravação simultânea apagaria itens da primeira.

## Mais informações

* **Risco residual 1:** `POST` não é idempotente. Toque duplo cria dois itens e baixa o estoque duas vezes. A F42 bloqueia o botão durante o envio; a remoção estorna. Chave de idempotência foi descartada agora: custa tabela e migration novas.
* **Risco residual 2:** qualquer usuário autenticado altera itens e desconto de qualquer OS, porque não há distinção de perfil nesta fase (CLAUDE.md).
* Pendências: aceite da pessoa; confirmação da D2; revisão do VIGIA.
* Revisitar quando entrar preço negociado, desconto percentual ou edição de quantidade.
