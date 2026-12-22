---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [VIGIA (base legal, retenção e expurgo de usuario_id, 2026-11-27)]
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, PERGAMINHO, ORLA]
---

# Registrar movimentação de estoque como linha imutável, com delta assinado, saldo anterior e saldo posterior e tipo em texto exato

Histórico de status:

* 2026-11-27: proposto (F14, CARTOGRAFO, a pedido do comandante depois da revisão humana de 27/11, 22:27), ramo `docs/f14-cartografo-adr049-050`. DDL provado em `mysql:8.4.13` descartável nesta data.
* 2026-12-22: revisto, continua proposto (F14, CARTOGRAFO, pedido do comandante de registrar a tabela de movimentação e a estratégia de concorrência que a F16 reaproveita). A V13 entrou na `main` pela PR #75 sem os saldos, então a regra 1 passa a ser cumprida por uma **V14** aditiva (PR #88, ramo `feat/f14-saldos-movimentacao-estoque`, 16af699), como a própria regra 1 previa. Acrescentadas a regra 1a (backfill na V14), a seção "Revisão de 2026-12-22" com a evidência da V14 e dois riscos residuais (ano 2038 e V14 em várias instruções). A estratégia de concorrência continua no ADR-047 (lock pessimista), sem ADR novo.

Vínculos: F14 (`POST /api/v1/pecas`, US-CAT-18, 18a, 18c, 18d, 19a; premissas 10, 11 e 12; tarefas 2 e 3), F16 (entrada, saída, ajuste e histórico por peça, herda este modelo sem migration nova) e Sprint 04 (baixa de peça pela OS). **Complementa** o [ADR-050](ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md) (proposto): substitui o bloco `movimentacoes_estoque` da regra 1, a regra 3 (entidade) e os passos 2 e 3 da regra 4 (`registrar`). A transação e a criação continuam no ADR-050. Usa o [ADR-045](ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md) (F14 dona da tabela), o [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) (lock na linha da peça), o ADR-039 (UTC) e o ADR-003 (migration aditiva).

## Contexto e problema

A F14 é a primeira feature a gravar em `movimentacoes_estoque`, e a F16 grava `ENTRADA`, `SAIDA` e `AJUSTE` na mesma tabela uma sprint depois. O ADR-050 guarda só o delta (`quantidade`), e o saldo de cada momento teria de ser recalculado por soma. A F16 precisa encontrar três decisões prontas:

* como o histórico mostra o saldo depois de cada linha;
* o que impede editar ou apagar uma movimentação;
* como garantir que o tipo gravado é exatamente o nome do enum.

Qual modelo de linha a F14 grava, para a F16 só acrescentar rota e regra?

## Evidência

Lida em 2026-11-27 no ramo `feat/f14-pecas-criar` (26eebe9, worktree do ESPRESSO):

* V13 provisória do ramo: `quantidade INT NOT NULL`, `data_movimento`, `usuario_id`, `motivo NOT NULL` e `ck_mov_quantidade_conforme_tipo` com `AJUSTE` livre (aceita 0). Não guarda saldo anterior nem posterior. A V13 **não está na `main`** nem em banco persistente: só roda em Testcontainers.
* `entity.MovimentacaoEstoque` usa `@Getter @Setter @AllArgsConstructor @Builder`, e nenhuma coluna tem `updatable = false`. `MovimentacaoEstoqueRepository extends JpaRepository` e por isso expõe `delete*`, `saveAll` e `deleteAllInBatch`.
* `MovimentacaoEstoqueService.registrar` soma o delta ao saldo com `Math.addExact` e grava a linha.

Executada em 2026-11-27 em `mysql:8.4.13`, num contêiner descartável, pelo cliente `mysql`, sem Flyway e sem a aplicação: V1, V2 e V10 de `feat/f14-pecas-criar`, depois o SQL da regra 1.

