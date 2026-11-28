---
status: aceito
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Garantir nome de serviço único entre ativos e inativos com o índice `uk_servicos_nome` sobre a collation `utf8mb4_0900_ai_ci` e 409 no ponto único de gravação

Histórico de status:

* 2026-11-27: proposto (F11, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f11-cartografo-adr048-unicidade-nome-servico`, a partir de `docs/f05a-cartografo-adr047-lock-estoque` (c358ef4). Evidência em `mysql:8.4` (8.4.13) nesta data.
* 2026-11-27: **aceito** pela pessoa dona do produto na revisão humana de 27/11 (22:23) da F11 ("Aceitar o ADR-048"). Status gravado pelo CARTOGRAFO no ramo `docs/f11-cartografo-adr048-aceite-e-integracao`, sem mudar o texto da decisão. Aplicação de regras já previstas no texto, registrada aqui e não na decisão: (a) o número da migration é **V12**, pela regra 1 do ADR-045 e pela regra de número do ADR-044 (a F11 entra na `main` antes da F14, que passa a V13); (b) a dúvida 1 fecha em "todos", confirmada pela BUSSOLA em 27/11, que ajusta o texto da F12; (c) a dúvida 3 (mão de obra zero) segue com a pessoa e não muda este ADR (ver "Contrato de API — Serviços criar (F11)" no `overview.md`); (d) o 400 e o 409 seguem o [ADR-051](ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md), e o limite da regra 3 é contado como no [ADR-052](ADR-052-contar-o-tamanho-de-texto-da-api-em-unidades-utf-16.md); (e) a ordem de integração na `main` está no `overview.md`, seção "Ordem de integração dos ADR-041 a 052 na main". A partir daqui o ADR é imutável: mudar a decisão exige ADR novo que o substitua.

Vínculos: F11 (`POST /api/v1/servicos`, US-CAT-06 a US-CAT-09, premissas 2, 3 e 4, dúvidas 1 e 4), F12 (editar, ativar e inativar: herda a regra) e F36 (tela de cadastro, consome o 409). **Aplica** a regra 5 do [ADR-042](ADR-042-comparar-nome-de-servico-pela-collation-ai-ci-com-aparo-das-pontas-na-escrita-e-na-busca.md) (aceito), que deixou para a F11 o `UNIQUE (nome)` se a resposta fosse "único". **Realoca** o `CHECK` de pontas da migration normativa do ADR-042 para a migration desta feature (ver "Divergências registradas"). Segue o padrão do [ADR-020](ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md) e do [ADR-026](ADR-026-garantir-email-unico-por-indice-na-v8-com-409-no-ponto-unico-de-gravacao.md) (índice no banco, 409 no ponto único de gravação), o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (deadlock e espera de lock) e o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (código `SERVICO_NOME_DUPLICADO`). Usa a reserva V13 do [ADR-045](ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md) (proposto). Não muda o ADR-003, o ADR-005 nem o ADR-017.

## Contexto e problema

A F11 cria serviço e exige que `Troca de oleo`, `Troca de óleo` e `TROCA DE ÓLEO ` sejam o mesmo serviço (premissa 2), contra ativos e inativos (premissa 3), com a garantia no banco para que duas criações simultâneas não gravem duas linhas (US-CAT-08A). A pergunta do comandante: unicidade por coluna normalizada ou pela collation? E como deixar barata a troca, se a F12 restringir a regra só a ativos, como o texto atual dela diz?

Dois fatos do repositório mudam o ponto de partida do ADR-042:

1. A V9 que está na `origin/main` (merge da #53) **não tem** `ck_servicos_nome_sem_espaco_nas_pontas`. O commit que a acrescenta (7436ad6) está só na pilha do CARTOGRAFO, fora da `main`. Como a V9 da `main` já foi aplicada, o ADR-003 proíbe reescrevê-la.
2. `exception.CodigoErro` (ADR-041, aceito) não existe em nenhum ramo (`git log --all -- '*CodigoErro.java'` vazio).

## Evidência

Lida em 2026-11-27 com `git show origin/main:...`:

* V2: `servicos` tem `id`, `valor_padrao_mao_obra DECIMAL(10,2) NOT NULL`, `tempo_estimado_horas DECIMAL(5,2) NULL` e `ativo BOOLEAN NOT NULL DEFAULT TRUE`. A V9 acrescenta `nome VARCHAR(150) NOT NULL`, `ck_servicos_nome_preenchido` e a collation `utf8mb4_0900_ai_ci` na tabela inteira. **Nenhuma coluna falta** para a F11: falta só a unicidade.
* `entity.Servico` já mapeia as quatro colunas e `nome` (`length = 150`). `ddl-auto: validate` continua passando sem mudar a entidade, porque índice e `CHECK` não são validados pelo Hibernate.
* Nenhum endpoint grava em `servicos` antes da F11. Linhas só podem vir de script manual.

Executada em 2026-11-27, `mysql:8.4` (8.4.13) em contêiner descartável, cliente com `--default-character-set=utf8mb4`. V1, V2 e V9 extraídas da `origin/main` e aplicadas pelo cliente `mysql`, depois a migration normativa abaixo. Não foi por Flyway nem pela aplicação.

| Id | Situação | Resultado |
|---|---|---|
| E1 | Migration sobre 4 linhas (`Troca de Óleo`, `Alinhamento` com espaço final, `Freio` inativo, `Calço`) | aplicou; `Alinhamento` ficou aparado; `uk_servicos_nome` (`NON_UNIQUE = 0`) e os dois `CHECK` presentes em `information_schema` |
| E2 | `INSERT 'troca de oleo'` | 1062, `Duplicate entry ... for key 'servicos.uk_servicos_nome'` |
| E3 | `INSERT 'FREIO'` contra `Freio` **inativo** | 1062 |
| E4 | `INSERT 'alinhamento'` contra a linha aparada pela migration | 1062 |
| E5 | `INSERT 'Novo '` | 3819, `ck_servicos_nome_sem_espaco_nas_pontas` |
| E6 | `INSERT 'Calco'` contra `Calço` | 1062 (`ç` = `c` na collation) |
| E7 | `INSERT 'Troca  de óleo'` (espaço interno duplo) | aceito: é outro nome (regra 6 do ADR-042) |
| E8 | `INSERT` de 100 × `ç` (multibyte) | aceito; `key_len` do índice = 602 bytes, abaixo do limite de 3072 do InnoDB |
| E9 | `SELECT COUNT(*) ... WHERE nome = 'TROCA DE OLEO'` | 1; `EXPLAIN`: `type const`, `key uk_servicos_nome`, `Using index` |
| E10 | Banco com `Câmbio` e `cambio ` antes da migration | pré-checagem contou 1 grupo repetido; a migration falhou com 1062; nem o índice nem o `CHECK` foram criados (o `ALTER` é atômico); o `UPDATE` de aparo ficou gravado e é idempotente |
| E11 | Sessão A: `INSERT 'Balanceamento'` em transação aberta por 3 s; sessão B, 1 s depois: `INSERT 'BALANCEAMENTO'` em autocommit | B esperou o lock de A (~2 s) e recebeu 1062 depois do `COMMIT` de A; 1 linha no fim |
| E12 | Inserção recusada | consome valor do `AUTO_INCREMENT` (ids pularam de 4 para 9) |
| A1 | Alternativa "só ativos": `UNIQUE INDEX uk_servicos_nome_ativo ((CASE WHEN ativo THEN nome END))` | criado; `freio` ativo aceito com `Freio` inativo; `FREIO` ativo contra `freio` ativo, 1062; `oleo` contra `Óleo`, 1062; dois `Freio` inativos aceitos |
| A2 | Mesma alternativa: reativar o `Freio` inativo com `freio` ativo existente | 1062 no `UPDATE` |
| A3 | Mesma alternativa: `EXPLAIN SELECT ... WHERE nome = 'freio'` | `type ALL`, sem índice: a consulta `nome = ?` não usa o índice funcional |

Não verificado: o caminho Flyway e Hibernate (fica no IT da F11), o nome da restrição extraído pelo Hibernate da mensagem 1062 neste índice (o mesmo extrator já funciona para `uk_clientes_cpf` e `uk_clientes_email`) e o estado de qualquer banco persistente fora do CI.

## Fatores de decisão

* U1. Igualdade: `Troca de óleo`, `troca de oleo`, `TROCA DE ÓLEO` e o mesmo nome cercado de espaço (U+0020, tabulação, NBSP) colidem. Medida: 1062 ou 409 em 4 de 4.
* U2. Concorrência: duas criações simultâneas com nomes equivalentes deixam exatamente 1 linha, e a segunda falha com erro identificável pelo nome da restrição. Medida: E11 e o IT de duas threads.
* U3. Mesma comparação no service e no banco (premissa 4), sem normalização em Java. Medida: a consulta do service é `nome = ?`, usa o índice (`EXPLAIN const`) e não tem `lower`, `upper` nem `COLLATE`.
* U4. Escopo: ativos e inativos (premissa 3). Medida: E3. E custo de trocar para "só ativos" se a F12 pedir, contado em arquivos.
* U5. Custo: nenhuma coluna nova, nenhuma dependência nova, uma migration, entidade sem mudança.
* U6. A migration só toca `servicos` e é aditiva (ADR-003).

## Opções consideradas

* O1. Manter como está: sem índice, só checagem no service.
* O2. `UNIQUE (nome)` na coluna que já tem `utf8mb4_0900_ai_ci`, contra todas as linhas, com as pontas aparadas no DTO e barradas por `CHECK`.
* O3. Coluna normalizada `nome_normalizado` (sem acento, minúscula, aparada) calculada em Java a cada escrita, com `UNIQUE`.
* O4. Índice funcional único só de ativos: `UNIQUE ((CASE WHEN ativo THEN nome END))`.
* O5. Índice funcional único com `TRIM`: `UNIQUE ((CAST(TRIM(nome) AS CHAR(150)) COLLATE utf8mb4_0900_ai_ci))`, sem `CHECK` de pontas.

## Resultado da decisão

Opção escolhida: "O2", porque é a única que atende U1 a U6 juntos. A collation já é a comparação da busca (ADR-017, ADR-042), então o índice e a consulta do service comparam do mesmo jeito sem código novo (E2 a E6, E9). O1 falha em U2: a checagem sozinha deixa passar duas criações simultâneas. O3 falha em U3 e U5 (é a C3 do ADR-017 e a N4 do ADR-042, já descartadas). O4 falha em U4: contraria a premissa 3, e a consulta `nome = ?` não usa o índice (A3). O5 falha em U3: a consulta do service teria de repetir a expressão do índice, e o nome continuaria gravado com espaço (falha F2 e F4 do ADR-042).

### Regras normativas

1. **Índice**: `uk_servicos_nome UNIQUE (nome)`, sobre todas as linhas, ativas e inativas. Acento e caixa vêm da collation da coluna (V9). Nenhum índice funcional, nenhuma coluna derivada.
2. **Pontas**: `ServicoRequest` apara `nome` com `dto.AparoUnicode.aparar` no construtor compacto do record, antes da Bean Validation (regra 4 do ADR-042). O banco barra U+0020 nas pontas com `ck_servicos_nome_sem_espaco_nas_pontas`, criado pela migration desta feature.
3. **Limite**: `@NotBlank` e `@Size(max = 100)` sobre o valor aparado (PRD da F11). A coluna continua `VARCHAR(150)`, sem migration: a folga não custa nada e não muda o contrato. Ver "Divergências registradas".
4. **Checagem no service**: `ServicoRepository.existsByNome(String nome)`, consulta derivada sem `IgnoreCase` (que geraria `upper()`). Se `true`, lança `ServicoNomeDuplicadoException` antes de gravar.
5. **Ponto único de gravação**: `ServicoService.gravar` chama `saveAndFlush` dentro de `try`, como `ClienteService.gravar`. `DataIntegrityViolationException` cuja restrição (achada na cadeia de causas por `ConstraintViolationException.getConstraintName()`, em minúsculas) termina em `uk_servicos_nome` vira `ServicoNomeDuplicadoException`. Qualquer outra é relançada. A causa nunca é propagada, porque a mensagem 1062 traz o valor (E2).
6. **Exceção e corpo**: `exception.ServicoNomeDuplicadoException extends ConflitoException`, com `CodigoErro.SERVICO_NOME_DUPLICADO` e `erros[0] = {campo: "nome", chave: "servico.form.nome.duplicado"}`. Status 409 pelo `handleConflito` existente. A constante entra no `CodigoErro` com os quatro passos da regra 8 do ADR-041.
7. **Deadlock e espera de lock**: `PessimisticLockingFailureException` (inclui `CannotAcquireLockException`, erro 1205) responde 409 `GRAVACAO_SIMULTANEA`, sem nova tentativa (ADR-027). Em E11 a segunda inserção esperou e recebeu 1062, não 1205; o 1205 só aparece se a primeira transação segurar o lock além de `innodb_lock_wait_timeout`.
8. **Log**: `servicos.criar servicoId={}` no sucesso e `servicos.criar.conflito campo=nome` no 409. Nunca o nome (premissa 7).
9. **F12 herda a regra**: renomear para o nome de outro serviço, ativo ou inativo, responde 409 com o mesmo código. Ativar nunca conflita, porque o nome já é único entre todos.

### Migration normativa

Arquivo provisório `apps/api/src/main/resources/db/migration/V13__adicionar_indice_unico_e_check_de_pontas_em_nome_de_servicos.sql` (reserva V13 do ADR-045). O número definitivo é o maior da `main` + 1, conferido no rebase (ADR-044, ADR-045 regra 1): se a F11 entrar antes da F14, vira V12. Muda só o prefixo e o `target` do IT de migration.

```sql
-- F11 / ADR-048: nome de servico unico entre ativos e inativos, sem caixa, acento e espaco nas pontas.
-- Aditiva (ADR-003). Igualdade pela collation utf8mb4_0900_ai_ci da V9 (ADR-042, NO PAD). As pontas
-- sao aparadas aqui e barradas pelo CHECK dali em diante (ADR-042 regra 4; a V9 da main nao tem o CHECK).
-- Falha com 1062 se houver nome equivalente repetido: rodar a pre-checagem do ADR-048 antes.
UPDATE servicos SET nome = TRIM(nome) WHERE CHAR_LENGTH(nome) <> CHAR_LENGTH(TRIM(nome));
ALTER TABLE servicos
    ADD CONSTRAINT ck_servicos_nome_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome))),
    ADD CONSTRAINT uk_servicos_nome UNIQUE (nome);
