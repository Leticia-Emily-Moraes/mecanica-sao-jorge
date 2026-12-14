---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Criar peça e a `ENTRADA` de estoque inicial numa transação única, pelo mesmo ponto de gravação de movimentação que a F16 vai usar

Histórico de status:

* 2026-11-27: proposto (F14, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f14-cartografo-adr049-050`. Evidência em `mysql:8.4` nesta data.
* 2026-11-27 (revisão humana das 22:27): ainda proposto, complementado por três decisões.
  * O modelo da linha de `movimentacoes_estoque` passa ao [ADR-053](ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md), que substitui o bloco `movimentacoes_estoque` da regra 1, a regra 3 e os passos 2 e 3 da regra 4: acrescenta `quantidade_anterior` e `quantidade_posterior`, a imutabilidade e o `CHECK` de tipo exato.
  * A regra 8 passa a usar os desserializadores do [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md) no lugar do desserializador do ADR-028. Com isso, `1.5` e `"5"` saem em `erros[]` com o campo (QA-1).
  * Na seção de dado pessoal, a retenção "permanente" de `usuario_id` dá lugar à decisão do VIGIA: 5 anos, contados do fim do exercício, com a LIA registrada em `docs/security/lgpd-registro-dados-pessoais.md`.
  * O texto das regras abaixo fica como estava, para rastreio. Onde houver divergência, valem o ADR-053 e o ADR-054.

Vínculos: F14 (`POST /api/v1/pecas`; US-CAT-18b, US-CAT-19, US-CAT-20a; premissas 3, 4, 8, 10, 11 e 12; D3 do PRD), F16 (movimentação de estoque e histórico, reaproveita o ponto de gravação daqui), F15 (editar peça, não mexe no saldo) e Sprint 04 (baixa de peça pela OS). **Aplica** a migration de `movimentacoes_estoque` reservada para a F14 no [ADR-045](ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md) e a regra 2 do [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) (criação sem lock; `ENTRADA` na mesma transação do `INSERT`). Complementa o [ADR-049](ADR-049-garantir-codigo-de-peca-unico-sem-caixa-e-sem-espaco-nas-pontas-com-uq-pecas-codigo-e-409-no-ponto-unico-de-gravacao.md) (unicidade do código, mesma migration). Usa o ADR-027 (409 a deadlock), o ADR-028 (desserialização estrita de inteiro), o ADR-039 (instantes em UTC) e o ADR-041 (`CodigoErro`). Não muda o ADR-003 nem o ADR-013.

## Contexto e problema

A BUSSOLA respondeu sim à D3 do PRD: criar peça com quantidade inicial maior que zero grava uma `ENTRADA` com motivo "Estoque inicial", e o saldo da peça é a soma das movimentações. A F14 passa a ser a primeira escrita em `movimentacoes_estoque` (ADR-045). A F16, na sprint seguinte, grava `ENTRADA`, `SAIDA` e `AJUSTE` na mesma tabela, com lock (ADR-047).

Dois riscos: peça gravada sem a movimentação (saldo sem origem) e dois lugares do código montando movimentação e alterando saldo, um na F14 e outro na F16. Como gravar peça e `ENTRADA` tudo ou nada, com um só caminho de escrita de estoque que a F16 só estende?

## Evidência

Lida em 2026-11-27 no ramo da F17 (2808e6e, F17 aprovada) e na `origin/main`:

* V2: `movimentacoes_estoque` com `id`, `peca_id NOT NULL`, `ordem_id NULL`, `tipo VARCHAR(10) NOT NULL`, `motivo VARCHAR(255) NULL`, `fk_mov_peca`, `fk_mov_ordem` e `ck_mov_tipo CHECK (tipo IN ('ENTRADA','SAIDA','AJUSTE'))`. **Não tem** `quantidade`, `data_movimento` nem usuário.
* `entity.MovimentacaoEstoque`: `peca` (`LAZY`, `nullable = false`), `ordem` (`LAZY`), `tipo` (`@Enumerated(STRING)`), `motivo`. `entity.TipoMovimentacao`: `ENTRADA`, `SAIDA`, `AJUSTE`. `entity.Peca.quantidadeEstoque` é `int`.
* `AuthService` emite o JWT com `subject = String.valueOf(usuario.getId())`; os controllers passam `jwt.getSubject()` ao service. O `sub` é o id do usuário.
* `config.ClockConfig` expõe `Clock`; `entity.Usuario` e `repository.UsuarioRepository` existem (V1, `usuarios.id BIGINT UNSIGNED`).
* Versões: a `origin/main` vai até a V11. A implementação da F11 (fc27159) já usa a V12 para `servicos` (ADR-048). A reserva V12 da F14 no ADR-045 vira **V13 provisória**: o número final é o maior da `main` mais um, conferido no rebase (regra 1 do ADR-045).

Executada em 2026-11-27, `mysql:8.4` em contêiner descartável (`--default-character-set=utf8mb4`): V1, V2 e V10 do ramo da F17 e depois o SQL normativo da regra 1 abaixo, aplicados pelo cliente `mysql`, sem Flyway e sem a aplicação. O `ROLLBACK` de M2 foi emitido à mão, simulando o que o Spring faz quando uma exceção atravessa o `@Transactional`.

| Id | Situação | Resultado |
|---|---|---|
| M1 | Colunas depois da migration | `id, peca_id, ordem_id, usuario_id, tipo, quantidade, data_movimento, motivo`; `usuario_id`, `quantidade`, `data_movimento` e `motivo` `NOT NULL` |
| M2 | Transação: `INSERT` da peça e `INSERT` de `ENTRADA` com `quantidade = 0`, depois `ROLLBACK` | `ERROR 3819 ck_mov_quantidade_conforme_tipo`; 0 peças depois do `ROLLBACK`; o id 1 foi consumido (a peça seguinte recebeu id 2) |
| M3 | Transação: peça com saldo 5 e `ENTRADA +5 'Estoque inicial'`, `COMMIT` | `quantidade_estoque = 5` e `SUM(quantidade) = 5` |
| M4 | `ENTRADA -2`, `SAIDA +2`, motivo `'   '` | `3819` em `ck_mov_quantidade_conforme_tipo` (2 vezes) e em `ck_mov_motivo_preenchido` |
| M5 | `usuario_id = 999`, `usuario_id NULL`, `motivo NULL` | `1452` em `fk_mov_usuario`; `1048` em `usuario_id`; `1048` em `motivo` |
| M6 | `UPDATE pecas SET quantidade_estoque = -1`; `INSERT` com `custo = -1.00` | `3819` em `ck_pecas_quantidade_nao_negativa` e em `ck_pecas_custo_nao_negativo` |
| M7 | `DELETE` do usuário e da peça que têm movimentação | `1451` em `fk_mov_usuario` e em `fk_mov_peca`; as três FKs da tabela com `DELETE_RULE = NO ACTION` |
| M8 | `SAIDA -1 'Venda'` e `AJUSTE -3 'Inventario'` na mesma peça | aceitas: o modelo de delta com sinal serve à F16 sem nova migration |

Não verificado nesta etapa: Flyway (inclusive o comportamento com falha no meio da migration), Hibernate com `ddl-auto: validate` sobre as colunas novas, rollback real pelo Spring e o IT concorrente pela API.

## Fatores de decisão

* T1. Atomicidade: se a movimentação falhar, nenhuma peça fica gravada. Medida: IT com falha forçada, 0 peças e 0 movimentações.
* T2. Invariante: depois da criação, `quantidade_estoque = SUM(quantidade)` da peça. Medida: consulta no IT.
* T3. Um só ponto que monta movimentação e altera saldo, reaproveitado pela F16 sem cópia. Medida: `git grep` da Confirmação.
* T4. Rastreabilidade: toda movimentação tem `usuario_id` (do `sub`) e `data_movimento` (do `Clock`, UTC).
* T5. Custo: sem evento, sem trigger, sem dependência nova, sem segunda requisição do app.
* T6. Migration aditiva (ADR-003) e que falha alto se a pré-condição não vale.

## Opções consideradas

* P1. Manter como está: gravar `quantidade_estoque = quantidadeInicial` direto na peça, sem movimentação.
* P2. `PecaService.criar` em `@Transactional` grava a peça com saldo 0 e delega a `ENTRADA` a `MovimentacaoEstoqueService.registrar`, com propagação `REQUIRED` (mesma transação).
* P3. `PecaService.criar` monta e grava a `MovimentacaoEstoque` direto pelo repository, sem serviço de movimentação.
* P4. O app faz duas chamadas: `POST /pecas` com saldo 0 e depois o `POST` de movimentação da F16.
* P5. `PecaService` publica um evento `PecaCriada` e um `@TransactionalEventListener` grava a `ENTRADA`.
* P6. Trigger `AFTER INSERT ON pecas` no MySQL grava a `ENTRADA`.

## Resultado da decisão

Opção escolhida: "P2", porque é a única que atende T1 a T6 ao mesmo tempo. A transação do `PecaService` cobre as duas gravações (T1). O `MovimentacaoEstoqueService` passa a ser o único dono da escrita de estoque desde a F14, e a F16 só acrescenta lock e checagem de saldo (T3). O custo é uma classe de serviço a mais.

* P1 falha em T2 e T4: saldo sem origem, sem autor e sem data, e o histórico da F16 não fecha com o saldo.
* P3 falha em T3: a F16 teria de copiar a montagem da movimentação ou refatorar a F14.
* P4 falha em T1 e T5: queda de rede entre as chamadas deixa peça sem estoque, e o app precisa orquestrar.
* P5 falha em T5 e complica T1: com `AFTER_COMMIT` a `ENTRADA` sai da transação; com `BEFORE_COMMIT` é só uma chamada indireta.
* P6 falha em T3 e T4: regra fora do Java, sem `Clock` testável e sem o usuário do JWT.

### Regras normativas

1. **Migration**: arquivo provisório `apps/api/src/main/resources/db/migration/V13__completar_pecas_e_movimentacoes_estoque_para_criacao_de_peca.sql`, uma só migration da F14 com o DDL deste ADR e do ADR-049. O número final é conferido no rebase (ADR-045 regra 1). Conteúdo normativo, provado em M1 a M8 e em C1 a C6 do ADR-049:

```sql
UPDATE pecas SET codigo = TRIM(codigo) WHERE CHAR_LENGTH(codigo) <> CHAR_LENGTH(TRIM(codigo));
UPDATE pecas SET nome = TRIM(nome) WHERE CHAR_LENGTH(nome) <> CHAR_LENGTH(TRIM(nome));
ALTER TABLE pecas
    ADD CONSTRAINT ck_pecas_codigo_preenchido CHECK (CHAR_LENGTH(TRIM(codigo)) > 0),
    ADD CONSTRAINT ck_pecas_codigo_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(codigo) = CHAR_LENGTH(TRIM(codigo))),
    ADD CONSTRAINT ck_pecas_nome_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome))),
    ADD CONSTRAINT ck_pecas_custo_nao_negativo CHECK (custo >= 0),
    ADD CONSTRAINT ck_pecas_preco_venda_nao_negativo CHECK (preco_venda >= 0),
    ADD CONSTRAINT ck_pecas_estoque_minimo_nao_negativo CHECK (estoque_minimo >= 0),
    ADD CONSTRAINT ck_pecas_quantidade_nao_negativa CHECK (quantidade_estoque >= 0);