| Id | Situação | Resultado |
|---|---|---|
| B1 | Só a V2: `INSERT tipo = 'entrada'` (minúsculo) | **aceito**: o `ck_mov_tipo` da V2 compara pela collation `utf8mb4_0900_ai_ci` da tabela. O Hibernate não conseguiria ler `entrada` com `EnumType.STRING` (suposto, não executado) |
| S1 | Colunas e `CHECK`s depois da regra 1 | `id, peca_id, ordem_id, usuario_id, tipo, quantidade, quantidade_anterior, quantidade_posterior, data_movimento, motivo`, todas `NOT NULL` menos `ordem_id`. `CHECK`s: `ck_mov_motivo_preenchido`, `ck_mov_quantidade_conforme_tipo`, `ck_mov_saldo_encadeado`, `ck_mov_saldos_nao_negativos`, `ck_mov_tipo_exato` |
| S2 | `ENTRADA +10` de 0 para 10, motivo `Estoque inicial` | aceito |
| S3 | `ENTRADA +10` de 0 para 9 | `3819 ck_mov_saldo_encadeado` |
| S4 | `SAIDA -11` de 10 para -1 | `3819 ck_mov_saldos_nao_negativos` |
| S5 | `AJUSTE 0` | `3819 ck_mov_quantidade_conforme_tipo` |
| S6 | `AJUSTE -3` (10 para 7) e `SAIDA -2` (7 para 5) | aceitos; com S2, a cadeia fica 0 → 10 → 7 → 5 |
| S7 | anterior `2147483647`, `+1`, posterior `2147483648` | `1264 Out of range` em `quantidade_posterior` |
| S8 | `tipo = 'entrada'` depois da regra 1 | `3819 ck_mov_tipo_exato` |
| S9 | Variante `CHECK (BINARY tipo IN (...))` | aceita, mas com o aviso `1287 'BINARY expr' is deprecated`. A forma `CAST(tipo AS BINARY)` não gera aviso e também recusa `entrada` |

Não verificado nesta etapa:

* Flyway e Hibernate (`ddl-auto: validate`) sobre as colunas novas.
* O comportamento do `@Immutable` do Hibernate 7 quando uma entidade gerenciada é alterada.
* A leitura de `entrada` pelo Hibernate (B1).

## Revisão de 2026-12-22: V13 na `main`, saldos na V14

### Pedido do comandante e onde cada ponto está decidido

| Ponto pedido | Regra | Onde fica no schema |
|---|---|---|
| `tipo` persistido como STRING | regra 2 (`EnumType.STRING`, `length = 10`) | `tipo VARCHAR` da V2; `ck_mov_tipo_exato` da V14 |
| `quantidadeAnterior` e `quantidadePosterior` | regras 3, 4 e 6 | V14 (`quantidade_anterior`, `quantidade_posterior`, `ck_mov_saldo_encadeado`, `ck_mov_saldos_nao_negativos`) |
| `motivo` | regra 1 e regra 7 (correção cita o `id` corrigido) | `motivo VARCHAR(255) NOT NULL` e `ck_mov_motivo_preenchido` da V13 |
| usuário | regra 1 e seção "Dado pessoal" | `usuario_id NOT NULL` e `fk_mov_usuario` da V13 |
| data | regra 3 (`Clock`, UTC, só exibição; a ordem é o `id`) | `data_movimento TIMESTAMP NOT NULL` da V13 |
| sem `UPDATE` nem `DELETE` | regras 4, 5, 7 e 9 | entidade `@Immutable`; repository só com `save`; `fk_mov_peca` sem `ON DELETE` |
| concorrência no saldo da peça (lock pessimista ou versão) | [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) (lock pessimista; `@Version` descartado, com custo) | nenhuma coluna; `buscarParaAtualizar` no `PecaRepository` chega com a F16 |

### Diferenças entre a regra 1 e o que foi implementado (aceitas)

1. **Arquivo**: em vez de editar a V13, a PR #88 cria a V14. A V13 da `main` não muda (ADR-003).
2. **Nome do `CHECK` por tipo**: a V13 da `main` criou `ck_mov_quantidade_conforme_tipo` com `AJUSTE` livre. A V14 remove esse `CHECK` e cria `ck_mov_quantidade_conforme_tipo_estrito` (`AJUSTE <> 0`). O nome válido daqui em diante é o da V14.
3. **Repartição**: `quantidade`, `data_movimento`, `usuario_id`, `motivo NOT NULL`, `fk_mov_usuario`, `ck_mov_motivo_preenchido` e `idx_mov_peca_data` vêm da V13. `quantidade_anterior`, `quantidade_posterior`, `ck_mov_tipo_exato`, `ck_mov_quantidade_conforme_tipo_estrito`, `ck_mov_saldo_encadeado` e `ck_mov_saldos_nao_negativos` vêm da V14.

### Evidência da V14 (2026-12-22, `mysql:8.4.13`, contêiner descartável, cliente `mysql`, sem Flyway e sem a aplicação)

