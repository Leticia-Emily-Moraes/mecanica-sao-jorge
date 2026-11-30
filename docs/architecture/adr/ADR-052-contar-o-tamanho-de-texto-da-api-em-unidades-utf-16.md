---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, ESPRESSO, CRIVO, PERGAMINHO, ORLA]
---

# Contar o tamanho de texto da API em unidades UTF-16, como o `@Size` e o app já contam

Histórico de status:

* 2026-11-27: proposto (F11, CARTOGRAFO, ramo `docs/f11-cartografo-adr048-aceite-e-integracao`), a pedido da revisão humana de 27/11 (22:23): "o achado A4 (100 emojis dão 400 por contagem em UTF-16) precisa de decisão sua".

Vínculos: F11 (`nome` de 1 a 100 caracteres depois do aparo, US-CAT-07), F12, F14 (`nome` e `codigo` de peça) e todo campo de texto de entrada já publicado (clientes, veículos, login); F36 (limite no formulário). Complementa a regra 3 do [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) e o [ADR-051](ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md) (o 400 sai como `VALIDACAO_CAMPO`, chave `<recurso>.form.<campo>.tamanho`).

## Contexto e problema

O PRD da F11 diz "nome: 1 a 100 caracteres depois do trim". O `@Size(max = 100)` do Bean Validation conta `String.length()`, isto é, unidades UTF-16. Um emoji fora do plano básico (U+1F600) ocupa 2 unidades, então 100 emojis (200 unidades) respondem 400, enquanto a coluna `VARCHAR(150)` do MySQL, que conta pontos de código, aceitaria. O CRIVO registrou isso como A4. O que "caractere" significa no contrato?

## Evidência

Por conhecimento das especificações, não executado nesta etapa:

| Quem conta | Unidade | 1 emoji U+1F600 | `é` composto (`e` + U+0301) |
|---|---|---|---|
| `@Size` do Hibernate Validator (`CharSequence.length()`) | unidade UTF-16 | 2 | 2 |
| `String.length` do JavaScript e `maxLength` do `TextInput` do React Native | unidade UTF-16 | 2 | 2 |
| `VARCHAR(n)` e `CHAR_LENGTH` do MySQL `utf8mb4` | ponto de código | 1 | 2 |
| `maxLength` do JSON Schema (springdoc) | ponto de código | 1 | 2 |
| Pessoa vendo a tela | grafema | 1 | 1 |

Fato derivado: para qualquer texto, pontos de código ≤ unidades UTF-16. Logo, `@Size(max = 100)` garante no máximo 100 pontos de código, abaixo dos 150 da coluna. A API nunca manda ao banco um texto que ele recuse por tamanho, e o 500 por tamanho é impossível.

## Fatores de decisão

* T1. Mesmo limite no app e na API: o formulário da F36 bloqueia no mesmo ponto em que a API recusaria. Medida: texto que o `TextInput` aceita com `maxLength={100}` responde 201, nos dois sentidos.
* T2. Nunca 500 por tamanho. Medida: limite da API ≤ limite da coluna para todo texto.
* T3. Custo: código novo e dependência nova. Medida: arquivos.
* T4. Mesma regra em todos os campos de texto da API (clientes, veículos, catálogo).

## Opções consideradas

* C1. Manter `@Size` e definir "caractere" no contrato como unidade UTF-16.
* C2. Restrição própria (`@TamanhoTexto`) que conta pontos de código, como o MySQL.
* C3. Restrição própria que conta grafemas (`BreakIterator`), como a pessoa vê.

## Resultado da decisão

Opção escolhida: "C1", porque é a única que atende T1 a T4: o app (JavaScript e `TextInput`) e o `@Size` contam igual, o banco aceita sempre mais do que a API deixa passar, e não há código novo. C2 atende T2 e falha em T1 (o app deixaria digitar 51 emojis que a API aceita, mas a contagem do formulário mostraria 102 de 100) e em T3/T4 (validador novo aplicado a todo DTO). C3 falha em T1 e T2: 100 grafemas compostos podem passar de 150 pontos de código e gerar erro do banco.