ALTER TABLE movimentacoes_estoque
    ADD COLUMN quantidade INT NOT NULL AFTER tipo,
    ADD COLUMN data_movimento TIMESTAMP NOT NULL AFTER quantidade,
    ADD COLUMN usuario_id BIGINT UNSIGNED NOT NULL AFTER ordem_id,
    MODIFY COLUMN motivo VARCHAR(255) NOT NULL,
    ADD CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    ADD CONSTRAINT ck_mov_motivo_preenchido CHECK (CHAR_LENGTH(TRIM(motivo)) > 0),
    ADD CONSTRAINT ck_mov_quantidade_conforme_tipo CHECK (
        (tipo = 'ENTRADA' AND quantidade > 0) OR (tipo = 'SAIDA' AND quantidade < 0) OR tipo = 'AJUSTE'),
    ADD INDEX idx_mov_peca_data (peca_id, data_movimento, id);
```

2. **Pré-condição da migration**: `movimentacoes_estoque` vazia. Com linhas, a migration **falha de propósito** pelo `NOT NULL` de `usuario_id` e `quantidade` (decisão pedida pelo ADR-045: falhar, não preencher com autor inventado). Antes do deploy num banco persistente, rodar e esperar 0 linhas em cada consulta:
   * `SELECT COUNT(*) FROM movimentacoes_estoque;` (esperado 0)
   * `SELECT TRIM(codigo), COUNT(*) FROM pecas GROUP BY TRIM(codigo) HAVING COUNT(*) > 1;` (vazio; senão o `UPDATE` falha com 1062, ADR-049)
   * `SELECT COUNT(*) FROM pecas WHERE custo < 0 OR preco_venda < 0 OR estoque_minimo < 0 OR quantidade_estoque < 0 OR CHAR_LENGTH(TRIM(codigo)) = 0;` (esperado 0)
   No MySQL o DDL faz commit implícito: se a migration falhar no meio, os `UPDATE`s já ficaram gravados e o Flyway marca a versão como falha. A correção é manual (`flyway repair` depois de acertar o dado). Por isso a pré-checagem é obrigatória fora de banco descartável.
3. **Entidade**: `MovimentacaoEstoque` ganha `int quantidade` (`nullable = false`), `Instant dataMovimento` (`data_movimento`, `nullable = false`, UTC pelo ADR-039) e `Usuario usuario` (`@ManyToOne(fetch = LAZY, optional = false)`, `@JoinColumn(name = "usuario_id", nullable = false)`); `motivo` passa a `nullable = false`. `Peca` não ganha campo. `TipoMovimentacao` não muda.
4. **Ponto único de escrita de estoque**: `service.MovimentacaoEstoqueService.registrar(Peca peca, TipoMovimentacao tipo, int quantidade, String motivo, Long usuarioId)`, `@Transactional` com propagação `REQUIRED`. Ele:
   1. confere o sinal pelo tipo (`ENTRADA` maior que 0, `SAIDA` menor que 0, `AJUSTE` diferente de 0) e lança `IllegalArgumentException` se errado (o `CHECK` do banco é a segunda barreira);
   2. calcula o saldo novo = `peca.getQuantidadeEstoque() + quantidade` com `Math.addExact` e chama `peca.setQuantidadeEstoque`;
   3. grava a movimentação com `dataMovimento = Instant.now(clock)`, `usuario = usuarioRepository.getReferenceById(usuarioId)` e `ordem = null`;
   4. devolve a movimentação gravada.
   A `Peca` recebida já está gerenciada pela transação. Na F14 ela é a recém-gravada e dispensa lock (ADR-047 regra 2). Na F16 e na baixa da OS, quem chama trava antes com `buscarParaAtualizar` (ADR-047), e o `registrar` ganha a checagem de saldo negativo (fora do escopo da F14, porque `ENTRADA` só soma).
5. **Criação**: `PecaService.criar(PecaRequest request, String usuarioId)` em `@Transactional`:
   1. `existsByCodigo` e `gravar` com `saveAndFlush` (ADR-049), com `quantidadeEstoque = 0` e `ativo = true`;
   2. se `quantidadeInicial > 0`, `movimentacaoEstoqueService.registrar(peca, ENTRADA, quantidadeInicial, MOTIVO_ESTOQUE_INICIAL, Long.valueOf(usuarioId))`, com `MOTIVO_ESTOQUE_INICIAL = "Estoque inicial"`;
   3. se `quantidadeInicial = 0`, nenhuma movimentação (premissa da D3);
   4. devolve `PecaResponse` com `quantidadeEstoque` igual ao saldo depois do passo 2.
6. **Sem captura no meio**: `PecaService.criar` não captura exceção vinda de `registrar`. Com `REQUIRED`, uma exceção que atravessa o proxy interno marca a transação como rollback-only; capturá-la e seguir resulta em `UnexpectedRollbackException` (500). Qualquer falha desfaz peça e movimentação (T1, M2).
7. **Usuário**: o `usuarioId` vem só do `sub` do JWT, nunca do corpo. `PecaRequest` não tem campo de usuário, saldo, id, data nem `ativo`; campo desconhecido no JSON é ignorado pelo Jackson (padrão do Spring Boot, sem configuração em contrário no projeto) e nunca chega à entidade porque o mapper parte do record.
8. **Entrada numérica**: `quantidadeInicial` e `estoqueMinimo` são `Integer` com `@NotNull @PositiveOrZero` e o desserializador estrito do ADR-028 (recusa `1.5`, `"5"` e `true` com 400 no campo). Valor acima de `Integer.MAX_VALUE` falha na desserialização com 400. `custo` e `precoVenda` são `BigDecimal` com `@NotNull`, `@Positive` e `@Digits(integer = 8, fraction = 2)`, como os valores da F11. O banco aceita 0 (`CHECK >= 0`); a API é mais restrita.
9. **Concorrência**: sem lock na criação. Duas criações com o mesmo código: a segunda espera o índice e recebe 409 `PECA_CODIGO_DUPLICADO` com rollback da sua peça e da sua `ENTRADA` (C6 do ADR-049). Deadlock ou espera de lock vira 409 `GRAVACAO_SIMULTANEA` (ADR-027).
10. **Resposta**: 201 com `Location: /api/v1/pecas/{id}` e `PecaResponse` (`id`, `nome`, `codigo`, `custo`, `precoVenda`, `quantidadeEstoque`, `estoqueMinimo`, `ativo`, `estoqueBaixo`). Sem usuário e sem movimentação no corpo.
11. **Log**: `pecas.criar pecaId={} usuarioId={} quantidadeInicial={}` e, dentro de `registrar`, `estoque.movimentar pecaId={} tipo={} quantidade={} usuarioId={}`. A F16 herda a segunda linha. Nunca nome, e-mail ou token.

### Fluxo da transação

```mermaid
sequenceDiagram
  participant Ctl as PecaController
  participant Svc as PecaService (@Transactional)
  participant Mov as MovimentacaoEstoqueService (REQUIRED)
  participant PR as PecaRepository
  participant MR as MovimentacaoEstoqueRepository
  participant UR as UsuarioRepository
  participant DB as MySQL
  Ctl->>Svc: criar(request, jwt.sub)
  Note over Svc,DB: BEGIN
  Svc->>PR: existsByCodigo / saveAndFlush(peca, saldo 0) (ADR-049)
  PR->>DB: INSERT pecas
  alt quantidadeInicial > 0
    Svc->>Mov: registrar(peca, ENTRADA, +q, "Estoque inicial", usuarioId)
    Mov->>Mov: confere sinal; saldo = 0 + q (Math.addExact)
    Mov->>UR: getReferenceById(usuarioId)
    Mov->>MR: save(movimentacao com data do Clock)
    MR->>DB: INSERT movimentacoes_estoque
  end
  Note over Svc,DB: flush; UPDATE pecas.quantidade_estoque = q; COMMIT
  Svc-->>Ctl: PecaResponse
  Ctl-->>Ctl: 201 + Location
  Note over Svc,DB: qualquer exceção antes do COMMIT: ROLLBACK de tudo (M2)
