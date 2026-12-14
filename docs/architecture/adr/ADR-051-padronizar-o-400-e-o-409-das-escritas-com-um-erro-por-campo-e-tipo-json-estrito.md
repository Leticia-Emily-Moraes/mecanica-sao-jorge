---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [BUSSOLA (nomes de campo e dúvidas 1 a 3 da F11)]
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Padronizar o 400 e o 409 das escritas com um erro por campo, tipo JSON estrito e código estável

Histórico de status:

* 2026-11-27: proposto (F11, CARTOGRAFO, ramo `docs/f11-cartografo-adr048-aceite-e-integracao`), depois da revisão humana de 27/11 (22:23) da F11, achados A1 e A2, critérios 5 e 8.

Vínculos: F11 (`POST /api/v1/servicos`, US-CAT-07, 07A, 08 e 09), F12 (editar serviço), F14 (criar peça), F15, F16 e toda escrita futura; F36 consome. **Complementa** o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (aceito; `codigo` e catálogo fechado), o [ADR-023](ADR-023-reportar-erros-de-campo-com-campo-e-chave-i18n-so-na-validacao-de-veiculo.md) (`erros[] = {campo, chave}`) e o [ADR-028](ADR-028-rejeitar-ano-nao-inteiro-com-desserializador-no-campo-e-chave-por-lista-fixa.md) (`ano` do veículo), sem mudar nenhum deles. Usado pelo [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (409 de nome) e ao lado do [ADR-052](ADR-052-contar-o-tamanho-de-texto-da-api-em-unidades-utf-16.md) (tamanho de texto).

## Contexto e problema

A revisão humana da F11 achou dois defeitos no 400 do `POST /api/v1/servicos`. Os dois vêm do comportamento padrão da pilha, não do código da feature:

* **A1.** O Jackson converte escalar de um tipo para outro: `"valorPadraoMaoObra": "150.00"` (texto) virou `BigDecimal` e respondeu 201, e `"nome": 123` foi gravado como `"123"`. O critério 5 diz que texto no lugar de número é tipo errado e responde 400.
* **A2.** Um valor que viola duas anotações do mesmo campo gera duas entradas iguais em `erros[]`: `tempoEstimadoHoras = 1000.00` viola `@DecimalMax` e `@Digits(integer = 3)`; valor com 3 casas acima do teto viola `@Digits` e `@DecimalMax`. As duas entradas têm a mesma chave, e a tela (F36) associa uma mensagem a um campo.

As duas regras valem para toda escrita, e F12 e F14 repetiriam a discussão. Onde corrigir, com que alcance, e qual contrato de erro F12 e F14 herdam?

## Evidência

Lida em 2026-11-27 no ramo `feat/f11-servicos-criar-main` (e14aa9b), sem executar:

* `GlobalExceptionHandler.errosDeCampo` mapeia cada `FieldError` para um `ErroCampo` e ordena, sem agrupar por campo. `juntarMensagens` concatena todas as mensagens, inclusive repetidas.
* `handleUnreadableBody` já responde 400 `CORPO_INVALIDO` com mensagem fixa para JSON malformado e corpo ausente, e `VALIDACAO_CAMPO` só quando `CampoDeTipoVeiculo` identifica um campo do veículo (ADR-028).
* Não há customização do `JsonMapper` no projeto (`grep -i coercion` em `apps/api` vazio). O projeto usa Jackson 3 (`tools.jackson.*`, Spring Boot 4.1.2).
* `ServicoRequest` usa uma chave por campo numérico (`servico.form.<campo>.invalido`), compartilhada por todas as anotações do campo.

Pelo que conheço do Jackson 2.12 em diante, desligar `MapperFeature.ALLOW_COERCION_OF_SCALARS` barra texto → número e texto → booleano, mas **não** número → texto, porque `LogicalType.Textual` não conta como escalar nessa regra. Por isso a regra 1 configura também a coerção de `Textual`. Isso é suposição sobre o Jackson 3 até o IT da Confirmação rodar.

## Fatores de decisão

* E1. Tipo errado responde 400 `CORPO_INVALIDO`, sem gravar e sem eco do valor. Medida: texto em campo numérico, número em campo de texto e booleano em campo numérico respondem 400 em 3 de 3, com `COUNT(*)` inalterado.
* E2. Um erro por campo em `erros[]`. Medida: nenhum `campo` repetido em nenhuma resposta 400.
* E3. Reuso: F12 e F14 herdam sem código novo por DTO. Medida: arquivos novos por feature para isso = 0.
* E4. Não quebrar o que está publicado: login, clientes e veículos seguem passando nos ITs atuais, e o app (F35) segue funcionando.
* E5. Simplicidade: nenhuma dependência nova; mudança só em `config` e `exception`.

## Opções consideradas

* O1. Manter como está (coerção do Jackson e uma entrada por violação).
* O2. Coerção estrita global no `JsonMapper` e agrupamento por campo no handler global.
* O3. Desserializador próprio por campo, como o `AnoInteiroDeserializer` do ADR-028, mais anotação composta com `@ReportAsSingleViolation` por campo.
* O4. Receber todos os campos como `String` no DTO e converter no service.

## Resultado da decisão

Opção escolhida: "O2", porque é a única que atende E1 a E5 juntos, com mudança em dois pontos transversais. O1 falha em E1 e E2 (são os achados). O3 atende E1 e E2 campo a campo e falha em E3: um desserializador e uma anotação por campo numérico em cada DTO de F11, F12, F14, F15 e F16. O4 falha em E4 e E5: o springdoc publicaria `string` em vez de `number`, e a conversão iria para o service.

### Regras normativas

1. **Tipo JSON estrito, global.** `config.JacksonConfig` registra um `JsonMapperBuilderCustomizer` que:
   * desliga `MapperFeature.ALLOW_COERCION_OF_SCALARS`;
   * configura `CoercionAction.Fail` para `LogicalType.Textual` a partir de `CoercionInputShape.Integer`, `Float` e `Boolean` (número ou booleano em campo de texto);
   * configura `CoercionAction.Fail` para `LogicalType.Integer`, `Float` e `Boolean` a partir de `CoercionInputShape.String` (texto em campo numérico ou booleano).

   Inteiro JSON em campo `BigDecimal` (`"valorPadraoMaoObra": 150`) **continua aceito**: é número, não coerção. O nome exato das classes no Jackson 3 é do ESPRESSO; se a API divergir, vale o comportamento desta regra, provado pelo IT.
2. **Tipo errado = `CORPO_INVALIDO`.** A falha da regra 1 chega como `HttpMessageNotReadableException` e sai pelo `handleUnreadableBody` existente: 400, `codigo: CORPO_INVALIDO`, mensagem fixa, `erros: []`. A exceção do ADR-028 (`CampoDeTipoVeiculo`) não muda, e nenhuma feature nova acrescenta campo a essa lista: o campo só vem em `erros[]` quando a entrada chegou ao DTO.
3. **Um erro por campo.** `errosDeCampo` agrupa os `FieldError` por `campo` e mantém uma entrada por campo: a menor chave não nula em ordem natural ou, se nenhuma tiver formato de chave, `chave: null`. A lista sai ordenada por `campo`. `juntarMensagens` aplica `distinct()`. Vale para `MethodArgumentNotValidException` e para o caminho de corpo do `HandlerMethodValidationException`.
4. **Uma chave por campo no DTO.** Todas as anotações de um campo usam a mesma `message`, no formato `<recurso>.form.<campo>.<situacao>` (ADR-023). Exceção permitida: obrigatório e tamanho de texto têm chaves distintas (`...obrigatorio`, `...tamanho`), porque nunca disparam juntas: `@NotBlank` só falha com texto vazio, que nunca passa de `max`.
5. **Contrato de erro das escritas** (F11, F12, F14 a F16 e seguintes):

| Situação | Status | `codigo` | `erros[]` |
|---|---|---|---|
| Campo inválido pela Bean Validation | 400 | `VALIDACAO_CAMPO` | um por campo, `{campo, chave}`; `campo` é o nome JSON do DTO |
| JSON malformado, corpo ausente ou vazio, tipo errado | 400 | `CORPO_INVALIDO` | `[]` (salvo o ADR-028) |
| Valor único já existente | 409 | `<RECURSO>_<CAMPO>_DUPLICADO` (`SERVICO_NOME_DUPLICADO`, `PECA_CODIGO_DUPLICADO`) | `[{campo, chave: "<recurso>.form.<campo>.duplicado"}]` |
| Deadlock ou espera de lock | 409 | `GRAVACAO_SIMULTANEA` | `[]` (ADR-027) |
| Sem token, token inválido ou expirado | 401 | `NAO_AUTENTICADO` | `[]` |

   `mensagem` continua fora do contrato (regra 5 do ADR-041). Nenhum erro ecoa o valor recebido.
6. **springdoc.** `ErrorResponse.codigo` sai como enum com os valores de `CodigoErro` em `/v3/api-docs` (regra 9 do ADR-041). Todo endpoint de escrita declara `@ApiResponse` 400, 401 e 409 com o schema `ErrorResponse`.

### Fluxo

```mermaid
flowchart TD
  Req[POST ou PUT com corpo JSON] --> J{JsonMapper estrito<br/>regra 1}
  J -->|malformado, vazio<br/>ou tipo errado| U[400 CORPO_INVALIDO<br/>erros vazio]
  J -->|ok| BV{Bean Validation<br/>do DTO}
  BV -->|violações| G[agrupa por campo<br/>regra 3]
  G --> V[400 VALIDACAO_CAMPO<br/>um erro por campo]
  BV -->|ok| S[service]
  S -->|já existe ou 1062| C[409 RECURSO_CAMPO_DUPLICADO<br/>campo e chave]
  S -->|deadlock ou lock| L[409 GRAVACAO_SIMULTANEA]
  S -->|gravou| OK[201 ou 200]
```

### Consequências

* Bom, porque A1 e A2 somem para toda escrita de uma vez, e F12 e F14 herdam sem código.
* Bom, porque o tipo publicado no springdoc (`number`, `string`) passa a ser o tipo exigido.
* Bom, porque a tela recebe no máximo uma chave por campo, que é o que ela mostra.
* Ruim, porque o alcance é global: em clientes e login, número em campo de texto (`"telefone": 11999990000`) passa de aceito para 400 `CORPO_INVALIDO`. O app atual envia texto nesses campos (o corpo é tipado como `string` no TypeScript); conferido por leitura, não executado.
* Ruim, porque o 400 de tipo errado não diz qual campo errou. O app tipado não produz esse caso; para cliente manual bastam a mensagem fixa e o springdoc.
* Ruim, porque, se um campo tiver duas chaves diferentes ao mesmo tempo, uma some da resposta (regra 3). A regra 4 impede isso nos DTOs atuais.
* Neutro, porque `mensagem` deixa de repetir texto, sem mudar contrato.

### Risco residual

* A configuração exata da coerção no Jackson 3 não foi executada nesta etapa. O IT da Confirmação cobre os três formatos de tipo errado e o inteiro aceito em `BigDecimal`.
* Cliente externo que dependa da coerção quebra. Hoje só o app consome a API (uso interno).

### Dado pessoal e ameaças

Nenhum dado pessoal entra por esta decisão. A regra 2 mantém a mensagem fixa do 400 de corpo, porque a do Jackson cita trecho do corpo, que em clientes tem dado pessoal. STRIDE, só o que muda:

| Ameaça | Onde | Controle |
|---|---|---|
| Tampering: valor de tipo errado aceito por coerção | todo DTO de entrada | regra 1 (`Fail`) |
| Information disclosure: eco do corpo no 400 | `handleUnreadableBody` | mensagem fixa, `erros: []`, nenhum `getMessage()` |
| Information disclosure: valor no log | handler | 400 não é logado (como hoje) |

### Confirmação

* `ServicoCriarIT`, com MySQL real e `COUNT(*)` antes e depois:
  * `"valorPadraoMaoObra": "150.00"` → 400 `CORPO_INVALIDO`, `erros` vazio, nada gravado;
  * `"nome": 123` → 400 `CORPO_INVALIDO`, nada gravado;
  * `"tempoEstimadoHoras": true` → 400 `CORPO_INVALIDO`;
  * `"valorPadraoMaoObra": 150` (inteiro JSON) → 201;
  * `"tempoEstimadoHoras": 1000.00` → 400 `VALIDACAO_CAMPO` com exatamente um item em `erros`, no campo `tempoEstimadoHoras`;
  * `"valorPadraoMaoObra": 1.234` e `"valorPadraoMaoObra": 100000000.001` → um item só, no campo;
  * os três campos inválidos juntos → três itens, campos distintos, ordenados.
* Teste de unidade do handler: dois `FieldError` no mesmo campo com a mesma chave → um `ErroCampo`; um com chave e outro sem → fica o com chave.
* `ClienteCriarIT`, `VeiculoIT` e `AuthControllerTest` passam sem mudar asserção, salvo as que afirmavam coerção (nenhuma conhecida).
* Revisão: `git grep -n "ALLOW_COERCION_OF_SCALARS" -- apps/api/src/main/java` acha um ponto só, em `config`.
* `/v3/api-docs`: `ErrorResponse.codigo` com `enum` que contém `CORPO_INVALIDO`, `VALIDACAO_CAMPO` e `SERVICO_NOME_DUPLICADO`.

## Prós e contras das opções

### O1. Manter como está

* Bom, porque não exige mudança.
* Ruim, porque `"150.00"` e `123` passam (A1, critério 5).
* Ruim, porque `erros[]` repete o campo (A2, critério 8).
* Custo do descarte: nenhum código a manter; a revisão humana devolveu a entrega por isso.

### O2. Coerção estrita global e agrupamento no handler (escolhida)

* Bom, porque corrige A1 e A2 em dois pontos e vale para toda escrita futura.
* Bom, porque não muda DTO nem o formato do corpo de erro.
* Ruim, porque o alcance global muda clientes e login para entrada de tipo errado (aceito: é entrada inválida).
* Ruim, porque o 400 de tipo errado não identifica o campo.

### O3. Desserializador e anotação composta por campo

* Bom, porque o 400 de tipo errado poderia trazer o campo, como no ADR-028.
* Ruim, porque cada campo numérico de cada DTO ganha uma classe e uma anotação, repetidas em F12, F14, F15 e F16 (falha E3).
* Ruim, porque esquecer a anotação num campo novo reabre A1 sem aviso.
* Custo do descarte: se a pessoa pedir o campo no 400 de tipo errado, esta opção volta, só para esse caso, em ADR novo.

### O4. Campos como `String` no DTO

* Bom, porque o 400 de qualquer formato viria com campo.
* Ruim, porque o springdoc publicaria `string` para valor e tempo, e o app perderia o tipo (falha E4).
* Ruim, porque a conversão e a validação de número iriam para o service ou para validador próprio (falha E5).
* Custo do descarte: nenhum.

## Mais informações

* O ESPRESSO implementa no ramo da F11; o PERGAMINHO atualiza `docs/api/erros.md` e `docs/api/servicos.md` com a tabela da regra 5.
* F12 e F14 citam este ADR em vez de redefinir o 400 e o 409.
* Revisitar se a API ganhar cliente externo (SaaS) ou se a tela precisar do campo no 400 de tipo errado.
