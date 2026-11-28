---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, PERGAMINHO, ORLA]
---

# Identificar o campo no 400 de tipo errado da criação de peça com desserializador estrito que devolve nulo ao Bean Validation

Histórico de status:

* 2026-11-27: proposto (F14, CARTOGRAFO), depois da revisão humana de 27/11, 22:27 (critérios 10 e 13, achados QA-1 e QA-4), ramo `docs/f14-cartografo-adr049-050`.

Vínculos: F14 (`POST /api/v1/pecas`, US-CAT-20b, 20c e 21; tarefas 4 e 7), F36 (associa o erro ao campo por `aria-describedby`), F15 e F16 (mesmo padrão nos DTOs de peça e movimentação). **Substitui, para os DTOs de escrita da F14 em diante, a regra 2 do ADR-051** (proposto, ramo `docs/f11-cartografo-adr048-aceite-e-integracao`, 97b581b: "tipo errado = `CORPO_INVALIDO` com `erros: []`"). É o caso previsto no "custo do descarte" da opção O3 desse ADR: a pessoa pediu o campo no 400 de tipo errado. As regras 1, 3, 4, 5 e 6 do ADR-051 continuam valendo. Não muda o [ADR-028](ADR-028-rejeitar-ano-nao-inteiro-com-desserializador-no-campo-e-chave-por-lista-fixa.md) (`ano` do veículo) nem o ADR-023 (`erros[] = {campo, chave}`).

## Contexto e problema

A revisão humana da F14 devolveu o critério 10: `"estoqueMinimo": 1.5` e `"quantidadeInicial": 1.5` respondem 400 `CORPO_INVALIDO` com `erros` vazio (QA-1). O critério 13 foi reescrito: todo 400 e 409 traz `erros[].campo`, inclusive com tipo errado (`"custo": "abc"`) e número fracionado. A revisão também registra que, hoje, o erro de tipo esconde os outros: com `nome` vazio e `custo` igual a `"abc"`, a resposta não fala do `nome`.

Causa, lida no ramo `feat/f14-pecas-criar` (26eebe9):

* `PecaRequest` usa o `AnoInteiroDeserializer` do ADR-028 em `quantidadeInicial` e `estoqueMinimo`. Ele lança `MismatchedInputException`.
* `GlobalExceptionHandler.handleUnreadableBody` só preenche `erros` quando `CampoDeTipoVeiculo` reconhece o campo, e o mapa dessa classe contém só `VeiculoRequest.ano`. Com qualquer outro campo, a resposta sai como `CORPO_INVALIDO` com `erros` vazio.
* O Jackson interrompe a leitura na primeira falha de tipo, então o Bean Validation nem roda: os erros dos outros campos somem.

Como devolver o campo do erro de tipo sem perder os erros dos outros campos?

## Fatores de decisão

* Q1. Campo identificado: tipo errado ou fracionado em qualquer campo de `PecaRequest` sai em `erros[]` com `campo` e com chave `peca.form.<campo>.<motivo>`. Medida: 6 de 6 campos no IT.
* Q2. Nenhum erro escondido: um campo com tipo errado e outro vazio geram dois itens. Medida: IT com `nome` vazio e `custo` igual a `"abc"`.
* Q3. Nada gravado e nenhum eco do valor: corpo e log sem o valor enviado. Medida: `COUNT(*)` e asserção no corpo.
* Q4. Reuso: F15 e F16 aplicam o mesmo padrão sem classe nova. Medida: número de classes novas por DTO igual a 0.
* Q5. Simplicidade: nenhuma dependência nova e nenhuma mudança global no `JsonMapper`.

## Opções consideradas

* O1. Manter como está (`CORPO_INVALIDO` com `erros` vazio, regra 2 do ADR-051).
* O2. Ampliar o mapa fixo do ADR-028 (`CampoDeTipoVeiculo`) com os campos de `PecaRequest`.
* O3. Handler genérico: ler o nome da propriedade no caminho da `DatabindException` e buscar a chave na anotação `@NotNull` do componente, por reflexão.
* O4. Desserializador estrito por tipo de valor, que devolve `null` quando o token não é do tipo esperado, usado só em campos com `@NotNull` ou `@NotBlank`. O Bean Validation reporta o campo com a chave que ele já tem, junto com os demais erros.
* O5. Receber os campos como `String` ou `JsonNode` e converter no service.

## Resultado da decisão

Opção escolhida: "O4", porque é a única que atende Q1 a Q5.

* O1 falha em Q1 e Q2: é o defeito QA-1.
* O2 atende Q1, falha em Q2 (o Jackson para no primeiro erro) e em Q4 (o mapa cresce a cada DTO, numa classe com nome de veículo).
* O3 atende Q1 e Q4, mas falha em Q2 pelo mesmo motivo de O2, e põe reflexão sobre o DTO dentro do handler.
* O5 falha em Q5 e na regra 1 do ADR-051: o springdoc publicaria `string`, e a conversão iria para o service.