```

* O `UPDATE` vem antes porque o `CHECK` não é criado com linha violando (prova do ADR-042). Ele não esvazia nome: `ck_servicos_nome_preenchido` já garante `TRIM(nome)` não vazio.
* `CHECK` e `UNIQUE` no mesmo `ALTER`: ou entram os dois, ou nenhum (E10).
* Sem `CHECK` de valor positivo em `valor_padrao_mao_obra` nem `NOT NULL` em `tempo_estimado_horas`: a dúvida 3 (serviço sem mão de obra) está aberta, e gravar a regra no schema obrigaria migration para desfazê-la. A defesa é a Bean Validation do DTO. Linhas antigas com `tempo_estimado_horas` nulo continuam válidas na leitura.
* Sem `descricao`: a F11 não a pede. A parte condicional da reserva V13 para `descricao` é liberada (ADR-045 regra 2).

**Pré-checagem** em qualquer banco persistente antes do deploy (`mysql --default-character-set=utf8mb4`), sem mostrar valores:

```sql
SELECT COUNT(*) AS grupos_repetidos
FROM (SELECT TRIM(nome) FROM servicos GROUP BY TRIM(nome) HAVING COUNT(*) > 1) x;
```

Resultado diferente de 0: alguém da oficina escolhe o nome que fica e renomeia os outros antes do deploy. Não há renomeação automática na migration: mudar em silêncio o nome que a pessoa digitou é pior do que parar o deploy, e o volume esperado é zero, porque nenhum endpoint gravou em `servicos` até a F11. Se a migration falhar, o Flyway marca a versão como falha: corrigir os dados, `flyway repair` e subir de novo (o `UPDATE` é idempotente).

### Fluxo da criação

```mermaid
sequenceDiagram
  participant App as App mobile (F36)
  participant Ctl as ServicoController
  participant Dto as ServicoRequest
  participant Svc as ServicoService
  participant Repo as ServicoRepository
  participant DB as servicos (utf8mb4_0900_ai_ci)
  App->>Ctl: POST /api/v1/servicos (Bearer JWT)
  Ctl->>Dto: desserializa; construtor apara nome (AparoUnicode)
  Dto-->>Ctl: Bean Validation (400 VALIDACAO_CAMPO se inválido)
  Ctl->>Svc: criar(request)
  Svc->>Repo: existsByNome(nome)
  Repo->>DB: SELECT ... WHERE nome = ? (uk_servicos_nome, const)
  alt já existe (ativo ou inativo)
    Svc-->>Ctl: ServicoNomeDuplicadoException
    Ctl-->>App: 409 SERVICO_NOME_DUPLICADO, erros[0].campo = nome
  else livre
    Svc->>Repo: saveAndFlush(ativo = true)
    Repo->>DB: INSERT
    alt corrida perdida: 1062 em uk_servicos_nome
      Svc-->>Ctl: ServicoNomeDuplicadoException
      Ctl-->>App: 409 SERVICO_NOME_DUPLICADO
    else gravou
      Ctl-->>App: 201 + Location /api/v1/servicos/{id}
    end
  end