### Regras normativas

1. Todo limite de texto da API usa `@Size` do Bean Validation sobre o valor já aparado. "Caractere" no contrato = unidade UTF-16.
2. A `description` do `@Schema` de cada campo de texto com limite diz: "até N caracteres, contados em unidades UTF-16 (emoji conta 2)". O `maxLength` gerado pelo springdoc continua `N`.
3. O limite do campo na coluna é maior ou igual ao do DTO (`VARCHAR(m)` com `m ≥ N`). Quem cria coluna de texto nova confere isso no ADR da feature.
4. A F36 usa `maxLength={N}` no `TextInput`, com o mesmo `N` do DTO.

### Consequências

* Bom, porque app e API recusam no mesmo ponto, sem mensagem de erro inesperada depois de o formulário aceitar.
* Bom, porque nenhum código muda: os DTOs atuais já seguem a regra.
* Ruim, porque um nome com emoji ou caractere composto aceita menos símbolos visíveis do que 100. Para catálogo de oficina, cadastro interno, o caso é raro.
* Ruim, porque o `maxLength` do JSON Schema publicado conta pontos de código e diverge do comportamento real fora do plano básico. A regra 2 avisa no texto do campo.

### Risco residual

* Cliente externo que valide pelo `maxLength` do schema pode mandar 51 a 100 emojis e receber 400. Hoje só o app consome a API.
* Que o `maxLength` do `TextInput` conte unidades UTF-16 nas duas plataformas é conhecimento, não teste. A ORLA confirma no teste de componente da F36.

### Dado pessoal e ameaças

Nenhum dado pessoal entra por esta decisão. DoS por texto longo continua barrado pelo `@Size` antes do service, e o banco tem folga (T2).

### Confirmação

* `ServicoRequestTest` e `ServicoCriarIT`: 100 × `a` → 201; 101 × `a` → 400 `servico.form.nome.tamanho`; 50 × U+1F600 (100 unidades) → 201; 51 × U+1F600 (102 unidades) → 400 no campo `nome`, nunca 500.
* Revisão: nenhum validador de tamanho próprio em `apps/api/src/main/java` (`git grep -n "codePointCount\|BreakIterator" -- apps/api/src/main/java` sem uso em validação).
* `/v3/api-docs`: a `description` de `ServicoRequest.nome` cita "unidades UTF-16".
* F36: teste de componente do formulário com `maxLength` igual ao `NOME_MAX` do DTO.

## Prós e contras das opções

### C1. `@Size` em unidades UTF-16 (escolhida)

* Bom, porque é o que o app e o Bean Validation já fazem.
* Bom, porque o banco nunca recusa por tamanho.
* Ruim, porque emoji conta 2 e o schema publicado conta 1.

### C2. Pontos de código

* Bom, porque bate com o MySQL e com o `maxLength` do JSON Schema.
* Ruim, porque o app precisaria contar pontos de código também (`[...texto].length`), em vez do `maxLength` nativo.
* Ruim, porque exige validador próprio e trocar `@Size` em todo DTO.
* Custo do descarte: se a API ganhar cliente externo que valide pelo schema, esta opção volta em ADR novo.

### C3. Grafemas

* Bom, porque bate com o que a pessoa vê.
* Ruim, porque 100 grafemas podem passar do limite da coluna e gerar erro do banco.
* Ruim, porque nem o app nem o banco contam assim.
* Custo do descarte: nenhum.

## Mais informações

* O comportamento de A4 (100 emojis = 400) passa a ser o esperado, não defeito. O CRIVO registra o caso de 50 e 51 emojis como fronteira.
* Revisitar se a API ganhar cliente externo ou se o produto pedir texto livre longo com emoji (ex.: observações da OS).