### Regras normativas

1. **Três desserializadores** no pacote `dto`, sem estado e sem ler nem registrar o valor recebido:

| Classe | Aceita | Devolve `null` para |
|---|---|---|
| `TextoEstritoOuNuloDeserializer` | `VALUE_STRING` | número, booleano, objeto, array |
| `DecimalEstritoOuNuloDeserializer` | `VALUE_NUMBER_INT` e `VALUE_NUMBER_FLOAT`, lidos com `getDecimalValue()` | texto (inclusive `"18.50"`), booleano, objeto, array |
| `InteiroEstritoOuNuloDeserializer` | `VALUE_NUMBER_INT` que cabe em `int` | decimal (`1.5` e `1.0`), inteiro maior que `int`, texto (inclusive `"5"`), booleano, objeto, array |

   Em objeto ou array, o desserializador chama `parser.skipChildren()` antes de devolver `null`, para a leitura do restante do corpo continuar. JSON `null` explícito não passa pelo desserializador (o Jackson usa `getNullValue`) e chega como `null`, como hoje.
2. **Só em campo obrigatório**: o desserializador só pode anotar um componente que também tenha `@NotNull` ou `@NotBlank`. Sem isso, um valor de tipo errado viraria "ausente" e seria aceito. Um teste de reflexão garante a regra (Confirmação).
3. **`PecaRequest`**: `nome` e `codigo` usam `TextoEstritoOuNuloDeserializer`; `custo` e `precoVenda` usam `DecimalEstritoOuNuloDeserializer`; `quantidadeInicial` e `estoqueMinimo` usam `InteiroEstritoOuNuloDeserializer`, no lugar do `AnoInteiroDeserializer`, que volta a ser só do `ano` do veículo (ADR-028). As chaves e as anotações de Bean Validation não mudam.
4. **Resultado no contrato**: tipo errado ou fracionado responde 400 `VALIDACAO_CAMPO`, com um item por campo (regra 3 do ADR-051) e a chave que o campo já usa:

| Entrada | `erros[]` |
|---|---|
| `"custo": "abc"` | `{campo: "custo", chave: "peca.form.custo.invalido"}` |
| `"precoVenda": true` | `{campo: "precoVenda", chave: "peca.form.precoVenda.invalido"}` |
| `"quantidadeInicial": 1.5` | `{campo: "quantidadeInicial", chave: "peca.form.quantidadeInicial.invalida"}` |
| `"estoqueMinimo": 1.5` | `{campo: "estoqueMinimo", chave: "peca.form.estoqueMinimo.invalido"}` |
| `"nome": 123` | `{campo: "nome", chave: "peca.form.nome.obrigatorio"}` |
| `"nome": ""` e `"custo": "abc"` | dois itens, `custo` e `nome`, nessa ordem |

5. **Continua `CORPO_INVALIDO` com `erros: []`**: JSON malformado, corpo ausente ou vazio, e corpo que não é objeto (array, texto, número). Nesses casos não existe campo para nomear. A BUSSOLA registra essa exceção no texto do critério 13.
6. **Campo desconhecido no JSON** continua ignorado, sem erro (regra 7 do ADR-050).
7. **Alcance**: obrigatório para `PecaRequest` (F14) e para os DTOs de escrita da F15 e da F16. O `ServicoRequest` da F11 (em revisão) e a F12 adotam este padrão quando a pessoa pedir, num PR próprio. Até lá, a regra 2 do ADR-051 continua valendo para eles. A coerção estrita global da regra 1 do ADR-051, se for implementada, não conflita com esta: o desserializador do campo tem precedência, e a regra global continua protegendo os campos sem desserializador próprio.

### Fluxo

```mermaid
flowchart TD
  R[POST /api/v1/pecas] --> J{corpo e objeto JSON valido?}
  J -->|nao| U[400 CORPO_INVALIDO<br/>erros vazio]
  J -->|sim| D[desserializador do campo<br/>tipo errado vira null]
  D --> BV{Bean Validation<br/>NotNull, NotBlank, Positive, Digits...}
  BV -->|violacoes| V[400 VALIDACAO_CAMPO<br/>um item por campo, todos juntos]
  BV -->|ok| S[PecaService.criar]
```

### Ameaças (STRIDE) desta parte

