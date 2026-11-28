---
status: aceito
date: 2026-11-26
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, ESPRESSO, CRIVO, VIGIA, PERGAMINHO]
---

# Comparar nome de serviço pela collation `utf8mb4_0900_ai_ci`, com aparo das pontas na escrita e na busca e `CHECK` de pontas na V9

Histórico de status:

* 2026-11-26: proposto (F05a, etapa do CARTOGRAFO), ramo `docs/f05a-cartografo-adr042-comparacao-nome`, a partir de `docs/f05a-cartografo-adr041-codigo-erro` (a3c26af). Evidência em `mysql:8.4` (8.4.13) nesta data.
* 2026-11-27: **aceito** pela pessoa dona do produto na revisão humana de 27/11 (20:13) da F05a, junto com os ADR-017, 032, 033, 041 e 042. Status gravado pelo CARTOGRAFO no ramo `docs/f05a-cartografo-adr047-lock-estoque`, sem mudar o texto da decisão. A partir daqui o ADR é imutável: mudança de decisão exige ADR novo que o substitua.
* 2026-11-27: registro, sem mudar o texto da decisão (CARTOGRAFO, F11). O [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (proposto) aplica a regra 5 com `uk_servicos_nome` e leva o `CHECK` de pontas da migration normativa para a migration da F11, porque a V9 entrou na `main` pela #53 sem ele e o ADR-003 proíbe reescrevê-la. O limite de 150 da regra 4 fica 100 no DTO da F11, pelo PRD.

Vínculos: F05a (`GET /api/v1/servicos`, busca e ordem por `nome`), F11 (criar serviço, grava `nome`; D4 decide se o nome é único) e F12 (editar serviço, grava `nome`). Complementa o [ADR-017](ADR-017-padronizar-listagem-com-busca-e-paginacao.md) (eixo 1, opção C2: collation fixada por migration) e o [ADR-033](ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md) (V9), que ganha uma instrução por causa desta decisão. Usa o aparo `dto.AparoUnicode`, criado na F03d (já na `main`). Não muda o ADR-036 (`pecas`, F17), que está no ramo `docs/f17-adr-pecas-listar` e ainda não existe neste ramo. Responde à instrução do REGENTE de 2026-11-26.

## Contexto e problema

A V9 fixa `utf8mb4_0900_ai_ci` em `servicos` para a busca ignorar acento e caixa. Faltava decidir o terceiro eixo, os espaços nas pontas, e se a mesma regra serve para a igualdade que F11 e F12 vão precisar (nome repetido, se a D4 pedir unicidade). A prova de 2026-11-26 mostrou que essa collation é `NO PAD`: `'Freio'` e `'Freio '` são diferentes na igualdade e num índice `UNIQUE`, e um nome com espaço inicial vai para o topo da lista ordenada. A busca por trecho (`LIKE '%x%'`) não sofre com isso, mas a ordem e a igualdade sofrem.

Como o MySQL deve comparar `servicos.nome` sem caixa, sem acento e sem espaço nas pontas, com uma regra só para busca (F05a) e gravação (F11, F12), e sem a migration desta fatia sair da tabela `servicos`?

## Evidência (2026-11-26, `mysql:8.4` 8.4.13, contêiner descartável, cliente com `--default-character-set=utf8mb4`)

Base: V1, V2 e V9 extraídas de `docs/f05a-cartografo-adr041-codigo-erro` com `git show`, aplicadas pelo cliente `mysql`. Não foi por Flyway nem pela aplicação.

| Id | Comparação (collation da coluna e da sessão: `utf8mb4_0900_ai_ci`) | Resultado |
|---|---|---|
| E1 | `'Troca de Óleo' = 'TROCA DE OLEO'` | 1 (igual) |
| E2 | `'oleo' = 'oleo '` (espaço final) | 0 (diferente) |
| E3 | `'oleo' = ' oleo'` (espaço inicial) | 0 |
| E4 | `'troca de oleo' = 'troca  de oleo'` (espaço interno duplo) | 0 |
| E5 | `'Embreagem calço' = 'embreagem calco'` | 1 |
| E6 | `'ß' = 'ss'` | 1 |
| E7 | `'oleo'` contra `'oleo'` seguido de U+00A0 (NBSP final) | 0 |
| E8 | `'Óleo'` em NFC contra `'Óleo'` em NFD (O + U+0301) | 1 |
| P0 | `PAD_ATTRIBUTE` em `information_schema.COLLATIONS` | `utf8mb4_0900_ai_ci` = `NO PAD`; `utf8mb4_unicode_ci` e `utf8mb4_general_ci` = `PAD SPACE` |
| P1 | `'oleo' = 'oleo '` em `utf8mb4_unicode_ci` | 1 |
| P2 | `'oleo' = ' oleo'` em `utf8mb4_unicode_ci` | 0 |

Na tabela `servicos` depois da V9, com 4 linhas (`Troca de Óleo`, `Alinhamento`, ` Zeta com espaco inicial` e `Balanceamento` com espaço final):

* `ORDER BY nome, id` trouxe ` Zeta com espaco inicial` em primeiro lugar.
* `LIKE '%oleo%' ESCAPE '!'` achou 1; `LIKE '%balanceamento%'` achou 1; `nome = 'balanceamento'` achou 0 (espaço final gravado).
* Cópia da tabela com `UNIQUE (nome)`: `Câmbio` entrou; `cambio` foi recusado (erro 1062, duplicado); `Câmbio` com espaço final entrou, ou seja, duas linhas que a pessoa lê como o mesmo serviço.
* Índice funcional `UNIQUE ((CAST(TRIM(nome) AS CHAR(150)) COLLATE utf8mb4_0900_ai_ci))`: recusou `cambio` com espaço final e `CAMBIO` depois de `Câmbio` (1062).
* `CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome)))`: o `ALTER` falhou (3819) enquanto havia linha com espaço na ponta; sem elas, foi criado. Depois recusou `'Freio '` e `' Freio'` (3819), aceitou `'Revisão completa'` e **aceitou** `Freio` seguido de U+00A0, porque o `TRIM` do MySQL só remove U+0020.

V9 revisada (texto normativo abaixo), aplicada do zero sobre V1 e V2 com 2 linhas pré-existentes sem `nome`:

* Aplicou sem erro. As 2 linhas ficaram `Servico sem nome #1` e `Servico sem nome #2`, sem espaço nas pontas, então o `CHECK` novo não barra a migration.
* `information_schema.CHECK_CONSTRAINTS`: `ck_servicos_nome_preenchido` com `(char_length(trim(nome)) > 0)` e `ck_servicos_nome_sem_espaco_nas_pontas` com `(char_length(nome) = char_length(trim(nome)))`. Os dois continuaram depois do `CONVERT TO`.
* `nome` com `utf8mb4_0900_ai_ci` e `IS_NULLABLE = NO`; `TABLE_COLLATION` `utf8mb4_0900_ai_ci`.
* `GENERATION_EXPRESSION` de `ordens_servico_servicos.subtotal` e `ordens_servico_pecas.subtotal` iguais às da V2 (ADR-005).
* `LIKE '%oleo%'` e `LIKE '%TROCA DE OLEO%'` acharam `Troca de Óleo`. `'Freio '` e `' Freio'` recusados por `ck_servicos_nome_sem_espaco_nas_pontas`; `'   '` recusado por `ck_servicos_nome_preenchido`.

Não verificado nesta etapa: o caminho Hibernate e Flyway (fica no `ServicoNomeMigrationIT` e no `ServicoListagemIT`) e se alguém aplicou a V9 do ramo num banco local persistente.

## Fatores de decisão

* F1. Busca: `oleo`, `ÓLEO` e `troca de oleo` acham `Troca de Óleo` (3 de 3), também com o termo cercado por espaço U+0020, tabulação ou NBSP.
* F2. Nenhum nome gravado pela API tem espaço nas pontas (U+0020, tabulação, NBSP, U+2007, U+202F). Nenhum nome gravado por script tem U+0020 nas pontas.
* F3. Igualdade, para F11 e F12: `Câmbio`, `cambio` e `CAMBIO` cercado de espaços são o mesmo nome. Pré-requisito para um `UNIQUE` futuro (D4) dar o resultado que a pessoa espera.
* F4. Ordem: nenhum serviço sobe na lista por causa de espaço inicial.
* F5. Uma collation só nas tabelas buscadas (`clientes` V3, `servicos` V9, `pecas` V10). Diferença de regra entre telas é custo de manutenção.
* F6. Custo: nenhuma dependência nova, nenhuma coluna nova, no máximo uma instrução a mais na V9 e uma linha no `TermoBusca`.
* F7. A migration da F05a só toca `servicos` (instrução do REGENTE).

## Opções consideradas

* N1. Manter como está: só a collation da V9, sem regra de pontas.
* N2. Collation `utf8mb4_0900_ai_ci` (V9) para acento e caixa; aparo das pontas com `AparoUnicode` no termo de busca e no DTO de escrita; `CHECK` de pontas na V9 como segunda defesa.
* N3. Trocar a collation de `servicos` por uma `PAD SPACE` (`utf8mb4_unicode_ci`).
* N4. Coluna normalizada mantida pela aplicação (`nome_busca` sem acento, minúscula e aparada, calculada em Java a cada escrita).
* N5. Coluna gerada ou índice funcional com `TRIM(nome)`, deixando o nome gravado como chegou.

## Resultado da decisão

Opção escolhida: "N2", porque é a única que atende F1 a F7 juntos. A collation já resolve acento e caixa (E1, E5, E6, E8), e o espaço nas pontas é resolvido onde ele nasce: na entrada. N1 falha em F2, F3 e F4 (E2, E3, ordem e `UNIQUE` medidos acima). N3 resolve só o espaço final (P1, P2), falha em F4 e F5 e troca o algoritmo de comparação só nesta tabela. N4 é a opção C3 já descartada no ADR-017: duplica dado, e qualquer gravação fora da aplicação a deixa errada. N5 só remove U+0020 e deixa o nome gravado com espaço (falha F2 e F4); serve só para unicidade, que fica para a D4.

### Regras normativas

1. **Acento e caixa**: vêm só da collation `utf8mb4_0900_ai_ci` da coluna, fixada pela V9. Nenhuma consulta usa `lower()`, `upper()` nem `COLLATE` (ADR-017).
2. **Definição de "espaço nas pontas"**: o conjunto de `dto.AparoUnicode.aparar` (`Character.isWhitespace` ou `Character.isSpaceChar`), que cobre também NBSP, U+2007 e U+202F, que `String.strip()` deixa passar.
3. **Busca (F05a)**: `TermoBusca.de` troca `bruto.strip()` por `AparoUnicode.aparar(bruto)` antes do NFC. O limite de 100 caracteres continua contado no valor bruto (ADR-017). A mudança vale para todo chamador de `TermoBusca` (clientes, serviços e peças) e só amplia o que já era a intenção do ADR-017: termo só de espaços lista sem filtro.
4. **Escrita (F11, F12)**: `dto.ServicoRequest` apara `nome` com `AparoUnicode.aparar` no construtor do record, antes da validação, como o `ClienteRequest` faz com o e-mail. Assim `@NotBlank` e `@Size(max = 150)` validam o valor aparado, e um nome só de NBSP vira 400 por campo, não 500 por `CHECK`. O service e o mapper não aparam de novo.
5. **Igualdade (F11, F12)**: dois nomes são o mesmo serviço quando são iguais na collation da coluna depois da regra 4. Se a D4 decidir unicidade, a F11 cria `UNIQUE (nome)` em migration própria e traduz a violação para 409, no padrão do ADR-020 e do ADR-026. Não precisa de índice funcional, porque o valor gravado já está aparado.
6. **Fora desta decisão**: espaço interno repetido (`Troca  de óleo` é diferente de `Troca de óleo`, E4) e caractere invisível de formato (U+200B, que não é espaço para o Java). Os dois só importam se a D4 decidir unicidade, e aí a F11 decide.
7. **NFC na escrita**: não é exigido. A collation já iguala NFC e NFD (E8).
8. **Migration da fatia**: a V9 só toca `servicos`. `pecas.nome` fica com a V10 da F17 (ADR-036). `movimentacoes_estoque.quantidade` fica com a migration da F16, com número reservado quando ela começar. A tarefa 1 da F05a, que citava as três colunas, vale só para `servicos.nome`.

### Migration normativa (substitui o bloco do ADR-033)

`apps/api/src/main/resources/db/migration/V9__adicionar_nome_em_servicos.sql`. A diferença para o ADR-033 é a segunda `ADD CONSTRAINT` e o cabeçalho:

```sql
-- F05a / ADR-033 e ADR-042: nome do servico (matriz de reconciliacao do overview.md).
-- Aditiva (ADR-003). Linha criada antes desta migration recebe nome provisorio com o id,
-- corrigivel pela edicao (F12). Nao toca ordens_servico_servicos nem a coluna gerada
-- subtotal (ADR-005). Collation fixada para a busca (ADR-017); pontas sem espaco (ADR-042).
ALTER TABLE servicos ADD COLUMN nome VARCHAR(150) NULL AFTER id;
UPDATE servicos SET nome = CONCAT('Servico sem nome #', id) WHERE nome IS NULL;
ALTER TABLE servicos
    MODIFY COLUMN nome VARCHAR(150) NOT NULL,
    ADD CONSTRAINT ck_servicos_nome_preenchido CHECK (CHAR_LENGTH(TRIM(nome)) > 0),
    ADD CONSTRAINT ck_servicos_nome_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome)));
ALTER TABLE servicos CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

O `CHECK` compara comprimentos, não texto, de propósito: assim ele não depende do `PAD` da collation.

Mudar a V9 em vez de criar uma migration nova vale só porque ela ainda não está na `main` e o ADR-033 está proposto. Conferido em 2026-11-26: o único arquivo `V9__*` no histórico de todos os ramos é este, e a `main` vai até a V8. Depois do merge, qualquer mudança é migration nova (ADR-003).

### Onde a comparação acontece

```mermaid
flowchart LR
  A[App mobile] -->|q bruto| B[ServicoController]
  B --> C[ServicoService e TermoBusca: AparoUnicode, NFC, escape]
  C -->|nome LIKE texto ESCAPE| D[(servicos.nome utf8mb4_0900_ai_ci)]
  A -->|POST e PUT, F11 e F12| E[ServicoRequest: AparoUnicode no construtor e Bean Validation]
  E --> F[ServicoService]
  F --> D
  G[Script manual de ADMIN, utf8mb4] --> D
  D --- H{{CHECK preenchido e CHECK pontas}}
```

### Consequências

* Bom, porque a mesma regra serve à busca, à ordem e à igualdade, e F11 e F12 não precisam decidir de novo.
* Bom, porque a única linha de código fora da F11 é no `TermoBusca`, e ela melhora também a busca de clientes e de peças.
* Bom, porque o banco barra espaço U+0020 nas pontas vindo de script manual, que é a origem de dado sujo que o ADR-017 já registrou.
* Ruim, porque a V9, já provada duas vezes no ADR-033, muda de conteúdo. Quem aplicou a V9 do ramo num banco local persistente vai ver erro de checksum do Flyway e precisa recriar o volume ou rodar `flyway repair`. CI e Testcontainers sobem do zero e não são afetados.
* Ruim, porque `TermoBusca` é compartilhado: a troca muda o comportamento de `GET /api/v1/clientes` para termo cercado de NBSP (passa a achar). O ADR-017 diz `strip`, e o texto dele precisa de uma linha de revisão.
* Ruim, porque NBSP nas pontas vindo de script manual passa pelo `CHECK` (provado). A defesa contra ele é só a da API.
* Neutro, porque `ß` e `ss`, `ç` e `c` são iguais na comparação. É o esperado para "sem acento", mas, se a D4 pedir unicidade, `Calço` e `Calco` colidem.

### Risco residual

* Nome com espaço interno repetido ou caractere invisível pode criar dois serviços que parecem iguais, se a D4 decidir unicidade. Mitigação: a regra 6 deixa isso explícito para a F11.
* Homóglifo (por exemplo, `о` cirílico no lugar de `o`) não é igual na collation. Aceito: o uso é interno e só usuário autenticado grava.
* `AparoUnicode` está na `main` e não no ramo da F05a. Implementar a regra 3 obriga a trazer a `main` para o ramo antes, o que também traz V5 a V8, que a ordem de merge do ADR-033 já exige.

### Modelo de ameaça do fluxo (STRIDE, só o que muda)

| Ameaça | Onde | Controle |
|---|---|---|
| Tampering: nome vazio ou com espaço nas pontas por script manual | `servicos.nome` | `ck_servicos_nome_preenchido` e `ck_servicos_nome_sem_espaco_nas_pontas` (só U+0020) |
| Tampering: nome com NBSP nas pontas pela API | `ServicoRequest` (F11, F12) | `AparoUnicode` antes da Bean Validation (regra 4) |
| Tampering: curinga no termo amplia o resultado | `q` | escape `!` do ADR-017, inalterado |
| DoS: termo longo | `q` | `@Size(max = 100)` no valor bruto, ADR-017 |
| Information disclosure: termo no log | log `servicos.listar` | só `qLen`, inalterado |

Dado pessoal: nenhum entra por esta decisão. `servicos.nome` é catálogo da oficina e não identifica pessoa. O único dado pessoal do fluxo continua o `usuarioId` (`sub` do JWT) no log, já coberto pelo registro LGPD da F02 e da F03a.

### Confirmação

* `ServicoNomeMigrationIT`: acrescentar a afirmação de que `ck_servicos_nome_sem_espaco_nas_pontas` existe em `information_schema.CHECK_CONSTRAINTS`, e um `INSERT` direto por JDBC com `'Freio '` que falha por violação de `CHECK`.
* `ServicoListagemIT`: `q=%C2%A0oleo%C2%A0` (NBSP nas pontas) e `q=TROCA%20DE%20OLEO` acham `Troca de Óleo`.
* Teste unitário de `TermoBusca`: termo com NBSP, U+2007 ou U+202F nas pontas sai aparado; termo só com esses caracteres vira "sem filtro".
* F11 e F12: teste do `ServicoRequest` em que `nome` com NBSP no início e tabulação no fim é gravado como `Freio`, e nome só de NBSP responde 400 por campo.
* Revisão: `git grep -n -i -E "lower\(|upper\(|collate" -- apps/api/src/main/java` não acha nada em consulta de `servicos`.
* A tabela **Decisões** do `overview.md` traz este ADR, e o ADR-033 aponta para o bloco normativo daqui.

## Prós e contras das opções

### N1. Manter como está

* Bom, porque não muda nada que já foi provado, nem a V9.
* Ruim, porque `Freio` com e sem espaço final ficam diferentes (E2), e um `UNIQUE` futuro aceita os dois (provado).
* Ruim, porque espaço inicial coloca o serviço no topo da lista (provado).
* Custo do descarte: uma linha na V9, uma no `TermoBusca` e o aparo no DTO da F11.

### N2. Collation `ai_ci`, aparo na entrada e `CHECK` de pontas (escolhida)

* Bom, porque atende F1 a F7 com o que já existe no repositório (`AparoUnicode`, V9, `TermoBusca`).
* Bom, porque o valor gravado é o valor comparado, sem coluna derivada para manter.
* Ruim, porque muda o conteúdo da V9 e o comportamento do `TermoBusca` compartilhado (ver Consequências).
* Ruim, porque o `CHECK` do banco pega só U+0020, não NBSP.

### N3. Collation `PAD SPACE` (`utf8mb4_unicode_ci`)

* Bom, porque iguala espaço final sem código (P1).
* Ruim, porque não trata espaço inicial (P2) e não corrige a ordem (falha F4).
* Ruim, porque `servicos` ficaria com algoritmo de comparação diferente de `clientes` e `pecas` (falha F5). A documentação do MySQL trata as collations `0900` como as atuais; isso não foi medido aqui.
* Custo do descarte: nenhum.

### N4. Coluna normalizada mantida em Java

* Bom, porque permite qualquer regra (espaço interno, homóglifo) sem depender da collation.
* Ruim, porque duplica o nome, toda gravação precisa mantê-la e script manual a deixa errada. É a C3 já descartada no ADR-017.
* Ruim, porque exige coluna nova, índice e mudança em F11 e F12 (falha F6).
* Custo do descarte: se a D4 pedir uma regra de igualdade mais forte que a collation, esta opção volta em ADR novo.

### N5. Coluna gerada ou índice funcional com `TRIM`

* Bom, porque o índice funcional único foi provado e barra `cambio` com espaço final depois de `Câmbio`, sem código.
* Ruim, porque o nome continua gravado com espaço, e a lista mostra e ordena errado (falha F2 e F4). `TRIM` também não remove NBSP.
* Ruim, porque só serve para unicidade, que ainda não foi decidida (D4).
* Custo do descarte: nenhum hoje. Fica como alternativa para a F11 se a regra 4 não puder ser aplicada.

## Mais informações

* Aceite: pela regra da casa, o ESPRESSO só muda a V9 e o `TermoBusca` depois do aceite deste ADR, do ADR-033 e do ADR-017. A V9 e a `Paginacao` já foram escritas antes do aceite (revisão humana de 24/11, ponto 2); este ADR não repete esse erro.
* D4 (nome único) continua com a pessoa, e esta decisão não a antecipa. A regra 5 diz só como comparar, se a resposta for "único".
* Para `pecas` (F14, F15, F17), a mesma pergunta vale para `nome` e `codigo`, com a colisão de acento em `uq_pecas_codigo` já apontada. Fica para o ADR das peças, não para este.
* Revisitar se a D4 pedir unicidade com regra para espaço interno ou caractere invisível, ou se outra tabela buscada precisar de collation diferente.