V1 a V14 lidas da PR #88 (16af699) e aplicadas em ordem; todas aplicaram sem erro em banco vazio.

| Id | Situação | Resultado |
|---|---|---|
| V14-1 | Colunas e restrições | `id, peca_id, ordem_id, usuario_id, tipo, quantidade, quantidade_anterior, quantidade_posterior, data_movimento, motivo`, todas `NOT NULL` menos `ordem_id`. `CHECK`s: `ck_mov_motivo_preenchido`, `ck_mov_quantidade_conforme_tipo_estrito`, `ck_mov_saldo_encadeado`, `ck_mov_saldos_nao_negativos`, `ck_mov_tipo_exato`. Índice `idx_mov_peca_data (peca_id, data_movimento, id)` |
| V14-2 | `ENTRADA +10` de 0 para 10, motivo `Estoque inicial` | aceito |
| V14-3 | `ENTRADA +10` de 0 para 9 | `3819 ck_mov_saldo_encadeado` |
| V14-4 | `tipo = 'entrada'` | `3819 ck_mov_tipo_exato` |
| V14-5 | `AJUSTE 0` | `3819 ck_mov_quantidade_conforme_tipo_estrito` |
| V14-6 | `SAIDA -11` de 10 para -1 | `3819 ck_mov_saldos_nao_negativos` |
| V14-7 | motivo só com espaços | `3819 ck_mov_motivo_preenchido` |
| V14-8 | `data_movimento = '2038-01-19 03:14:08'` (sessão em UTC) | `1292 Incorrect datetime value`: limite do `TIMESTAMP` do MySQL |
| V14-9 | `DELETE` de peça com movimentação | `1451` em `fk_mov_peca` |
| V14-10 | peça com código `abc01` quando já existe `ABC01` | `1062 Duplicate entry for key 'pecas.uq_pecas_codigo'` (ADR-049) |
| V14-11 | V14 da PR #88 sobre tabela com **uma** linha gravada pela V13 da `main` | `3819 ck_mov_saldo_encadeado`: as colunas novas entram com 0 implícito e o `CHECK` recusa. O `ALTER` é atômico: nenhuma coluna nova ficou na tabela |
| V14-12 | Variante com backfill (regra 1a) sobre 3 linhas da V13 em 2 peças (`+10`; `+5`, `+2`) | aplicou; saldos `0→10`, `0→5`, `5→7`; os cinco `CHECK`s presentes; consulta de auditoria da Confirmação devolveu 0 linhas |