| Ameaça | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering | valor de tipo errado aceito como ausente num campo opcional | regra 2 e teste de reflexão | `DesserializadorEstritoOuNuloTest` |
| Tampering | texto numérico (`"5"`) aceito por coerção | os desserializadores só aceitam o token do tipo esperado | IT com `"5"` e `"18.50"` |
| Information disclosure | valor enviado no corpo do 400 ou no log | o desserializador não lê o texto do valor; a chave é fixa | asserção de corpo sem o valor |
| Denial of service | número com milhares de dígitos | limite de tamanho de número do `StreamReadConstraints` do Jackson; `@Digits` e `@DecimalMax` | IT com número de 1001 dígitos: 400 (comportamento esperado, não verificado) |

Dado pessoal: nenhum. Peça não tem dado pessoal, e o 400 não ecoa valor.

### Consequências

* Bom, porque a F36 recebe todos os erros do formulário numa resposta só, cada um com o seu campo.
* Bom, porque nenhuma chave nova é criada: o erro de tipo usa a chave de "inválido" ou de "obrigatório" do próprio campo.
* Bom, porque os três desserializadores servem para F15 e F16 sem código novo (só a anotação).
* Ruim, porque `"nome": 123` sai com a chave `obrigatorio`, que descreve mal o erro. A tela da F36 mostra a mensagem de campo obrigatório: aceitável, já que o app tipado nunca envia número em campo de texto.
* Ruim, porque os DTOs do projeto ficam com dois padrões de erro de tipo (este para peça e `CORPO_INVALIDO` para serviço) até a F11 ou a F12 adotar este.
* Ruim, porque cada campo precisa da anotação `@JsonDeserialize`. Esquecê-la num campo novo faz o erro de tipo voltar a `CORPO_INVALIDO`. O teste de contrato da Confirmação cobre os campos de `PecaRequest`.

### Risco residual

* O comportamento exato do Jackson 3 (`tools.jackson`) com `skipChildren` e `getDecimalValue` dentro do desserializador não foi executado nesta etapa. O IT da Confirmação cobre cada linha da tabela da regra 4.
* Se a regra 1 do ADR-051 for implementada com outra forma de configuração, o ESPRESSO precisa confirmar que o desserializador do campo continua tendo precedência (IT de `"18.50"` em `custo`).

### Confirmação

* `DesserializadorEstritoOuNuloTest` (unidade, `JsonMapper` padrão do Spring Boot): cada entrada da tabela da regra 1 dá o valor ou `null`; objeto e array no meio do corpo não quebram a leitura do campo seguinte.
* Teste de reflexão: todo componente de record no pacote `dto` anotado com um dos três desserializadores tem `@NotNull` ou `@NotBlank`.
* `PecaCriarIT` (QA-4), um teste por linha da tabela da regra 4, todos com 400 `VALIDACAO_CAMPO`, o `campo` e a `chave` esperados, o corpo sem o valor enviado e `COUNT(*)` de `pecas` e de `movimentacoes_estoque` inalterado. Mais: `"quantidadeInicial": "5"` e `"custo": "18.50"` dão 400 no campo, e `"custo": 18` (inteiro JSON) dá 201.
* `PecaCriarIT`: JSON malformado e corpo `[]` continuam 400 `CORPO_INVALIDO` com `erros` vazio.
* `VeiculoIT` passa sem mudar asserção (ADR-028 inalterado).

## Prós e contras das opções

### O1. Manter como está

* Bom, porque não muda nada.
* Ruim, porque é o defeito QA-1 e contraria o critério 13 reescrito.
* Custo do descarte: nenhum; a revisão humana já recusou.

### O2. Ampliar o mapa do ADR-028

* Bom, porque reusa uma classe existente e testada.
* Ruim, porque mostra só o primeiro erro e faz o mapa crescer a cada DTO.
* Custo do descarte: abrimos mão da chave específica de tipo (`...tipo`), que o veículo tem e a peça não precisa.

### O3. Handler genérico por reflexão

* Bom, porque não exige anotação por campo.
* Ruim, porque continua mostrando só o primeiro erro e põe reflexão sobre o DTO no handler.
* Custo do descarte: a anotação por campo passa a ser obrigatória.

### O4. Desserializador estrito que devolve nulo (escolhida)

* Bom, porque todos os erros saem juntos, cada um no seu campo.
* Ruim, porque depende de o campo ser obrigatório (regra 2) e de anotação por campo.

### O5. Campos como `String`

* Bom, porque qualquer formato sai com o campo.
* Ruim, porque o springdoc perde o tipo e a conversão vai para o service.
* Custo do descarte: nenhum.

## Mais informações

* Pendências:
  * aceite da pessoa;
  * a BUSSOLA reescreve os critérios 8, 9, 10 e 13 no formato `erros[].campo` e `erros[].chave`, com a exceção da regra 5;
  * o CARTOGRAFO da F11 registra no histórico do ADR-051 que a regra 2 foi substituída por este ADR para F14 a F16.
* Revisitar se a F36 precisar de uma chave específica de tipo, ou quando a F11 ou a F12 adotarem este padrão.