```

### Se a F12 restringir a regra só a ativos

A premissa 3 é decisão da pessoa, registrada no PRD da F11. A F12 diz hoje o contrário (dúvida 1). A recomendação é ajustar a F12 para "todos". Se prevalecer "só ativos", o caminho é um ADR novo que substitui este, com o custo medido em A1 a A3:

* Migration nova: `ALTER TABLE servicos DROP INDEX uk_servicos_nome, ADD UNIQUE INDEX uk_servicos_nome_ativo ((CASE WHEN ativo THEN nome END));`. Remover índice não é aditivo no sentido do ADR-003 e precisa ser justificado no ADR que substituir este.
* Service: a consulta passa a `existsByNomeAndAtivoTrue`, que não usa o índice funcional (A3). Com o catálogo de uma oficina, a varredura é irrelevante, mas a premissa 4 deixa de valer ao pé da letra: consulta e índice passam a ser expressões diferentes com o mesmo resultado.
* A tradução do 1062 passa a olhar `uk_servicos_nome_ativo`.
* F12: ativar passa a poder responder 409 (A2), e a tela precisa de mensagem própria.
* Listagem (F05a) e seleção na OS (F19) passam a mostrar dois serviços com o mesmo nome, um deles inativo.

Ordem de grandeza: 1 migration, 2 métodos, 1 caso novo de erro na F12 e na F36, e os testes de unicidade. Sem coluna nova nem mudança de entidade.

### Divergências registradas

1. **`CHECK` de pontas fora da V9.** O ADR-042 manda o `CHECK` na V9. A V9 da `main` entrou sem ele, e o ADR-003 proíbe reescrevê-la. O `CHECK`, com o mesmo nome e a mesma expressão, entra na migration da F11, a primeira a gravar `servicos.nome`. A decisão do ADR-042 não muda; muda o arquivo. Consequência para quem integrar a pilha do CARTOGRAFO na `main`: o diff de 7436ad6 na V9 **não** pode ir para a `main` (checksum diferente da V9 aplicada, e o `CHECK` duplicado faria esta migration falhar com 3822).
2. **Limite de 100 e não 150.** A regra 4 do ADR-042 cita `@Size(max = 150)`, o tamanho da coluna. O PRD da F11 fixa 1 a 100 depois do aparo. Vale o PRD; a coluna fica com 150. O aparo antes da validação, que é a decisão do ADR-042, não muda.
3. **Premissa 3 do PRD da F11** diz que o MySQL não tem índice único condicional. Tem um equivalente: o índice funcional de A1. A premissa continua válida como decisão de produto (o nome do inativo não volta a ser usado, reativa-se o antigo), mas o motivo técnico não é impedimento.

### Consequências

* Bom, porque a unicidade usa a mesma comparação da busca: o que a busca mostra como igual, o cadastro recusa como duplicado.
* Bom, porque a garantia é do banco (E11), e o service só antecipa o caso comum com uma consulta que usa o índice (E9).
* Bom, porque a entidade e a coluna não mudam, e a migration tem duas instruções.
* Bom, porque o `CHECK` de pontas aceito no ADR-042 chega à `main`.
* Ruim, porque `Calço` e `Calco`, `ß` e `ss` colidem (E6). Esperado para "sem acento", mas pode surpreender.
* Ruim, porque o nome de um serviço inativo fica preso: para usá-lo de novo, reativa-se o antigo (premissa 3).
* Ruim, porque espaço interno repetido (`Troca  de óleo`) e caractere invisível (U+200B) criam serviços que parecem iguais (E7).
* Ruim, porque a migration pode falhar num banco com nome repetido, e a correção é manual (E10).
* Neutro, porque inserção recusada consome id do `AUTO_INCREMENT` (E12). Ninguém lê o id como sequência.

### Risco residual

* Homóglifo (letra cirílica no lugar da latina) passa como nome diferente. Aceito: só usuário autenticado grava e o uso é interno.
* NBSP nas pontas vindo de script manual passa pelo `CHECK` (só U+0020, provado no ADR-042) e cria um nome que o índice vê como diferente. A defesa contra ele é só a da API.
* Se a extração do nome da restrição pelo Hibernate falhar para este índice, a corrida perdida vira 500. Mitigação: o IT de duas threads (US-CAT-08A) cobre exatamente esse caminho.
* Implementar exige trazer para o ramo da F11 o `CodigoErro` do ADR-041, que ainda não existe em nenhum ramo.

### Modelo de ameaça do fluxo (STRIDE, só o que muda)

| Ameaça | Onde | Controle |
|---|---|---|
| Tampering: duplicata por variação de acento, caixa ou pontas | `POST /servicos` | collation da coluna, aparo no DTO, `uk_servicos_nome`, `CHECK` de pontas |
| Tampering: duas criações simultâneas | `servicos` | `uk_servicos_nome` com tradução para 409 (E11) |
| Tampering: `ativo: false` no corpo | `ServicoRequest` | o DTO não tem o campo; o service grava `ativo = true` (premissa 5) |
| Information disclosure: valor duplicado na mensagem 1062 | `ServicoService.gravar` | exceção de domínio sem causa; mensagem e `codigo` fixos (ADR-020, ADR-041) |
| Information disclosure: 409 revela que o nome existe | resposta | dado de catálogo, não pessoal; o `GET` já mostra o mesmo nome a qualquer autenticado |
| DoS: nome longo | `ServicoRequest` | `@Size(max = 100)` e coluna `VARCHAR(150)` |
| Elevation: qualquer perfil cria serviço | `SecurityConfig` | aceito: ADMIN e FUNCIONARIO sem distinção (CLAUDE.md); sem token, 401 |

Dado pessoal: nenhum entra por esta decisão. `servicos.nome` é catálogo da oficina. O log da operação leva só o id do serviço (premissa 7). Não há finalidade, base legal nem prazo de retenção a registrar.

### Confirmação

* IT de migration da F11 (`ServicoNomeMigrationIT` ou equivalente): `uk_servicos_nome` em `information_schema.STATISTICS` com `NON_UNIQUE = 0` sobre `nome`; `ck_servicos_nome_sem_espaco_nas_pontas` em `CHECK_CONSTRAINTS`; `INSERT` por JDBC de `troca de oleo` depois de `Troca de Óleo` falha por violação de `uk_servicos_nome`.
* IT de criação: US-CAT-08 com o serviço semeado **inativo** (`Troca de oleo`) e o POST com `Troca de óleo`; US-CAT-08A com duas threads soltas por `CountDownLatch`, status `{201, 409}`, nenhum 500 e `COUNT(*) = 1`.
* Teste unitário do `ServicoService`: `DataIntegrityViolationException` com restrição `uk_servicos_nome` vira `ServicoNomeDuplicadoException`; com outra restrição, é relançada.
* Teste do `ServicoRequest`: nome com NBSP no início e tabulação no fim fica `Freio`; nome só de NBSP é 400 no campo `nome`.
* Revisão: `git grep -n -E "existsByNomeIgnoreCase|lower\(|upper\(|COLLATE" -- apps/api/src/main/java` não acha nada em consulta de `servicos`.
* `CodigoErroTest` congela `SERVICO_NOME_DUPLICADO`; `/v3/api-docs` lista o valor no enum de `ErrorResponse.codigo`.
* A tabela **Decisões** e a reserva de versões do `overview.md` trazem este ADR e a V13.

## Prós e contras das opções

### O1. Manter como está (só checagem no service)

* Bom, porque não exige migration.
* Ruim, porque duas criações simultâneas passam pela checagem e gravam duas linhas (falha U2 e US-CAT-08A).
* Ruim, porque script manual grava duplicata sem nenhuma barreira.
* Custo do descarte: uma migration de duas instruções.

### O2. `UNIQUE (nome)` na collation `ai_ci`, todas as linhas (escolhida)

* Bom, porque reaproveita a collation da V9 e o aparo do ADR-042, sem coluna nem código de normalização.
* Bom, porque a consulta do service usa o próprio índice (E9).
* Ruim, porque prende o nome de serviço inativo (premissa 3) e iguala `ç` a `c` (E6).
* Ruim, porque a migration falha se já houver repetido (E10), e a correção é manual.

### O3. Coluna normalizada mantida em Java

* Bom, porque permite qualquer regra de igualdade (espaço interno, homóglifo).
* Ruim, porque duplica o nome, toda gravação precisa mantê-la, e script manual a deixa errada.
* Ruim, porque a normalização em Java pode divergir da collation da busca, contra a premissa 4 (falha U3).
* Ruim, porque exige coluna, índice e campo na entidade (falha U5).
* Custo do descarte: se a pessoa pedir igualdade mais forte que a collation, esta opção volta em ADR novo.

### O4. Índice funcional único só de ativos

* Bom, porque é a forma provada (A1) de ter unicidade condicional no MySQL, e libera o nome do inativo.
* Ruim, porque contraria a premissa 3 (falha U4).
* Ruim, porque a consulta `nome = ?` não usa o índice (A3), e a checagem do service vira outra expressão.
* Ruim, porque ativar passa a poder dar 409 (A2) e a lista mostra nomes repetidos.
* Custo do descarte: nenhum hoje. É o caminho documentado acima se a F12 prevalecer.

### O5. Índice funcional único com `TRIM`

* Bom, porque barra espaço U+0020 nas pontas sem depender do aparo do DTO (provado no ADR-042).
* Ruim, porque o nome continua gravado com espaço, a lista mostra e ordena errado, e `TRIM` não remove NBSP.
* Ruim, porque a consulta do service teria de repetir a expressão para usar o índice (falha U3).
* Custo do descarte: nenhum. O `CHECK` de pontas cobre o mesmo caso com o nome gravado limpo.

## Mais informações

* Aceite: o ESPRESSO só escreve a migration e o código depois do aceite deste ADR. O ADR-045, que reserva a V13, continua proposto; se for rejeitado, vale a regra de número do ADR-044 (maior da `main` + 1).
* Base do ramo de implementação: a `origin/main` não tem os ADR-041 a 047, a V9 dela não tem o `CHECK` de pontas, e o `CodigoErro` não existe em lugar nenhum. A ordem de integração (pilha do CARTOGRAFO sobre a `main`, sem o diff de 7436ad6 na V9) é decisão do REGENTE e da PRUMO.
* Pendências com a pessoa e a BUSSOLA: dúvida 1 (F12 "todos" × "só ativos") e dúvida 3 (mão de obra zero; não muda o schema desta decisão).
* Revisitar se a F12 decidir "só ativos", se a pessoa pedir igualdade com espaço interno ou caractere invisível, ou se o catálogo passar a ser multiempresa (o índice teria de incluir a empresa).