Não verificado nesta revisão: Flyway e `ddl-auto: validate` sobre a V14 (ficam no `PecaCriarIT` da PR #88) e criação simultânea pela aplicação (US-CAT-19a, também no IT).

## Fatores de decisão

* K1. Histórico legível: a F16 mostra o saldo antes e depois de cada linha sem soma acumulada nem função de janela. Medida: um `SELECT` por peça, sem agregação.
* K2. Consistência no banco: o MySQL recusa linha com saldo incoerente ou negativo, e não só o Java. Medida: S3, S4 e S5.
* K3. Imutabilidade: a aplicação não tem caminho de `UPDATE` nem de `DELETE` em `movimentacoes_estoque`. Medida: o `git grep` e o teste da Confirmação.
* K4. Tipo exato: o banco aceita só `ENTRADA`, `SAIDA` e `AJUSTE`, em maiúsculas, como `EnumType.STRING` grava. Medida: S8.
* K5. Custo: nenhum trigger, nenhum usuário de banco a mais, nenhuma dependência nova. A F16 não cria migration para o modelo.
* K6. Expurgo por retenção (VIGIA, 5 anos): apagar as linhas mais antigas de uma peça não pode quebrar o saldo das linhas que ficam.

## Opções consideradas

Modelo da linha:

* M1. Manter como está: só o delta; o saldo de cada momento sai por `SUM` acumulada.
* M2. Delta com sinal, mais `quantidade_anterior` e `quantidade_posterior`, com `CHECK` de encadeamento e de não negativo; os dois saldos são calculados no `registrar`.
* M3. Só `quantidade_anterior` e `quantidade_posterior`, sem delta.
* M4. Delta e `quantidade_anterior` gravados; `quantidade_posterior` como coluna gerada `STORED`.

Imutabilidade:

* I1. Só convenção, sem barreira.
* I2. Na aplicação: entidade `@Immutable` sem setters e com colunas `updatable = false`; repository restrito a `save` e leitura; correção sempre por movimentação nova.
* I3. Trigger `BEFORE UPDATE` e `BEFORE DELETE` com `SIGNAL`.
* I4. Usuário de banco da aplicação sem `UPDATE` nem `DELETE` na tabela.

## Resultado da decisão

Opções escolhidas: "M2" com "I2", porque juntas atendem K1 a K6.

* M1 falha em K1 e K6: o histórico precisa de soma acumulada, e expurgar as linhas antigas faz a soma deixar de bater com `pecas.quantidade_estoque`.
* M3 falha em K2: sem delta, o `CHECK` de sinal por tipo vira `posterior > anterior`, e o relatório de saída da Sprint 04 teria de subtrair em toda consulta.
* M4 atende K1 e K2, mas a coluna gerada exige `insertable = false, updatable = false` e uma releitura depois do `INSERT`, porque o Hibernate não conhece o valor. É custo demais para uma soma de uma linha. A coluna gerada continua reservada aos subtotais da OS, onde o briefing a exige.
* I1 falha em K3.
* I3 falha em K5: trigger em migration Flyway exige delimitador próprio. Com log binário ligado, o MySQL ainda pede `log_bin_trust_function_creators` ou o privilégio `SUPER`. A regra sai do Java e dos testes de unidade.
* I4 falha em K5: exige dois usuários de banco (migration e aplicação) e um segredo novo no `.env` e no CI, para uma API de uso interno.

### Regras normativas

1. **DDL**: texto de 2026-11-27: a V13 provisória da F14 ainda não está na `main`, então o ESPRESSO **edita o arquivo V13 do ramo** em vez de criar uma V14. Se a V13 entrar na `main` antes disso, a mudança vira migration nova (ADR-003). **Revisão de 2026-12-22**: a V13 entrou na `main` (PR #75) sem parte do bloco; o restante vai na V14 (PR #88), com a repartição e o nome `ck_mov_quantidade_conforme_tipo_estrito` descritos na seção "Revisão de 2026-12-22". O bloco abaixo continua descrevendo o **estado final** depois da V13 e da V14. O bloco de `movimentacoes_estoque` da regra 1 do ADR-050 passa a ser este:

```sql
ALTER TABLE movimentacoes_estoque
    ADD COLUMN quantidade INT NOT NULL AFTER tipo,
    ADD COLUMN quantidade_anterior INT NOT NULL AFTER quantidade,
    ADD COLUMN quantidade_posterior INT NOT NULL AFTER quantidade_anterior,
    ADD COLUMN data_movimento TIMESTAMP NOT NULL AFTER quantidade_posterior,
    ADD COLUMN usuario_id BIGINT UNSIGNED NOT NULL AFTER ordem_id,
    MODIFY COLUMN motivo VARCHAR(255) NOT NULL,
    DROP CHECK ck_mov_tipo,
    ADD CONSTRAINT ck_mov_tipo_exato CHECK (CAST(tipo AS BINARY) IN ('ENTRADA', 'SAIDA', 'AJUSTE')),
    ADD CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    ADD CONSTRAINT ck_mov_motivo_preenchido CHECK (CHAR_LENGTH(TRIM(motivo)) > 0),
    ADD CONSTRAINT ck_mov_quantidade_conforme_tipo CHECK (
        (tipo = 'ENTRADA' AND quantidade > 0) OR (tipo = 'SAIDA' AND quantidade < 0)
        OR (tipo = 'AJUSTE' AND quantidade <> 0)),
    ADD CONSTRAINT ck_mov_saldo_encadeado CHECK (quantidade_posterior = quantidade_anterior + quantidade),
    ADD CONSTRAINT ck_mov_saldos_nao_negativos CHECK (quantidade_anterior >= 0 AND quantidade_posterior >= 0),
    ADD INDEX idx_mov_peca_data (peca_id, data_movimento, id);
```

   O bloco de `pecas` do ADR-050 não muda. A pré-checagem da regra 2 do ADR-050 continua valendo (tabela vazia).
1a. **Backfill na V14** (2026-12-22): a V14 não pode supor tabela vazia, porque a `main` grava `ENTRADA` "Estoque inicial" desde a PR #75 e qualquer banco de desenvolvimento que criou peça tem linhas sem saldo (V14-11). A V14 da PR #88 passa a ter três instruções, provadas em V14-12:
   1. `ADD COLUMN quantidade_anterior INT NULL` e `quantidade_posterior INT NULL`;
   2. `UPDATE` por `JOIN` com tabela derivada: `anterior = COALESCE(SUM(quantidade) OVER (PARTITION BY peca_id ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0)` e `posterior = anterior + quantidade`;
   3. `MODIFY COLUMN ... INT NOT NULL` nas duas e os `DROP CHECK`/`ADD CONSTRAINT` que a PR #88 já tem.

   Peça que já tinha saldo sem `ENTRADA` (criada por SQL manual antes da V13) fica com a última linha diferente do `quantidade_estoque`; a consulta de auditoria aponta o caso e a correção é um `AJUSTE` (regra 7), nunca `UPDATE`.
2. **Tipo**: `entity.TipoMovimentacao` (`ENTRADA`, `SAIDA`, `AJUSTE`) usa `@Enumerated(EnumType.STRING)` e `length = 10`, nunca `ORDINAL`. O banco aceita só o nome exato (S8). Cada valor novo no enum exige, no mesmo PR, uma migration que troque o `ck_mov_tipo_exato`.
3. **Semântica das colunas**:
   * `quantidade`: delta com sinal (`ENTRADA` > 0, `SAIDA` < 0, `AJUSTE` ≠ 0).
   * `quantidade_anterior`: o `pecas.quantidade_estoque` lido dentro da transação, com a linha da peça gerenciada. Na F14 é a peça recém-inserida. Na F16 e na OS, a peça já vem travada por `buscarParaAtualizar` (ADR-047).
   * `quantidade_posterior`: `quantidade_anterior + quantidade` (`Math.addExact`), igual ao novo `pecas.quantidade_estoque`.
   * Invariantes, por peça:
     * a linha mais recente (maior `id`) tem `quantidade_posterior = pecas.quantidade_estoque`;
     * em ordem de `id`, `quantidade_anterior(n) = quantidade_posterior(n - 1)`. Esta não cabe num `CHECK`: vale pelo lock do ADR-047 e pelo ponto único de gravação.
   * Ordem do histórico: o `id` define a sequência, e `data_movimento` (UTC, do `Clock`) serve só para exibição. Com lock por peça, o `id` cresce na ordem das gravações.
4. **Entidade** `MovimentacaoEstoque`:
   * campos `int quantidadeAnterior` e `int quantidadePosterior`, `nullable = false`;
   * `@org.hibernate.annotations.Immutable` na classe, e `updatable = false` em toda `@Column` e `@JoinColumn`;
   * Lombok só com `@Getter`, `@Builder`, `@NoArgsConstructor(access = PROTECTED)` e `@AllArgsConstructor(access = PRIVATE)`, sem `@Setter`;
   * `toString` não imprime `usuario` nem `peca` (proxy `LAZY`).
5. **Repository**: `MovimentacaoEstoqueRepository extends org.springframework.data.repository.Repository<MovimentacaoEstoque, Long>` e declara só `MovimentacaoEstoque save(MovimentacaoEstoque movimentacao)`. A F16 acrescenta as consultas de leitura do histórico. É proibido declarar `delete*`, `saveAll` ou `@Modifying` nessa interface.
6. **Ponto único de escrita**: `MovimentacaoEstoqueService.registrar` (regra 4 do ADR-050):
   1. calcula `anterior` e `posterior`;
   2. se `posterior < 0`, lança `IllegalStateException` sem gravar nada. A F16 troca essa exceção pela de saldo insuficiente que ela definir, e o `CHECK` de S4 fica como segunda barreira. Na F14 isso não acontece, porque só há `ENTRADA`;
   3. chama `peca.setQuantidadeEstoque(posterior)`;
   4. grava a linha com os dois saldos.
7. **Correção é linha nova**: um lançamento errado se corrige com um `AJUSTE` de sinal contrário, com motivo que cite o `id` corrigido. Nenhuma rota, service ou script da aplicação altera ou apaga linha.
8. **Única exceção à imutabilidade: o expurgo por retenção** (VIGIA, 2026-11-27). Uma rotina fora da API, sob responsabilidade da pessoa, apaga as movimentações com mais de 5 anos, contados do fim do exercício, sempre começando pelas mais antigas de cada peça. A cadeia que sobra continua válida, porque cada linha carrega `quantidade_anterior` (K6). A rotina é backlog, na mesma frente da P2 do registro LGPD, e não entra na F14 nem na F16.
9. **Peça com movimentação não é apagada**: `fk_mov_peca` não tem `ON DELETE` (M7 do ADR-050). O caminho é inativar a peça, fora do escopo da F14.
10. **Quantidade inteira**: `quantidade`, `quantidade_anterior` e `quantidade_posterior` são `INT`, como `pecas.quantidade_estoque`, enquanto a dúvida 1 do PRD (peça fracionada) estiver aberta. Se a resposta for sim, um ADR novo substitui este e troca as cinco colunas (`pecas.quantidade_estoque`, `pecas.estoque_minimo` e as três daqui) para `DECIMAL(10,3)` por migration nova.

### Modelo da linha

```mermaid
erDiagram
  usuarios ||--o{ movimentacoes_estoque : "registra (fk_mov_usuario)"
  pecas ||--o{ movimentacoes_estoque : "tem (fk_mov_peca)"
  ordens_servico |o--o{ movimentacoes_estoque : "origem opcional (Sprint 04)"
  movimentacoes_estoque {
    BIGINT id PK "ordem da cadeia por peca"
    BIGINT peca_id FK
    BIGINT ordem_id FK "NULL ate a Sprint 04"
    BIGINT usuario_id FK "sub do JWT"
    VARCHAR tipo "ENTRADA, SAIDA, AJUSTE exatos"
    INT quantidade "delta com sinal conforme o tipo"
    INT quantidade_anterior "maior ou igual a 0"
    INT quantidade_posterior "anterior + quantidade, maior ou igual a 0"
    TIMESTAMP data_movimento "Clock, UTC"
    VARCHAR motivo "NOT NULL, preenchido"
  }
```

```mermaid
flowchart LR
  A["id 1 ENTRADA +10<br/>0 → 10<br/>Estoque inicial (F14)"] --> B["id 2 AJUSTE -3<br/>10 → 7<br/>Inventario (F16)"] --> C["id 3 SAIDA -2<br/>7 → 5<br/>OS (Sprint 04)"] --> P[("pecas.quantidade_estoque = 5")]
```

### Dado pessoal

A linha guarda `usuario_id` (ADR-050). A decisão foi fechada com o VIGIA em 2026-11-27 e está registrada em `docs/security/lgpd-registro-dados-pessoais.md`:

* **Finalidade**: rastrear quem alterou o estoque (auditoria interna).
* **Base legal**: art. 7, IX (legítimo interesse), com o teste de balanceamento (LIA) registrado no próprio registro LGPD. A movimentação em si, sem o autor, também se apoia no art. 7, II (escrituração fiscal de estoque).
* **Retenção**: a linha fica 5 anos, contados do fim do exercício (regra 8). A identificação do autor segue a linha `usuarios` do registro: depois do desligamento, `ativo = false` e anonimização de nome e e-mail em até 90 dias (P2). O `usuario_id` permanece na movimentação e, com `usuarios` anonimizado, deixa de identificar a pessoa (art. 16, IV).
* **Saída**: nada vai na resposta da F14. A F16 pode mostrar o nome de quem movimentou, nunca o e-mail, com rótulo para usuário anonimizado.

### Ameaças (STRIDE) desta parte

| Ameaça | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering | editar ou apagar movimentação para esconder uma saída | regras 4, 5 e 7; nenhuma rota de alteração | teste de reflexão do repository; IT de imutabilidade |
| Tampering | linha com saldo incoerente gravada por script ou por bug | `ck_mov_saldo_encadeado`, `ck_mov_saldos_nao_negativos` | S3 e S4; IT de migration |
| Tampering | `tipo` em minúsculas gravado por script, quebrando a leitura | `ck_mov_tipo_exato` | S8; IT de migration |
| Repudiation | negar ter feito a movimentação | `usuario_id` e `data_movimento` definidos pelo servidor; linha imutável | IT confere autor e data |
| Information disclosure | autor exposto além do necessário | resposta da F14 sem usuário; F16 mostra só o nome | revisão do PR da F16 |
| Denial of service | estouro de inteiro no saldo | `Math.addExact` e erro `1264` no banco (S7) | `MovimentacaoEstoqueServiceTest` |

### Consequências

* Bom, porque a F16 lista o histórico com o saldo de cada linha num `SELECT` simples, e o expurgo por retenção não quebra o saldo.
* Bom, porque o banco recusa linha incoerente, negativa ou com tipo fora do enum, mesmo vinda de script.
* Bom, porque o código não oferece caminho de alteração nem de exclusão: não existe método para chamar.
* Ruim, porque os dois saldos de cada linha são redundantes com o delta: uma coluna a mais do que o mínimo. O `CHECK` mantém essa redundância coerente.
* Ruim, porque esta tabela deixa de usar `JpaRepository`. Quem precisar de `findAll` ou de paginação declara o método na F16.
* Ruim, porque o `CHECK` de tipo exato exige migration a cada valor novo do enum.
* Neutro, porque o `@Immutable` não impede `UPDATE` por SQL nativo. A proibição de `@Modifying` e o `git grep` da Confirmação cobrem esse caso.

### Risco residual

* A cadeia `anterior(n) = posterior(n - 1)` depende do lock do ADR-047 (F16 e OS). Uma escrita fora do `registrar` ou sem lock pode quebrá-la sem erro do banco. Mitigação: a consulta de auditoria da Confirmação, rodada também no IT da F16.
* Pelo que se supõe (não executado), o `@Immutable` do Hibernate 7 ignora a alteração em vez de falhar: um bug que altere a entidade passaria calado. O IT de imutabilidade mostra que o banco não muda.
* A rotina de expurgo não existe. Até existir, as linhas ficam além dos 5 anos, na mesma situação da P2.
* A dúvida 1 (fracionado) está aberta. Se a resposta mudar, todas as colunas de quantidade mudam por migration nova (regra 10).
* **Ano 2038** (V14-8): `data_movimento` é `TIMESTAMP`, que no MySQL não aceita instante depois de `2038-01-19 03:14:07` UTC. A partir dessa data o `INSERT` da movimentação falha, e com ele a criação de peça com estoque e toda movimentação. O mesmo limite vale para as outras colunas `TIMESTAMP` do schema (`created_at` da V2 e datas da V11), então a troca para `DATETIME` em UTC é decisão transversal, para um ADR próprio. Prazo para decidir: antes de 2033, ou antes se a retenção de 5 anos ou um agendamento passar a gravar datas futuras. Custo estimado da troca: um `MODIFY COLUMN` por coluna, com sessão em UTC (ADR-039).
* A V14 com backfill tem três instruções, e o MySQL não desfaz DDL em transação. Se a segunda ou a terceira falhar, o Flyway marca a V14 como falha com as colunas já criadas, e é preciso `flyway repair` mais conserto manual. Mitigação: o backfill foi provado (V14-12) e o `PecaCriarIT` roda a V14 a cada build.

### Confirmação

* `MovimentacaoEstoqueServiceTest` (`Clock` fixo, repositories simulados):
  * `ENTRADA +5` sobre saldo 0 grava `quantidade = 5`, `quantidadeAnterior = 0` e `quantidadePosterior = 5`, e deixa a peça com 5;
  * `ENTRADA +3` sobre saldo 5 grava de 5 para 8;
  * saldo que ficaria negativo lança `IllegalStateException` sem chamar `save`;
  * `Integer.MAX_VALUE + 1` lança `ArithmeticException`.
* `PecaCriarIT` (Testcontainers `mysql:8.4`, migrations do zero): `quantidadeInicial = 10` deixa uma linha `ENTRADA 10` de 0 para 10, `pecas.quantidade_estoque = 10`, e a consulta de auditoria abaixo devolve 0 linhas.
* IT de imutabilidade:
  1. carregar a movimentação gravada;
  2. chamar `save` com uma cópia montada pelo builder, com o mesmo `id` e outro `motivo`;
  3. dar `flush`;
  4. conferir pelo `JdbcTemplate` que o `motivo` no banco continua o original.
* IT de migration:
  * o `information_schema` tem as colunas de V14-1 e os cinco `CHECK`s com os nomes de V14-1;
  * `INSERT` com `tipo = 'entrada'` falha com 3819;
  * `ck_mov_tipo` e `ck_mov_quantidade_conforme_tipo` não existem mais.
* Revisão da PR #88: a V14 segue a regra 1a (três instruções) e o `PecaCriarIT` aplica as migrations do zero com `ddl-auto: validate`.
* Teste de reflexão:
  * `MovimentacaoEstoqueRepository` não declara nem herda método cujo nome comece com `delete`;
  * a interface não estende `CrudRepository` nem `JpaRepository`;
  * `MovimentacaoEstoque` não tem método `set*` público.
* `git grep -n -i -E "update movimentacoes_estoque|delete from movimentacoes_estoque" -- apps/api/src/main` sem resultado.
* `git grep -n -E "setQuantidadeEstoque|quantidadePosterior[(]" -- apps/api/src/main/java/br/com/mecanicasaojorge/api/service` encontra só `MovimentacaoEstoqueService`.
* Consulta de auditoria, usada no IT da F14 e no da F16 (esperado: 0 linhas):

```sql
SELECT p.id FROM pecas p
JOIN movimentacoes_estoque m
  ON m.id = (SELECT MAX(m2.id) FROM movimentacoes_estoque m2 WHERE m2.peca_id = p.id)
WHERE m.quantidade_posterior <> p.quantidade_estoque
UNION ALL
SELECT m.id FROM movimentacoes_estoque m
JOIN movimentacoes_estoque ant
  ON ant.id = (SELECT MAX(x.id) FROM movimentacoes_estoque x WHERE x.peca_id = m.peca_id AND x.id < m.id)
WHERE m.quantidade_anterior <> ant.quantidade_posterior;
```

## Prós e contras das opções

### M1. Só delta (como está)

* Bom, porque a linha fica mínima e já está implementada.
* Ruim, porque o saldo de cada momento exige soma acumulada, e expurgar linhas antigas desalinha a soma do saldo.
* Custo do descarte: duas colunas `INT` a mais por linha e a edição da V13, que ainda não foi publicada.

### M2. Delta, anterior e posterior com `CHECK` (escolhida)

* Bom, porque cada linha do histórico se explica sozinha e o banco confere a conta.
* Bom, porque o modelo aguenta o expurgo e a baixa pela OS sem consulta nova.
* Ruim, porque guarda informação redundante, e o `registrar` calcula dois valores a mais.

### M3. Só anterior e posterior

* Bom, porque não tem redundância.
* Ruim, porque o relatório de entrada e saída teria de subtrair sempre, e o `CHECK` por tipo fica menos legível.
* Custo do descarte: uma coluna a mais.

### M4. Posterior como coluna gerada

* Bom, porque o banco calcula o posterior e não há como gravá-lo errado.
* Ruim, porque o Hibernate precisa reler a linha e a coluna fica somente leitura no mapeamento, tudo por uma soma trivial.
* Custo do descarte: a garantia passa a vir do `CHECK` em vez da geração. O efeito é o mesmo: linha errada não entra.

### I1. Só convenção

* Bom, porque não custa nada.
* Ruim, porque o `JpaRepository` oferece `delete` a qualquer service.
* Custo do descarte: nenhum.

### I2. Imutável na aplicação (escolhida)

* Bom, porque tira do código o caminho de alteração, de um jeito testável em unidade.
* Ruim, porque SQL manual no banco ainda altera a linha. O `CHECK` limita o estrago, mas não o impede.

### I3. Trigger

* Bom, porque barra também o SQL manual.
* Ruim, porque exige delimitador na migration e privilégio extra com log binário, e fica fora dos testes de unidade.
* Custo do descarte: alteração manual feita por DBA não é barrada. É aceitável para uso interno com um DBA só.

### I4. Privilégio de banco

* Bom, porque é a barreira mais forte.
* Ruim, porque cria um segundo usuário de banco e um segredo novo, e muda README, `.env` e CI.
* Custo do descarte: o mesmo de I3. Revisitar se o sistema virar SaaS.

## Mais informações

* Pendências:
  * aceite da pessoa;
  * ESPRESSO: acrescentar à V14 da PR #88 o backfill da regra 1a e ajustar o Javadoc de `MovimentacaoEstoque` (cita "V2 e V13"; passa a citar a V14);
  * ADR transversal sobre `TIMESTAMP` e o ano 2038 (risco residual);
  * resposta da pessoa dona do produto à dúvida 1 (fracionado);
  * aprovação da pessoa para a retenção de 5 anos e para a rotina de expurgo (P20 do registro LGPD);
  * a F16 define a exceção de saldo insuficiente e o contrato do `AJUSTE` (delta ou contagem; o modelo suporta os dois).
* Revisitar se a dúvida 1 for respondida com sim, se o projeto virar SaaS (I4) ou se surgir a necessidade de corrigir movimentação sem linha nova.
