---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, ANCORA, VIGIA, PERGAMINHO]
---

# Reservar as versões Flyway do Catálogo por trilha, com `movimentacoes_estoque` criada pela F14 e o usuário guardado só por referência

Histórico de status:

* 2026-11-27: proposto (F05a, revisão humana de 26/11, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f05a-cartografo-adr045-046-catalogo`, a partir da ponta da F05a (7436ad6).
* 2026-11-27: revisado, ainda proposto (CARTOGRAFO, ramo `docs/f05a-cartografo-adr047-lock-estoque`). A proteção do saldo na F16 deixa de ser "atualização condicional no service" e passa a ser o lock pessimista do [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md), porque o `UPDATE` condicional não dá o delta correto do `AJUSTE` nem protege o PUT da F15. O `CHECK` da V12 e o resto da reserva de versões não mudam.
* 2026-11-27: V13 da F11 definida pelo [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (proposto): `ck_servicos_nome_sem_espaco_nas_pontas` e `uk_servicos_nome`; a parte condicional de `descricao` é liberada (regra 2), porque a F11 não a pede. O resto deste ADR não muda.
* 2026-11-27: completado, ainda proposto (F17, revisão humana de 26/11, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f17-cartografo-modelo-pecas-adr045` a partir de 1b55c80. Ganhou a seção "Modelo de dados de `pecas` e `movimentacoes_estoque`": colunas, quantidade inteira (decisão complementar M), índice único de código e `estoqueBaixo` derivado. Título e nome de arquivo foram mantidos para não quebrar os links do `overview.md`, do PRD e dos ADRs que citam este.

Vínculos: Sprint 03 (`docs/product/quadro-sprint-03.md`), PRD da F05a revisão 3 (`docs/product/F05a-servicos-listar.md`) e registro dos critérios 7 a 29 (`docs/product/F05a-criterios-redistribuidos.md`). Features: F05a, F11, F12 (trilha de serviços) e F17, F14, F15, F16 (trilha de peças e estoque), consumidas pela F36. **Complementa** o ADR-044 (ramo `docs/f17-cartografo-adr043-044`, proposto): aplica a regra de número dele e **substitui uma linha** da tabela de donos dele (`movimentacoes_estoque` sai da F16 e vai para a F14). Aplica sem mudar o ADR-003, o ADR-006, o ADR-013, o [ADR-033](ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md) (V9) e o ADR-036 (V10, ramo da F17). Para busca paginada remete ao ADR-040 e ao ADR-043 (ramo da F17) e ao [ADR-032](ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md), sem repetir as regras.

## Contexto e problema

A Sprint 03 tem duas trilhas em paralelo: serviços (F05a → F11 → F12) e peças e estoque (F17 → F14 → F15 e F16). As duas escrevem migration, e o Flyway roda sem `outOfOrder`. O ADR-044 fixou a regra de número (provisório reservado no `overview.md`, definitivo no rebase), mas só reservou V9, V10 e V11, e deixou `movimentacoes_estoque` com a F16.

Dois fatos mudaram depois:

1. A BUSSOLA respondeu sim à D3 (PRD revisão 3): criar peça com quantidade inicial maior que zero grava uma `ENTRADA` com motivo "Estoque inicial". A primeira escrita em `movimentacoes_estoque` passa a ser da **F14**, que vem antes da F16.
2. A V2 não tem `quantidade`, `data_movimento` nem usuário em `movimentacoes_estoque`, e `motivo` aceita `NULL`. Os critérios 20 e 28 pedem usuário e data no histórico; o usuário é dado pessoal com a D5 aberta.

O comandante pediu um ADR do Catálogo que reserve as versões por feature (serviços numa trilha, peças e movimentações na outra) e que fixe a busca paginada com `Pageable` e o limite de `size`. Quem cria cada parte do schema do Catálogo, com que versão, e onde o dado pessoal da movimentação entra?

## Evidência (lida em 2026-11-27 com `git log`, `git show` e leitura de arquivo; nada executado)

* Versões em todo o histórico (`git log --all --name-only -- apps/api/src/main/resources/db/migration`): V1 a V11; nenhum ramo tem V12 ou acima.
* `main`: V1 a V8. Ponta da F05a (7436ad6): V1 a V9. Ramo da F17: V10. Ramo da F06a: V11.
* A V10 da F17 é **um arquivo só** com `pecas.nome` e a collation da tabela (`V10__adicionar_nome_em_pecas.sql`). Não existe "V10 de collation" separada: o registro dos critérios ("V10, ADR-036") e o ADR-032 ("V10 para `pecas`") falam do mesmo arquivo. Isso fecha a pendência de numeração levantada pela PRUMO.
* `entity/MovimentacaoEstoque.java` mapeia só as colunas da V2 (`peca`, `ordem`, `tipo` com `EnumType.STRING`, `motivo`).
* `V1__criar_tabela_usuarios.sql` fixa a retenção de `usuarios`: depois do desligamento, `ativo = FALSE` e "anonimizar/remover em até 90 dias".
* `docs/security/lgpd-registro-dados-pessoais.md` não tem linha para usuário da movimentação; o risco registrado para `motivo` é só dado pessoal digitado em texto livre.

## Fatores de decisão

* G1. Duas trilhas abertas nunca criam o mesmo `V<n>__`. Medida: tabela de reserva sem número repetido e `ls db/migration | cut -d_ -f1 | sort | uniq -d` vazio em todo PR.
* G2. Toda coluna ou constraint do Catálogo tem um dono só: a primeira feature que grava ou lê o item.
* G3. Nenhuma feature entrega coluna que o próprio PR não lê nem grava.
* G4. Dado pessoal do funcionário fica num lugar só (`usuarios`); nenhum nome ou e-mail em `movimentacoes_estoque` nem em log.
* G5. Menor número de migrations novas na sprint (contagem de V12 em diante).
* G6. Nenhuma configuração nem dependência nova.

## Opções consideradas

* R1. Manter como está: ADR-044 sem reserva além da V11 e `movimentacoes_estoque` com a F16.
* R2. Reserva por trilha com dono pela primeira escrita: V12 da F14 (constraints de `pecas` e colunas de `movimentacoes_estoque`), V13 condicional da F11, F12/F15/F16 sem migration.
* R3. Leitura literal do pedido: a feature F17 cria agora, junto da V10, as colunas de `movimentacoes_estoque`.
* R4. Faixas fixas por trilha (V20–V29 serviços, V30–V39 peças) com `outOfOrder` ligado.

## Resultado da decisão

Opção escolhida: **"R2"**, porque é a única que atende G1 a G6.

* R1 falha em G2: com a D3 em sim, a F14 grava a primeira movimentação numa tabela sem `quantidade` nem usuário, e a coluna nasceria na F16, que vem depois.
* R3 falha em G3 e G2: a F17 é listagem de peças, não lê nem grava movimentação, e a V10 dela já está provada por IT e em QA.
* R4 falha em G1 na prática e repete o O4 que o ADR-044 já descartou: com `outOfOrder`, a ordem real de aplicação varia entre ambientes.

**Divergência do pedido, registrada:** o comandante escreveu "F17 com pecas e movimentacoes". Este ADR lê "F17" como **trilha de peças** (F17, F14, F15, F16) e não como a feature F17 sozinha, pelo motivo do R3. Se a leitura literal prevalecer, a mudança é trocar o dono da linha V12 para F17 e reabrir a V10 (custo no R3).

**Divergência da diretriz "uma decisão por ADR", registrada:** o pedido juntou reserva de versões e busca paginada. A busca paginada já é decisão de ADR-032/040/043; aqui ela só é **referenciada** (seção abaixo), sem decisão nova, para não criar uma quarta cópia das regras.

**Divergência da diretriz "uma decisão por ADR", registrada (2026-11-27):** o comandante pediu para *completar este ADR* com o modelo de `pecas` e de `movimentacoes_estoque`, em vez de abrir outro. O modelo ficou aqui porque a metade dele (o conteúdo da V13) já estava neste ADR; separar espalharia as colunas das duas tabelas por três ADRs (044, 045 e um novo). A única decisão nova com alternativas reais, a quantidade inteira, está na decisão complementar M, com fatores e opções próprios. `estoqueBaixo` e o índice de código só **registram no modelo** o que o ADR-035, o ADR-036 e o ADR-044 já decidem. Custo da alternativa descartada (um ADR-047 só de modelo): mais um ADR na fila de aceite, que já tem oito propostos no Catálogo.

### Tabela de reserva (normativa; regra de número do ADR-044)

| Versão (provisória) | Trilha | Feature | Tabela | Conteúdo | Condição |
|---|---|---|---|---|---|
| V9 | serviços | F05a | `servicos` | `nome` com `CHECK` de preenchimento e de pontas, collation `utf8mb4_0900_ai_ci` (ADR-033, ADR-042). **Tarefa 1 da F05a cobre só isto** | escrita, ramo da F05a |
| V10 | peças | F17 | `pecas` | `nome` com `CHECK`s e collation da tabela inteira, num arquivo só (ADR-036, ADR-044) | escrita, ramo da F17 |
| V11 | (Sprint 04) | F06a | `ordens_servico` | datas da OS (ADR-038) | escrita, ramo da F06a; renomeia no rebase se a V12 entrar antes |
| **V12** | peças | **F14** | `pecas` e `movimentacoes_estoque` | ver "Conteúdo da V12" | certa, porque a D3 está em sim |
| **V13** | serviços | **F11** | `servicos` | `descricao VARCHAR(255) NULL` se o formulário pedir; `UNIQUE` em `nome` se a D4 for sim | condicional; liberada se a F11 não precisar |
| — | serviços | F12 | — | sem migration: edição reusa o que a F11 cria | — |
| — | peças | F15 | — | sem migration (ADR-044, regra 2) | — |
| — | peças | F16 | — | sem migration: o saldo é protegido pelo `CHECK` da V12 e pelo lock pessimista do [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) | — |

Regras:

1. Números provisórios. O definitivo é o maior da `main` + 1, conferido no rebase logo antes do merge (ADR-044). Se a F11 entrar antes da F14, a F11 vira V12 e a F14 renomeia a sua: muda só o prefixo, o `target` do IT de migration e esta tabela.
2. Reserva condicional não usada é **liberada** na tabela no PR da feature; não fica lacuna na `main`, porque a regra 1 renumera.
3. Nenhum ramo copia migration de outro ramo.
4. Ordem de merge proposta, **a pessoa fecha**: **V9 (F05a) → V10 (F17) → V11 (F06a)**, depois V12 e V13 na ordem em que entrarem. É a mesma ordem do ADR-033 e do ADR-043.

```mermaid
gitGraph
  commit id: "main V1..V8"
  branch f05a
  commit id: "V9 servicos.nome"
  checkout main
  merge f05a
  branch f17
  commit id: "V10 pecas.nome"
  checkout main
  merge f17
  branch f06a
  commit id: "V11 datas OS"
  checkout main
  merge f06a
  branch f14
  commit id: "V12 pecas CHECKs + movimentacoes"
  checkout main
  merge f14
```

### Conteúdo da V12 (contrato mínimo; DDL escrito e provado pela F14)

`pecas`:

* `ck_pecas_codigo_sem_espaco_nas_pontas`, no formato do `CHECK` de pontas de `nome` (fecha o E10 do ADR-044).
* `custo`, `preco_venda` e `estoque_minimo` não negativos (`CHECK`).
* `ck_pecas_quantidade_nao_negativa CHECK (quantidade_estoque >= 0)`. **Muda o ADR-044**, que dava este item à F16: fica na F14 porque é ela quem grava o primeiro valor, e a F16 não precisa de migration (G5). É a última barreira contra saldo negativo mesmo com bug no service.

`movimentacoes_estoque`:

| Coluna | Tipo e regra | Por quê |
|---|---|---|
| `quantidade` | `INT NOT NULL`, **delta com sinal**: `ENTRADA` > 0, `SAIDA` < 0, `AJUSTE` qualquer valor (0 = contagem que confirma o saldo). `CHECK` amarrando sinal e tipo | invariante: `SUM(quantidade)` por peça = `pecas.quantidade_estoque`; o `AJUSTE` grava a diferença |
| `data_movimento` | `TIMESTAMP NOT NULL`, preenchida pelo service com o `Clock` da aplicação, lida conforme o ADR-039 (UTC) | ordem do histórico testável com relógio fixo |
| `usuario_id` | `BIGINT UNSIGNED NOT NULL`, `fk_mov_usuario` → `usuarios(id)` **sem** `ON DELETE` (bloqueia exclusão) | rastreabilidade (critérios 20 e 28); só a referência, nome e e-mail ficam em `usuarios` (G4) |
| `motivo` | passa a `VARCHAR(255) NOT NULL` com `CHECK (CHAR_LENGTH(TRIM(motivo)) > 0)` | obrigatoriedade no banco, além do 400 do DTO |
| índice | `idx_mov_peca_data (peca_id, data_movimento, id)` | histórico paginado do mais recente ao mais antigo sem ordenar a tabela |

Pontos que a F14 resolve na prova do DDL e registra:

* Se houver linha em `movimentacoes_estoque` antes da V12, o `NOT NULL` de `usuario_id` falha. Nenhum endpoint grava nela hoje; a F14 decide entre falhar de propósito com contagem prévia ou preencher, e registra.
* Peça criada antes da V12 não tem `ENTRADA` inicial e o `SUM` não fecha para ela: aceito e registrado, sem movimentação retroativa inventada.
* `ordem_id` continua sem `ON DELETE` (OS não é excluída, é `CANCELADA`); a linha `movimentacoes_estoque.ordem_id` da matriz de FKs vai para a Sprint 04 (F19).

A entidade `MovimentacaoEstoque` ganha `quantidade`, `dataMovimento` e `usuario` (`@ManyToOne(fetch = LAZY)`) no mesmo PR da V12, porque `ddl-auto: validate` exige. `TipoMovimentacao` continua `EnumType.STRING` (ADR-006).

### Busca paginada no Catálogo (referência, sem decisão nova)

* Contrato: ADR-040 (C1 e C2 do ADR-043). `page` base 0 com `@Min(0)`; `size` de 1 a 100 com padrão 20 (`@Min(1) @Max(100)`); `size=101` responde **400**, nunca é corrigido em silêncio; corpo `PaginaResponse` com `itens`, `pagina`, `tamanho`, `totalItens` e `totalPaginas`. Próxima página existe quando `pagina + 1 < totalPaginas` (ADR-017, ADR-032).
* `Pageable` **existe só entre service e repository**: `service.Paginacao.paginar` monta o `PageRequest` com a ordem fixa da listagem. O controller **não** recebe `Pageable`: com ele, `spring.data.web.pageable.max-page-size` corrige `size=101` para 100 em silêncio e abre `sort` vindo do cliente (ADR-032 opção C, ADR-040 regra 1).
* O histórico `GET /api/v1/pecas/{id}/movimentacoes` (F16) segue o mesmo contrato, com ordem fixa `data_movimento` desc, `id` desc.

### Modelo de dados de `pecas` e `movimentacoes_estoque` (normativo)

Estado alvo depois da V10 (F17) e da V13 (F14). Colunas da V2 e da V10 lidas com `git show` em 2026-11-27: V2 da `main`, V10 da ponta da F17 (`62f740d`), e da mesma ponta as entidades `Peca` e `MovimentacaoEstoque` e o `PecaListResponse`. O que vem da V13 é contrato; o DDL ainda não existe.

```mermaid
erDiagram
  pecas ||--o{ movimentacoes_estoque : "peca_id (fk_mov_peca)"
  ordens_servico |o--o{ movimentacoes_estoque : "ordem_id (fk_mov_ordem, anulável)"
  usuarios ||--o{ movimentacoes_estoque : "usuario_id (fk_mov_usuario, V13)"
  pecas ||--o{ ordens_servico_pecas : "peca_id (F19)"
  pecas {
    BIGINT_UNSIGNED id PK
    VARCHAR_150 nome "V10, ai_ci"
    VARCHAR_50 codigo "UNIQUE uq_pecas_codigo, ai_ci"
    DECIMAL_10_2 custo "fora da API de lista"
    DECIMAL_10_2 preco_venda
    INT quantidade_estoque "saldo, >= 0 pela V13"
    INT estoque_minimo ">= 0 pela V13"
    BOOLEAN ativo "sem uso na Sprint 03"
  }
  movimentacoes_estoque {
    BIGINT_UNSIGNED id PK
    BIGINT_UNSIGNED peca_id FK
    BIGINT_UNSIGNED ordem_id FK "NULL"
    VARCHAR_10 tipo "ENTRADA, SAIDA, AJUSTE"
    VARCHAR_255 motivo "NOT NULL pela V13"
    INT quantidade "V13, delta com sinal"
    TIMESTAMP data_movimento "V13, UTC"
    BIGINT_UNSIGNED usuario_id FK "V13"
  }
```

#### `pecas`

| Coluna | Tipo MySQL | Origem | Constraint | Entidade `Peca` | Na `PecaListResponse` | Dono |
|---|---|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED AUTO_INCREMENT` | V2 | PK | `Long id` | `id` | — |
| `nome` | `VARCHAR(150) NOT NULL`, `utf8mb4_0900_ai_ci` | V10 | `ck_pecas_nome_preenchido`, `ck_pecas_nome_sem_espaco_nas_pontas` | `String nome` (`length = 150`) | `nome` | F17 |
| `codigo` | `VARCHAR(50) NOT NULL`, `utf8mb4_0900_ai_ci` (V10) | V2 | `uq_pecas_codigo` (V2); `ck_pecas_codigo_sem_espaco_nas_pontas` (V13) | `String codigo` (`length = 50, unique = true`) | `codigo` | F14 grava; F15 não altera |
| `custo` | `DECIMAL(10,2) NOT NULL` | V2 | `CHECK (custo >= 0)` (V13) | `BigDecimal custo` | **não sai** (ADR-034) | F14 |
| `preco_venda` | `DECIMAL(10,2) NOT NULL` | V2 | `CHECK (preco_venda >= 0)` (V13) | `BigDecimal precoVenda` | `precoVenda` | F14 |
| `quantidade_estoque` | `INT NOT NULL DEFAULT 0` | V2 | `ck_pecas_quantidade_nao_negativa` (V13) | `int quantidadeEstoque` | `quantidadeEstoque` | F14 (inicial), F16 (saldo) |
| `estoque_minimo` | `INT NOT NULL DEFAULT 0` | V2 | `CHECK (estoque_minimo >= 0)` (V13) | `int estoqueMinimo` | `estoqueMinimo` | F14 |
| `ativo` | `BOOLEAN NOT NULL DEFAULT TRUE` | V2 | — | `boolean ativo` | **não sai** (ADR-034) | ninguém na Sprint 03 |
| `categoria`, `fabricante`, `unidade` | a definir | V13, só se o formulário do F27 pedir | — | — | não (a lista não lê) | F14 |
| **`estoque_baixo`** | **não existe** | nenhuma | — | **nenhum campo** | `estoqueBaixo`, calculado no service | ADR-035 |

#### `movimentacoes_estoque`

| Coluna | Tipo MySQL | Origem | Constraint | Entidade `MovimentacaoEstoque` | Dono |
|---|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED AUTO_INCREMENT` | V2 | PK | `Long id` | — |
| `peca_id` | `BIGINT UNSIGNED NOT NULL` | V2 | `fk_mov_peca` | `Peca peca` (`LAZY`) | — |
| `ordem_id` | `BIGINT UNSIGNED NULL` | V2 | `fk_mov_ordem`, sem `ON DELETE` | `OrdemServico ordem` (`LAZY`) | F19 usa |
| `tipo` | `VARCHAR(10) NOT NULL` | V2 | `ck_mov_tipo` | `TipoMovimentacao tipo` (`EnumType.STRING`, ADR-006) | — |
| `motivo` | `VARCHAR(255)`, vira `NOT NULL` | V2 → V13 | `CHECK (CHAR_LENGTH(TRIM(motivo)) > 0)` (V13) | `String motivo` (`nullable = false` na V13) | F14 |
| `quantidade` | `INT NOT NULL`, delta com sinal | V13 | `CHECK` de sinal por `tipo` | `int quantidade` | F14 |
| `data_movimento` | `TIMESTAMP NOT NULL` | V13 | — | `OffsetDateTime dataMovimento` (ADR-039, regra 3); `Instant` no DTO | F14 |
| `usuario_id` | `BIGINT UNSIGNED NOT NULL` (mesmo tipo de `usuarios.id`, V1) | V13 | `fk_mov_usuario`, sem `ON DELETE` | `Usuario usuario` (`LAZY`) | F14 |
| índice | `idx_mov_peca_data (peca_id, data_movimento, id)` | V13 | — | — | F14 |

O saldo `pecas.quantidade_estoque` é **guardado** e `estoqueBaixo` **não**, e isso é de propósito. O saldo é dado de origem: a F16 o atualiza na mesma transação que grava a movimentação, e a invariante `SUM(movimentacoes_estoque.quantidade) = quantidade_estoque` é provada por IT (Confirmação). Recalcular o saldo por `SUM` a cada lista exigiria agregação por linha da página e daria saldo errado para peça criada antes da V13, que não tem `ENTRADA` inicial. `estoqueBaixo` é só uma comparação entre dois valores já gravados; guardá-lo criaria um terceiro valor para dessincronizar.

#### Decisão complementar M: quantidade de estoque inteira

Contexto: a quantidade aparece em quatro colunas: `pecas.quantidade_estoque`, `pecas.estoque_minimo`, `movimentacoes_estoque.quantidade` (V13) e `ordens_servico_pecas.quantidade`. A última entra na coluna gerada `subtotal` (ADR-005). As três que já existem são `INT` na V2. Uma oficina pode vender fluido a granel, como óleo por litro, e a pergunta é se o estoque precisa de fração.

Fatores:

* Q1. Uma unidade de contagem só nas quatro colunas, com `SUM` e comparação de `estoqueBaixo` exatas, sem arredondamento. Medida: o tipo de dado é igual nas quatro (`information_schema.COLUMNS`).
* Q2. Não redefinir a coluna gerada `ordens_servico_pecas.subtotal` nem alterar tipo de coluna da V2. Medida: nenhuma `MODIFY` sobre elas.
* Q3. Representar como a oficina compra e vende. Medida: a resposta da oficina à D10.
* Q4. Validação simples na borda. Medida: uma regra por campo no DTO.

Opções:

* M1. `INT` nas quatro colunas (como está na V2), contando a unidade em que a peça é cadastrada (unidade, frasco ou litro).
* M2. `DECIMAL(10,3)` nas quatro colunas.
* M3. `INT` na menor unidade física (mL, g), com fator de conversão para exibir.

Opção escolhida: **M1**. Ela atende Q1, Q2 e Q4 sem migration e atende Q3 quando a peça é cadastrada na unidade inteira que a oficina vende. Exemplo: "Óleo 5W30 (litro)"; um balde de 20 L entra como `ENTRADA` +20. Só falha se a oficina vender fração dessa unidade, como 0,5 L. Isso é a D10, pergunta nova para a BUSSOLA levar à oficina.

* M1, prós e contras: bom porque não pede migration, não toca a coluna gerada e mantém `EstoqueMinimo` com `int`; ruim porque não registra venda fracionada e depende de o cadastro escolher bem a unidade.
* M2, prós e contras: bom porque registra qualquer fração; ruim porque pede uma migration que muda o tipo de três colunas da V2 e redefine a expressão da coluna gerada `subtotal` (reescreve `ordens_servico_pecas`), troca `int` por `BigDecimal` na entidade, nos DTOs e em `EstoqueMinimo` (com `compareTo`) e exige regra de escala no DTO. Custo do descarte: nenhum hoje; só vale se a D10 for sim.
* M3, prós e contras: bom porque continua inteiro e aceita fração da unidade comercial; ruim porque exige conversão em todo ponto que mostra ou recebe quantidade, torna fácil um erro de mil vezes e põe `estoque_minimo` em mL, que o atendente não entende. Custo do descarte: nenhum.

Regras normativas de M1:

1. `int` primitivo na entidade (as colunas são `NOT NULL`). Nos DTOs de entrada da F14 e da F16, `Integer` com `@NotNull`, para que a ausência responda 400 "obrigatório" e não vire 0 em silêncio.
2. Só número inteiro JSON é aceito. O Jackson 3 converte `2.5` para `2` e `"5"` para `5` por padrão (verificado no ADR-028 para `ano`, no `api.jar` com `tools.jackson.databind` 3.1.7). A F14 e a F16 usam o mesmo mecanismo do ADR-028 (desserializador no campo, sem mexer no `ObjectMapper` global). Se a F14 generalizar `AnoInteiroDeserializer` para um desserializador inteiro de uso comum, isso é refatoração dentro da decisão do ADR-028 e fica registrado no PR.
3. Teto de `999999` (`@Max`) na quantidade inicial, no mínimo e no delta. A F16 soma com `Math.addExact`, para que um estouro de `int` nunca vire saldo negativo em silêncio.
4. Na API, a quantidade é número inteiro JSON (`"quantidadeEstoque": 5`), nunca texto nem decimal. A F17 já segue isso (`int` em `PecaListResponse`).

#### Índice único de `codigo`

* `uq_pecas_codigo UNIQUE (codigo)`, da V2, é a garantia de unicidade. Com a collation `utf8mb4_0900_ai_ci` da V10, a comparação ignora caixa e acento: `FO-100` e `fo-100` colidem com erro 1062 (E9 do ADR-044). A collation é `NO PAD`, então `PF-200` e `PF-200 ` **não** colidem (E10). Fecham essa lacuna o `CHECK` de pontas da V13 e o aparo no DTO da F14.
* O nome do índice fica `uq_pecas_codigo`, da V2, embora a casa use `uk_` desde a V7 (`uk_veiculos_placa`). Renomear seria uma migration só cosmética. Divergência registrada; o handler da F14 reconhece a violação por esse nome.
* Escrita: a F14 não usa `SELECT` prévio como única barreira, porque há corrida entre duas gravações. Ela trata a violação do índice como 409 `PECA_CODIGO_DUPLICADO` (ADR-041), no mesmo padrão do ADR-020 e do ADR-026. A F15 não altera `codigo` (ADR-044), então não chega a esse 409.
* `@Column(unique = true)` em `Peca.codigo` só documenta: com `ddl-auto: validate`, o Hibernate não cria nem confere o índice. A prova é o IT de migration.
* Busca: `codigo LIKE '%termo%'` não usa o índice, e isso é aceito pelo porte (ADR-034). Nenhum índice novo em `nome` nem em `codigo` nesta sprint.

#### `estoqueBaixo`: calculado no service, nunca persistido

Este item registra no modelo o ADR-035, sem decidir nada novo:

* Não existe coluna `estoque_baixo`, nem comum nem gerada. Em `Peca` não há campo, `@Formula`, `@Transient` nem método com esse nome. Nenhum DTO de entrada tem o campo: o valor nunca vem do cliente.
* O valor é calculado a cada leitura em `service.EstoqueMinimo.atingido(quantidadeEstoque, estoqueMinimo)` e passado pronto a `PecaMapper.toListResponse(peca, estoqueBaixo)`. A ponta da F17 já faz assim (`PecaService.java:61`, lido em 2026-11-27). A F16 reaproveita a mesma função para o alerta da movimentação.
* A regra é `quantidadeEstoque <= estoqueMinimo` até a D3 ser respondida. Se a oficina disser que "mínimo 0 é sem controle", mudam só `EstoqueMinimo.atingido` (para `estoqueMinimo > 0 && quantidadeEstoque <= estoqueMinimo`), os testes, o critério 10 e o ADR-035, que ainda está proposto e é editado antes do aceite. Nenhuma coluna e nenhuma migration mudam.
* D9 do PRD rev3 (quantidade negativa): até a V13, só um script manual grava valor negativo. Com `<=`, isso dá `true`, que é o lado seguro (alerta). Depois da V13, `ck_pecas_quantidade_nao_negativa` recusa o valor. A F17 não precisa de tratamento a mais.

### Onde o dado pessoal entra, circula e sai (movimentação, F14 e F16)

```mermaid
flowchart LR
  App[App mobile F36] -- "POST /pecas ou /pecas/{id}/movimentacoes, Bearer JWT, HTTPS" --> Ctl[Controller]
  Ctl -- "sub do JWT, nunca o corpo" --> Svc[Service]
  Svc -- "usuario_id (FK)" --> Mov[(movimentacoes_estoque)]
  Usr[(usuarios: nome, email)] -. "join na leitura" .-> Svc
  Svc -- "log: usuarioId, pecaId, tipo, quantidade" --> Log[stdout do contêiner]
  Svc -- "GET histórico: usuario.id e usuario.nome" --> App
```

| Etapa | Dado | Regra |
|---|---|---|
| Entra | `sub` do JWT (id do funcionário) | campo de usuário no corpo é ignorado: o DTO não o tem |
| Armazena | `movimentacoes_estoque.usuario_id` | só a referência. Finalidade: rastrear quem alterou o estoque. Base legal: LGPD art. 7, IX (legítimo interesse, controle interno de estoque). Retenção do histórico: permanente (premissa 9, D1) |
| Circula | nome do usuário, por join, só na resposta do histórico | minimização: `id` e `nome`, sem e-mail; a BUSSOLA confirma no PRD da F16 |
| Log | `usuarioId` | e-mail nunca é logado; se um log futuro precisar, usa a máscara de `security` |
| Sai | só a resposta ao app autenticado | — |

**D5 (recomendação; a pessoa e o VIGIA decidem):** guardar só a referência e **anonimizar** a linha de `usuarios` no desligamento (nome e e-mail trocados por valor fixo com o id), sem excluí-la. Assim o histórico permanente e a eliminação pedida pelos arts. 16 e 18, VI não conflitam: o histórico guarda um id que deixa de identificar alguém. Consequência: a retenção da V1, "anonimizar/remover em até 90 dias", passa a ser só "anonimizar", porque a FK sem `ON DELETE` impede excluir usuário com movimentação. A rotina é a pendência P2 do registro LGPD, fora da Sprint 03.

### Ameaças (STRIDE) do fluxo de movimentação

| Ameaça | Onde | Mitigação | Verificação |
|---|---|---|---|
| Spoofing | autor da movimentação | usuário só do `sub` do JWT; sem campo no DTO | IT com `usuarioId` no corpo, gravando o do token |
| Tampering | saldo negativo por concorrência | lock pessimista na linha da peça (F16, [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md)) e `ck_pecas_quantidade_nao_negativa` | IT com duas saídas simultâneas |
| Tampering | motivo vazio ou só espaços | 400 no DTO e `CHECK` de `motivo` | IT do endpoint e IT de migration |
| Repudiation | negar autoria | `usuario_id NOT NULL` e `data_movimento`; sem endpoint de edição nem estorno | IT de migration e do histórico |
| Information disclosure | e-mail do funcionário no histórico ou no log | só nome na resposta, só `usuarioId` no log | teste de log e asserção das chaves do item (P11 do ADR-040) |
| Information disclosure | dado de cliente digitado no `motivo` | risco já no registro LGPD; orientação na tela | F36 |
| Denial of service | histórico grande | paginação do ADR-040 e `idx_mov_peca_data` | P5 a P7 do ADR-040 no histórico |
| Elevation of privilege | `AJUSTE` por qualquer perfil | aceito: sem distinção de perfil hoje (`CLAUDE.md`); o autor fica registrado | revisitar com permissões (backlog) |
| Tampering | quantidade decimal truncada em silêncio (`2.5` vira `2`) | desserializador inteiro estrito do ADR-028 (regra 2 de M1) | IT da F14 e da F16 com `2.5` e `"5"` respondendo 400 |
| Tampering | código duplicado por caixa, acento ou espaço nas pontas | `uq_pecas_codigo` sob `ai_ci`, `CHECK` de pontas da V13 e aparo no DTO | IT de migration e IT do 409 na F14 |
| Tampering | `estoqueBaixo` enviado pelo cliente | o campo não existe em nenhum DTO de entrada | `grep` da Confirmação |
| Tampering | estouro de `int` vira saldo negativo | `@Max(999999)` e `Math.addExact` (regra 3 de M1) | teste unitário da F16 |

### Consequências

* Bom, porque as duas trilhas têm número e dono por item antes de começar, e nenhuma copia migration da outra.
* Bom, porque a F14 cria numa versão tudo o que a primeira escrita de estoque exige: F15 e F16 ficam sem migration, e a sprint tem no máximo duas migrations além de V9 e V10.
* Bom, porque o dado pessoal do funcionário fica só em `usuarios`, e a D5 se resolve com uma rotina sobre uma tabela.
* Ruim, porque a F14 fica maior (duas tabelas na migration, entidade alterada, primeira gravação de movimentação); o quadro precisa refletir isso.
* Ruim, porque muda uma linha do ADR-044 (proposto): quem ler só o ADR-044 vê a F16 como dona. O ADR-044 precisa citar este ADR no rebase da F17.
* Ruim, porque o delta com sinal exige que a F16 decida como mostrar a `SAIDA` (−4 ou 4 com o tipo).
* Bom, porque colunas, tipos Java, constraints e donos de `pecas` e `movimentacoes_estoque` ficam num lugar só antes de a F14 começar.
* Bom, porque a quantidade inteira não pede migration nem mexe na coluna gerada do ADR-005.
* Ruim, porque a quantidade inteira não registra venda fracionada (0,5 L). Isso depende da D10.
* Ruim, porque o ADR passa a ter uma decisão complementar (M) além da reserva de versões. A divergência está registrada.
* Neutro, porque a regra de número e o processo manual vêm do ADR-044 sem mudança.

### Risco residual

* Se a pessoa reverter a D3, `movimentacoes_estoque` volta para a F16; a V12 da F14 fica só com as constraints de `pecas`.
* Se a leitura literal (F17) prevalecer, a F17 reabre a V10 e o QA dela.
* Se a D5 for "manter nome e e-mail no histórico", este ADR é substituído: uma coluna de cópia exige nova linha no registro LGPD e expurgo no histórico.
* A tabela de reserva é manual: esquecer de reservar só aparece no rebase, e a correção é renomear o arquivo.
* Se a D10 for sim (a oficina vende fração), um novo ADR substitui a decisão M. A migration muda o tipo de quatro colunas e redefine a coluna gerada `subtotal`.
* `data_movimento` em `TIMESTAMP` segue o padrão da casa (`clientes.created_at`, ADR-039), e no MySQL esse tipo vai só até 2038-01-19. O histórico é permanente, então o limite chega para ele. A troca para `DATETIME` é decisão transversal, fora deste ADR; recomendação: tratar antes de 2030.
* Códigos de fornecedor que diferem só por acento colidem pela collation (1062). É improvável em código de peça e é o mesmo risco já aceito no ADR-036.

### Confirmação

* Todo PR com migration: `git diff --diff-filter=M --name-only main...HEAD -- apps/api/src/main/resources/db/migration` vazio; `ls apps/api/src/main/resources/db/migration | grep '^V' | cut -d_ -f1 | sort | uniq -d` vazio; tabela "Reserva de versões Flyway" do `overview.md` alterada no mesmo PR.
* PR da F14: IT de migration (Testcontainers, `mysql:8.4`, do zero) afirma pelo `information_schema` as colunas, a FK `fk_mov_usuario` com `DELETE_RULE` diferente de `CASCADE` e `SET NULL`, os `CHECK`s de `motivo`, de sinal e de `quantidade_estoque`, e o índice; `INSERT` com `quantidade_estoque = -1` e com `motivo = '   '` falha com erro 3819.
* PR da F16: IT afirma `SUM(quantidade) = quantidade_estoque` depois de `ENTRADA`, `SAIDA` e `AJUSTE` na mesma peça.
* PR da F16: nenhuma ocorrência de `email` em DTO, service ou log de movimentação (`git grep -n -i email` nos arquivos de movimentação, salvo comentário).
* Modelo, a qualquer momento: `grep -rni "estoque_baixo" apps/api/src/main/resources/db/migration` vazio; `grep -nE "estoqueBaixo|@Formula|@Transient" apps/api/src/main/java/br/com/mecanicasaojorge/api/entity/Peca.java` vazio; `grep -rl "estoqueBaixo" apps/api/src/main/java/br/com/mecanicasaojorge/api/dto/ | grep Request` vazio.
* PR da F14: o IT de migration afirma `DATA_TYPE = 'int'` em `pecas.quantidade_estoque`, `pecas.estoque_minimo` e `movimentacoes_estoque.quantidade`; afirma `uq_pecas_codigo` com `NON_UNIQUE = 0` em `information_schema.STATISTICS`; e `INSERT` com `codigo = 'fo-100'`, existindo `FO-100`, falha com 1062.
* PR da F14 e da F16: quantidade `2.5`, `"5"` e `1000000` respondem 400 no formato padrão.
* O CARTOGRAFO confere esta tabela na revisão do PRD/ADR da F11, da F14 e da F16.

## Prós e contras das opções

### R1. Manter como está

* Bom, porque não muda nada no ADR-044.
* Ruim, porque a F14 não cumpre a `ENTRADA` inicial da D3 sem migration que pertence à F16.
* Ruim, porque F11, F14 e F16 começam sem número reservado.
* Custo do descarte: nenhum.

### R2. Reserva por trilha, dono pela primeira escrita (escolhida)

* Bom, porque atende G1 a G6 e reduz as migrations novas a V12 e, talvez, V13.
* Neutro, porque usa a regra de número do ADR-044 sem mudança.
* Ruim, porque concentra na F14 a migration de duas tabelas e muda uma linha do ADR-044.

### R3. A F17 cria as colunas de movimentação agora

* Bom, porque o schema de estoque fica pronto antes da F14.
* Ruim, porque a F17 entrega colunas que não usa (G3) e reabre a V10, já provada e em QA.
* Ruim, porque fixa o usuário da movimentação antes de a F14 e a F16 terem PRD.
* Custo do descarte: a F14 escreve a V12, mas é a feature que usa as colunas.

### R4. Faixas fixas por trilha com `outOfOrder`

* Bom, porque nenhuma trilha renomeia arquivo no rebase.
* Ruim, porque bancos diferentes aplicam migrations em ordens diferentes, e erro de dependência só aparece no ambiente errado.
* Ruim, porque abre buracos grandes na numeração citada em ADR e IT.
* Custo do descarte: renomear o prefixo no rebase quando trilhas cruzarem, rotina já prevista no ADR-044.

## Mais informações

* Pendências: a pessoa aceita ou rejeita este ADR junto do ADR-044 e fecha V9 → V10 → V11. A pessoa e o VIGIA fecham a D5 e a linha de `usuario_id` no registro LGPD (escrita no PR da F14). A PRUMO move a migration e a entidade de movimentação para a F14 no quadro. A BUSSOLA confirma no PRD da F16 que o histórico mostra só o nome.
* Pendências da decisão M e do modelo (2026-11-27): a BUSSOLA leva à oficina a **D10** ("Alguma peça é vendida em fração da unidade cadastrada, como meio litro de óleo?"). A F14 escreve e prova o DDL da V13 com os tipos e constraints das tabelas acima. O ESPRESSO da F17 não muda código por causa desta seção: entidade, DTO e cálculo já seguem o modelo.

* Revisitar quando a D3, a D5 ou a D10 mudarem, quando a F11 decidir `descricao` e a unicidade de `nome`, ou se o projeto ligar `outOfOrder`.
* Nenhuma migration de V12 em diante é escrita antes do aceite deste ADR.