```

### Modelo de dados depois da migration

```mermaid
erDiagram
  usuarios ||--o{ movimentacoes_estoque : "registra (fk_mov_usuario, sem ON DELETE)"
  pecas ||--o{ movimentacoes_estoque : "tem (fk_mov_peca)"
  ordens_servico |o--o{ movimentacoes_estoque : "origem opcional (fk_mov_ordem, Sprint 04)"
  pecas {
    BIGINT id PK
    VARCHAR codigo UK "uq_pecas_codigo, ai_ci, sem pontas"
    INT quantidade_estoque "= SUM(movimentacoes.quantidade), >= 0"
  }
  movimentacoes_estoque {
    BIGINT id PK
    BIGINT peca_id FK
    BIGINT ordem_id FK "NULL na F14"
    BIGINT usuario_id FK "sub do JWT"
    VARCHAR tipo "ENTRADA, SAIDA, AJUSTE"
    INT quantidade "delta com sinal conforme o tipo"
    TIMESTAMP data_movimento "Clock, UTC"
    VARCHAR motivo "NOT NULL, preenchido"
  }
```

### Dado pessoal: onde entra, circula e sai

A F14 passa a gravar uma referência a pessoa: o id de quem criou a peça. Por isso a seção "Dado pessoal: não aplicável" do PRD da F14 deixa de valer e precisa ser revista (premissa 12).

| Etapa | Onde | O que | Tratamento |
|---|---|---|---|
| Entra | `sub` do JWT | id do usuário autenticado | nunca do corpo (regra 7) |
| Circula | `PecaService` e `MovimentacaoEstoqueService` | `Long usuarioId` | sem nome, e-mail nem token; log só com o id |
| Armazena | `movimentacoes_estoque.usuario_id` | só a referência; nome e e-mail ficam em `usuarios` | finalidade: rastrear quem alterou o estoque; base legal: LGPD art. 7, IX (legítimo interesse, controle interno de estoque); retenção: 5 anos contados do fim do exercício, com expurgo fora da API (ADR-053, regra 8; revisão de 27/11 com o VIGIA, que substitui o "permanente" da primeira versão) |
| Sai | resposta 201 | nada do usuário | `PecaResponse` sem usuário |
| Sai depois | histórico da F16 | nome de quem movimentou | decisão do ADR-045; fora da F14 |

Consequência LGPD: `fk_mov_usuario` sem `ON DELETE` impede apagar usuário com movimentação (M7). O pedido de eliminação do titular vira anonimização em `usuarios` (nome e e-mail), mantendo a linha. É a D5, aberta com a pessoa e o VIGIA desde o ADR-045. A linha de `usuario_id` no `docs/security/lgpd-registro-dados-pessoais.md` é escrita no PR da F14.

### Ameaças (STRIDE)

| Ameaça | Onde | Mitigação | Verificação |
|---|---|---|---|
| Spoofing | chamar a rota sem token ou com token inválido | `SecurityConfig` existente: 401 antes do controller | IT sem token e com token expirado: 401, nada gravado |
| Tampering | enviar `usuarioId`, `quantidadeEstoque`, `id` ou `ativo` no JSON | o record não tem esses campos; usuário só do `sub`; saldo só por `registrar` | IT com esses campos no corpo: ignorados, autor = `sub`, saldo = `quantidadeInicial` |
| Tampering | quantidade fracionada, texto, negativa ou que estoura `int` | ADR-028 e `@PositiveOrZero`; `Math.addExact`; `CHECK`s de M4 e M6 | testes do DTO e IT de 400 com o campo |
| Repudiation | negar ter criado a peça ou o estoque inicial | `usuario_id NOT NULL` e `data_movimento` do servidor; sem rota de edição nem exclusão de movimentação | IT confere `usuario_id` e `data_movimento` com `Clock` fixo |
| Information disclosure | SQL, valor ou dado do usuário no erro ou no log | causa do 1062 e do 1452 descartada; resposta sem usuário; log só com ids | asserção do corpo e captura de log |
| Denial of service | muitas criações para inflar a tabela | rota autenticada, uso interno; `@Size` nos textos | fora de escopo (sem limite de taxa no projeto) |
| Elevation of privilege | `FUNCIONARIO` criar peça | sem distinção de perfil por decisão do projeto (CLAUDE.md, seção Segurança) | revisar quando houver permissão por perfil |

### Consequências

* Bom, porque peça e estoque inicial são tudo ou nada (M2) e o saldo nasce igual à soma das movimentações (M3).
* Bom, porque a F16 recebe pronto o `registrar` e as colunas; só acrescenta lock, checagem de saldo e rota (M8 mostra `SAIDA` e `AJUSTE` aceitas sem nova migration).
* Bom, porque `setQuantidadeEstoque` passa a ter um só chamador em produção, o que aperta a Confirmação do ADR-047.
* Ruim, porque `PecaService` depende de `MovimentacaoEstoqueService`: uma classe de serviço a mais já na F14, antes da tela de movimentação existir.
* Ruim, porque usuário com movimentação não pode ser apagado (M7); a eliminação vira anonimização (D5).
* Ruim, porque a migration falha de propósito se `movimentacoes_estoque` tiver linha, e no MySQL a falha no meio exige reparo manual (regra 2).
* Neutro, porque rollback consome id de `AUTO_INCREMENT` (M2): ids podem pular.

### Risco residual

* Token válido de usuário que deixou de existir em `usuarios`: o `INSERT` da movimentação falha com 1452 em `fk_mov_usuario`, a transação é desfeita e a resposta é 500. Hoje não há rota que apague usuário e a FK impede apagar quem já movimentou. Revisitar quando houver desativação de usuário (checar `ativo` no filtro do JWT).
* Peça criada com `quantidadeInicial = 0` não tem movimentação: o histórico da F16 começa vazio e o saldo 0 não tem origem registrada. Aceito pela D3.
* Se um teste ou uma feature futura alterar `quantidade_estoque` fora de `registrar`, a invariante quebra em silêncio. Mitigação: o `git grep` da Confirmação no CI de revisão.
* Dúvida 1 do PRD (quantidade fracionada, por exemplo litro de óleo) segue aberta com a BUSSOLA. Se a resposta for sim, `quantidade` e `quantidade_estoque` mudam de `INT` para `DECIMAL` por migration nova e este ADR é substituído.

### Confirmação

* `MovimentacaoEstoqueServiceTest` (repositories simulados, `Clock` fixo): `ENTRADA +5` sobre saldo 0 deixa saldo 5, grava `quantidade = 5`, `usuario` com o id do `sub`, `dataMovimento` do `Clock` e motivo `Estoque inicial`; `ENTRADA 0` e `ENTRADA -1` lançam `IllegalArgumentException` sem gravar; soma que estoura `int` lança `ArithmeticException`.
* `PecaServiceTest`: `quantidadeInicial = 0` não chama `registrar`; `quantidadeInicial = 3` chama `registrar(peca, ENTRADA, 3, "Estoque inicial", id)` uma vez, depois do `saveAndFlush`.
* `PecaCriacaoIT` (Testcontainers `mysql:8.4`, migrations do zero, `Clock` fixo):
  * POST com `quantidadeInicial = 7` dá 201, `Location` com o id, `quantidadeEstoque = 7`, uma linha `ENTRADA 7 'Estoque inicial'` com `usuario_id` do token e `data_movimento` do `Clock`, e `quantidade_estoque = SUM(quantidade)`;
  * POST com `quantidadeInicial = 0` dá 201 e 0 movimentações;
  * com `@MockitoSpyBean` no `MovimentacaoEstoqueRepository` lançando exceção no `save`, a resposta é 500 e ficam 0 peças e 0 movimentações (T1);
  * corpo com `usuarioId`, `quantidadeEstoque` e `ativo = false` é ignorado nesses campos.
* IT de migration: colunas e `CHECK`s de M1, M4, M5 e M6; as três FKs com `DELETE_RULE = NO ACTION`.
* `git grep -n "setQuantidadeEstoque" -- apps/api/src/main` mostra só `MovimentacaoEstoqueService`; `git grep -n -E "movimentacaoEstoqueRepository[.]save" -- apps/api/src/main` mostra só `MovimentacaoEstoqueService`.
* Revisão do PR da F14 pelo CARTOGRAFO e pelo VIGIA: linha de `usuario_id` escrita no registro LGPD e seção de dado pessoal do PRD revista.

## Prós e contras das opções

### P1. Manter como está (saldo direto, sem movimentação)

* Bom, porque é o menor código e não precisa de migration de movimentação na F14.
* Ruim, porque o saldo nasce sem origem, autor e data, e o histórico da F16 não fecha com o saldo.
* Custo do descarte: a F14 carrega a migration e a classe de movimentação uma sprint antes.

### P2. `PecaService` transacional delegando a `MovimentacaoEstoqueService.registrar` (escolhida)

* Bom, porque é tudo ou nada com o `@Transactional` comum e um só dono da escrita de estoque.
* Bom, porque a F16 estende em vez de copiar.
* Ruim, porque acopla `PecaService` ao serviço de movimentação e exige não capturar exceção no meio (regra 6).

### P3. `PecaService` grava a movimentação direto

* Bom, porque evita uma classe na F14.
* Ruim, porque a F16 duplica a montagem (sinal, saldo, `Clock`, usuário) ou refatora a F14.
* Custo do descarte: uma classe a mais agora.

### P4. Duas chamadas do app

* Bom, porque cada rota fica simples.
* Ruim, porque falha entre as chamadas deixa peça sem estoque e a F14 passaria a depender da F16.
* Custo do descarte: nenhum.

### P5. Evento de domínio com listener

* Bom, porque desacopla `PecaService` do estoque.
* Ruim, porque esconde o fluxo e, com `AFTER_COMMIT`, perde a atomicidade.
* Custo do descarte: abrimos mão de desacoplar; aceitável no porte do projeto.

### P6. Trigger no banco

* Bom, porque garante a `ENTRADA` mesmo por script.
* Ruim, porque a regra sai do Java, não usa o `Clock` nem o `sub`, e testes unitários não a enxergam.
* Custo do descarte: nenhum.

## Mais informações

* Pendências: aceite da pessoa; BUSSOLA responde a dúvida 1 (quantidade fracionada) e revisa a seção de dado pessoal do PRD da F14; VIGIA e a pessoa fecham a D5; PRUMO registra a ordem de merge (F11 com V12 antes da F14 com V13) e a dependência de `CodigoErro`.
* Revisitar se a dúvida 1 for respondida com sim, se surgir desativação de usuário, ou quando a F16 acrescentar lock e checagem de saldo ao `registrar` (atualizar este ADR por um novo que o complemente, sem editar este depois de aceito).
