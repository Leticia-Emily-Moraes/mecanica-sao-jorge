---
status: aceito
date: 2026-12-23
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Manter na edição de serviço a unicidade de nome entre ativos e inativos do ADR-048, com 409 `SERVICO_NOME_DUPLICADO`, em vez da regra "só ativos" do card da F12

Histórico de status:

* 2026-12-23: proposto (F12, etapa do CARTOGRAFO, a pedido do comandante), branch `feat/f12-f05c-servicos-editar`, HEAD `3d5dfcb`. Evidência em `mysql:8.4` (8.4.13) nesta data.
* 2026-12-23: **aceito** pela pessoa dona do produto, que escolheu a opção A ("Único entre todos"). O texto da decisão não mudou. O card da F12 foi reescrito conforme a tabela "Ajuste do card da F12", e os casos P3 e P4 da seção Confirmação entraram no `ServicoAtualizarIT`.

Vínculos: F12 (`PUT /api/v1/servicos/{id}`; premissas 4, 6 e 7; US-SRV-ED-02, 04, 05, 06, 09 e 10; tarefas 1, 2, 4 e 8; dúvidas 2 e 4), F11 (`POST /api/v1/servicos`, US-CAT-08), F27 (frame S8 do protótipo), F36 (consome o 409) e F19 (filtro de inativos na seleção da OS). **Reaproveita sem mudar** o [ADR-042](ADR-042-comparar-nome-de-servico-pela-collation-ai-ci-com-aparo-das-pontas-na-escrita-e-na-busca.md) (aceito: *como* comparar) e o [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (aceito: *contra quem* e *onde* garantir). Usa o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (catálogo fechado de códigos), o [ADR-051](ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md) e o [ADR-055](ADR-055-fechar-o-contrato-de-erro-das-escritas-do-catalogo-com-campo-e-chave-em-todo-400.md) (formato do 409, propostos) e o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (lock). Não substitui nenhum ADR. Se a opção B prevalecer, este ADR vai para `rejeitado` e um ADR novo substitui o ADR-048.

## Contexto e problema

O comandante pediu um ADR sobre como a unicidade de nome entre serviços ativos ignora caixa, acento e espaços nas pontas (collation do MySQL ou normalização no service), reaproveitando a decisão da F11. O *como* já está decidido e aceito: a igualdade vem da collation `utf8mb4_0900_ai_ci` da coluna (ADR-042, regras 1 e 5), as pontas são aparadas por `AparoUnicode` no construtor do DTO (ADR-042, regra 4) e o banco garante a unicidade com `uk_servicos_nome` e barra espaço nas pontas com `ck_servicos_nome_sem_espaco_nas_pontas` (ADR-048, V12). Repetir essa decisão seria a terceira cópia das mesmas regras.

O que está em aberto é o *contra quem*. O card da F12 (premissas 4 e 6, US-SRV-ED-02 e US-SRV-ED-05) pede unicidade só entre ativos, com 409 `SERVICO_NOME_EM_USO`. O ADR-048, aceito pela pessoa dona do produto em 27/11, decidiu unicidade entre ativos e inativos, garantida pelo índice, com 409 `SERVICO_NOME_DUPLICADO`. O histórico de aceite dele (item b) registra que a BUSSOLA confirmou "todos" e ajustaria o texto da F12. O texto não foi ajustado. As duas regras não podem valer juntas: com `uk_servicos_nome` no banco, o 200 de US-SRV-ED-05 é impossível (P3), e a pré-condição de US-SRV-ED-02 (um inativo e um ativo com o mesmo nome) não pode existir no banco.

Na edição, qual regra vale e com qual código de erro?

## Evidência

Repositório lido em 2026-12-23 (HEAD `3d5dfcb`):

* O `PUT /api/v1/servicos/{id}` já está na `main` (`88cf5be` e `91888f2`, PR #94) e segue o ADR-048: `dto.ServicoAtualizarRequest` (quatro campos obrigatórios, `ativo` inclusive, nome aparado no construtor, `toString` sem o corpo), `service.ServicoService.atualizar` (404 por `ServicoNaoEncontradoException`, checagem `existsByNomeAndIdNot`, gravação pelo `gravar`, que traduz `uk_servicos_nome` para `ServicoNomeDuplicadoException`) e `controller.ServicoController.atualizar`.
* `repository.ServicoRepository`: `existsByNome` e `existsByNomeAndIdNot`, consultas derivadas sem `IgnoreCase`, `lower`, `upper` nem `COLLATE`.
* `exception.CodigoErro` tem `SERVICO_NOME_DUPLICADO`. `SERVICO_NOME_EM_USO` não aparece em nenhum arquivo do repositório: está só no card.
* `docs/product/F27-prototipo-catalogo-estoque.md:115` (frame S8): "409 `SERVICO_NOME_DUPLICADO` [...] único entre ativos e inativos [...] não pode dizer 'entre serviços ativos'". O protótipo já segue o ADR-048.
* `docs/api/servicos.md:272` publica o 409 com `SERVICO_NOME_DUPLICADO`.
* A coluna `ativo BOOLEAN NOT NULL DEFAULT TRUE` existe desde a V2 (evidência do ADR-048; matriz de reconciliação do `overview.md`). A F12 não precisa de migration para esta regra.

Testes executados em 2026-12-23 (`apps/api/mvnw -f apps/api/pom.xml verify -Dit.test=ServicoNomeMigrationIT,ServicoAtualizarIT`, Testcontainers com MySQL 8.4.13):

* `ServicoNomeMigrationIT`: 1 teste, 0 falhas. Afirma `servicos.nome` `varchar(150)`, `NOT NULL` e collation `utf8mb4_0900_ai_ci`.
* `ServicoAtualizarIT`: 10 testes, 0 falhas.

Prova direta em `mysql:8.4` (8.4.13), contêiner descartável, cliente com `--default-character-set=utf8mb4`, com V1, V2, V9 e V12 do HEAD aplicadas pelo cliente `mysql` (não foi por Flyway nem pela aplicação). Linhas: 1 `Troca de óleo` ativo, 2 `Alinhamento` ativo, 3 `Freio` inativo, 4 `Balanceamento` ativo.

| Id | Situação | Resultado |
|---|---|---|
| P0 | collation e `PAD_ATTRIBUTE` de `servicos.nome` | `utf8mb4_0900_ai_ci`, `NO PAD` |
| P1 | id 2 renomeado para `Troca de oleo` (sem acento) | 1062 em `uk_servicos_nome` |
| P2 | id 2 renomeado para `troca de ÓLEO` | 1062 |
| P3 | id 2 (ativo) renomeado para `FREIO`, nome do id 3 inativo | 1062: com a regra vigente, US-SRV-ED-05 do card responde 409, não 200 |
| P4 | reativar o id 3 (`Freio`) | aceito: reativar nunca conflita, porque o nome já é único entre todos |
| P5 | id 1 salvo com o próprio nome e valor novo | aceito, 1 linha |
| P6 | `EXPLAIN` da consulta de `existsByNomeAndIdNot` (`nome = 'TROCA DE OLEO'`, id diferente de 2) | `type const`, `key uk_servicos_nome`, `Using index` |
| B0 | troca do índice por `UNIQUE INDEX uk_servicos_nome_ativo ((CASE WHEN ativo THEN nome END))` | criado (`DROP INDEX` e `ADD` no mesmo `ALTER`) |
| B1 | ativo id 2 renomeado para `freio` com `Freio` inativo | aceito |
| B2 | ativo id 4 renomeado para `troca de OLEO` com `Troca de óleo` ativo | 1062 em `uk_servicos_nome_ativo`: acento e caixa continuam valendo no índice funcional |
| B3 | reativar `Freio` com `freio` ativo | 1062: com B, reativar passa a poder dar 409 |
| B4 | dois inativos, `freio` e `Freio` | aceito |
| B5 | `EXPLAIN` de `nome = 'freio'`, `ativo` verdadeiro, id diferente de 1 | `type range`, `key PRIMARY`: a consulta não usa o índice funcional |

Não verificado: o caminho Flyway e Hibernate da opção B (só faz sentido se ela for escolhida) e qualquer banco persistente fora do CI.

## Fatores de decisão

* U1. Igualdade: `Troca de óleo`, `Troca de oleo`, `troca de ÓLEO` e o nome cercado de espaço colidem (4 de 4).
* U2. Concorrência: duas gravações simultâneas com nomes equivalentes nunca deixam dois serviços que colidem pela regra; a perdedora recebe 409, nunca 500.
* U3. Coerência entre criar e editar (dúvida 4 do card): `POST` e `PUT` aceitam e recusam o mesmo conjunto de nomes.
* U4. Decisão de produto vigente: respeita o que a pessoa aceitou no ADR-048, ou traz um pedido explícito de mudança.
* U5. Custo: migrations, arquivos de produção, de teste e de documentação alterados, contados.
* U6. ADR-003: migration só aditiva, ou exceção justificada.
* U7. Front: F27 e F36 sem caso novo de erro e sem segundo código para a mesma causa.

## Opções consideradas

* A. Manter o ADR-048 na edição (todos os serviços), como já está na `main`, com 409 `SERVICO_NOME_DUPLICADO`, e ajustar o card da F12.
* B. Substituir o ADR-048 por unicidade só entre ativos, com o índice funcional `uk_servicos_nome_ativo`, na criação e na edição.
* C. Unicidade só entre ativos garantida só no service, sem restrição no banco (premissa 6 do card).
* D. Manter A, mas criar `SERVICO_NOME_EM_USO` como segundo código para o 409 da edição.

## Resultado da decisão

Opção escolhida: "A", porque atende U1 a U7 sem nenhuma linha nova de código de produção para a regra. A igualdade e a garantia já foram provadas (P1 a P6, `ServicoAtualizarIT` 10 de 10). Criar e editar usam o mesmo índice (U3). A decisão aceita da pessoa é respeitada (U4), e o protótipo da F27 já mostra esse 409 (U7). B falha em U5 e U6: exige migration não aditiva (`DROP INDEX`), a consulta deixa de usar índice (B5), o critério US-CAT-08 da F11, já aprovado, se inverte, e a F36 ganha um 409 novo na reativação (B3). C falha em U2 e ainda exige remover `uk_servicos_nome`, sem o que US-SRV-ED-05 continua impossível: carrega o custo de B sem a garantia. D falha em U7 e no ADR-041: dois códigos para a violação do mesmo índice obrigam o front a mapear duas chaves.

A pergunta "collation ou normalização no service" não volta: a resposta é a collation da coluna, já aceita no ADR-042 e no ADR-048. Normalizar em Java foi descartado lá (N4 e O3) e continua descartado pelos mesmos motivos: duplica o nome, pode divergir da busca e não protege gravação por script.

### Regras normativas (aplicam o ADR-042 e o ADR-048 à edição; nada novo no schema)

1. **Comparação**: dois nomes são iguais quando são iguais na collation `utf8mb4_0900_ai_ci` da coluna, depois do aparo por `AparoUnicode` no construtor de `ServicoAtualizarRequest`. Nenhum `lower`, `upper`, `COLLATE`, `IgnoreCase` nem normalização em Java. Nenhuma collation explícita na consulta: a coluna já é `ai_ci` (P0, `ServicoNomeMigrationIT`). Isso fecha a premissa 7 e a tarefa 2 do card.
2. **Escopo**: contra todos os outros serviços, ativos e inativos (ADR-048, regras 1 e 9), excluindo o próprio id com `existsByNomeAndIdNot(nome, id)`. A checagem roda em toda edição, inclusive quando o serviço continua inativo, porque o índice vale para todas as linhas: sem ela, o 409 chegaria só pela tradução do 1062.
3. **Reativar** (`ativo` de `false` para `true`) nunca responde 409 por nome (P4). Responde 409 só se o mesmo `PUT` também mudar o nome para um que já existe.
4. **Garantia**: `uk_servicos_nome` com a tradução do 1062 para `ServicoNomeDuplicadoException` no `ServicoService.gravar` (ADR-048, regra 5). Espera de lock e deadlock respondem 409 `GRAVACAO_SIMULTANEA`, sem nova tentativa (ADR-027).
5. **Código**: 409 `SERVICO_NOME_DUPLICADO`, com `erros[0] = {campo: "nome", chave: "servico.form.nome.duplicado"}`. `SERVICO_NOME_EM_USO` não é criado. O mapeamento para a chave i18n no formato `area.componente.texto` é da F36.
6. **Nome gravado**: aparado nas pontas e com a caixa digitada preservada; o mapper copia o valor do DTO sem transformar.
7. **Log**: só ids, `ativo` e o nome do campo, nunca o nome do serviço nem o corpo. O conflito da edição sai com evento próprio (`servicos.editar.conflito servicoId={} campo=nome usuarioId={}`). Hoje `ServicoService.conflito` registra `servicos.criar.conflito` também na edição, o que confunde quem investiga.

### Ajuste do card da F12 (BUSSOLA, com aceite da pessoa)

| Item do card | Texto atual | Texto proposto |
|---|---|---|
| Escopo, 5º item | Bloqueio de nome duplicado só contra outros serviços ativos | Bloqueio de nome duplicado contra todos os outros serviços, ativos e inativos (ADR-048) |
| Escopo, 6º item, e US-SRV-ED-02, 04, 06 e 09 | `SERVICO_NOME_EM_USO` | `SERVICO_NOME_DUPLICADO` |
| Premissa 4 | compara só contra ativos e só roda quando o serviço termina ativo | compara contra todos os outros serviços, ignora o próprio id e roda em toda edição |
| Premissa 6 | sem restrição no banco; corrida é risco aceito | `uk_servicos_nome` (V12) garante a unicidade; a corrida vira 409, não duplicata |
| Premissa 7 | collation não verificada | verificada: `utf8mb4_0900_ai_ci`, `NO PAD`; sem collation explícita na consulta |
| US-SRV-ED-02 | reativar com nome já usado por ativo responde 409 | Reativar mantendo o nome: Dado um serviço inativo, Quando envio PUT com ativo verdadeiro e o mesmo nome, Então 200 com ativo verdadeiro. A pré-condição antiga não pode existir no banco |
| US-SRV-ED-05 | nome de inativo permitido, 200 | Nome de inativo bloqueado: Dado um serviço inativo `Troca de óleo`, Quando envio PUT em outro serviço ativo com `Troca de óleo`, Então 409 `SERVICO_NOME_DUPLICADO` e o serviço em edição não é alterado |
| Dúvida 2 e tarefa 1 | a coluna de ativo existe? | fechadas: `ativo` existe desde a V2; sem migration para esta regra |
| Dúvida 4 | a F11 aplica a mesma regra? | fechada: sim, F11 e F12 usam o mesmo índice e a mesma forma de consulta |
| Tarefa 4 | consulta entre ativos | `existsByNomeAndIdNot` já existe e atende; não muda |

### Se a pessoa escolher B (custo medido)

* Migration nova (número no rebase; a V15 da matriz do `overview.md` também está reservada para a F12): `ALTER TABLE servicos DROP INDEX uk_servicos_nome, ADD UNIQUE INDEX uk_servicos_nome_ativo ((CASE WHEN ativo THEN nome END));`. Não é aditiva: o ADR que substituir o ADR-048 precisa justificar a exceção ao ADR-003.
* `ServicoRepository`: `existsByNomeAndAtivoTrue` (criar) e `existsByNomeAndAtivoTrueAndIdNot` (editar). A consulta passa a varrer a tabela (B5): irrelevante no catálogo de uma oficina, mas consulta e índice viram expressões diferentes.
* `ServicoService`: checar só quando `request.ativo()` for verdadeiro; `INDICE_NOME` passa a `uk_servicos_nome_ativo`; reativar passa a poder dar 409 (B3).
* F11 já aprovada: o US-CAT-08 (POST contra inativo responde 409) se inverte; mudam `ServicoCriarIT`, `ServicoCriarBordaIT`, `ServicoNomeMigrationIT`, `docs/api/servicos.md`, o frame S8 da F27 e o ADR-048 (substituído).
* Lista (F05a) e seleção na OS (F19) passam a mostrar nomes repetidos, um ativo e outros inativos, ou só inativos (B4).
* Ordem de grandeza: 1 migration não aditiva, 3 métodos, cerca de 5 arquivos de teste, 3 documentos, 1 frame do Figma e 1 caso novo de erro na F36.

### Fluxo da edição

```mermaid
sequenceDiagram
  participant App as App mobile (F36)
  participant Ctl as ServicoController
  participant Dto as ServicoAtualizarRequest
  participant Svc as ServicoService
  participant Repo as ServicoRepository
  participant DB as servicos (utf8mb4_0900_ai_ci, uk_servicos_nome)
  App->>Ctl: PUT /api/v1/servicos/{id} (Bearer JWT)
  Note over Ctl: sem token ou token inválido: 401
  Ctl->>Dto: desserializa; construtor apara nome (AparoUnicode)
  Dto-->>Ctl: Bean Validation (400 por campo)
  Ctl->>Svc: atualizar(id, request)
  Svc->>Repo: findById(id)
  alt não existe
    Svc-->>Ctl: ServicoNaoEncontradoException (404)
  else existe
    Svc->>Repo: existsByNomeAndIdNot(nome, id)
    Repo->>DB: SELECT ... WHERE nome = ? AND id diferente (const)
    alt outro serviço, ativo ou inativo, com nome equivalente
      Svc-->>Ctl: ServicoNomeDuplicadoException
      Ctl-->>App: 409 SERVICO_NOME_DUPLICADO, erros[0].campo = nome
    else livre
      Svc->>Repo: saveAndFlush (nome, valor, tempo, ativo)
      alt corrida perdida: 1062 em uk_servicos_nome
        Ctl-->>App: 409 SERVICO_NOME_DUPLICADO
      else gravou
        Ctl-->>App: 200 ServicoResponse
      end
    end
  end
```

### Consequências

* Bom, porque a regra já está implementada e testada na `main`: a F12 não muda código de produção por causa dela, só acrescenta testes.
* Bom, porque criar e editar recusam exatamente os mesmos nomes, e o 409 que o protótipo da F27 já mostra é o que a API devolve.
* Bom, porque a garantia é do banco, e a consulta do service usa o próprio índice (P6).
* Ruim, porque o card da F12 precisa de dois critérios reescritos e quatro códigos trocados, e isso volta à pessoa dona do produto antes de a F12 fechar.
* Ruim, porque o nome de um serviço inativo fica preso: para usá-lo de novo, reativa-se o antigo ou renomeia-se o inativo antes.
* Ruim, porque um serviço inativo também não pode ser renomeado para um nome em uso (P3 vale para qualquer linha).
* Ruim, porque `Calço` e `Calco`, `ß` e `ss` colidem (herdado do ADR-042 e do ADR-048).
* Neutro, porque tirar o inativo da seleção em nova OS depende do filtro da F19; esta decisão só garante o estado `ativo`.

### Risco residual

* Se a pessoa mudou de ideia depois de 27/11 sem registro, A contraria a vontade dela. Mitigação: este ADR fica `proposto`, e ninguém mexe na regra de unicidade até o aceite.
* Homóglifo, espaço interno repetido e caractere invisível (U+200B) criam nomes que parecem iguais e não colidem (herdado do ADR-042 e do ADR-048).
* Dois `PUT` do mesmo serviço ao mesmo tempo: a última gravação vence, sem `@Version` (já registrado na matriz do `overview.md`).
* NBSP nas pontas vindo de script manual passa pelo `CHECK` de pontas (só U+0020).

### Modelo de ameaça do fluxo (STRIDE, só a edição)

| Ameaça | Onde | Controle |
|---|---|---|
| Spoofing: edição sem identidade | `PUT /servicos/{id}` | JWT obrigatório; sem token ou com token inválido, 401 (ADR-004) |
| Tampering: renomear para nome equivalente ao de outro serviço | `PUT` | collation da coluna, aparo no DTO, `uk_servicos_nome`, 409 |
| Tampering: reativar para criar duplicata entre ativos | `PUT` com `ativo: true` | impossível com o índice sobre todas as linhas (P4) |
| Tampering: dois `PUT` simultâneos com nomes equivalentes | `servicos` | `uk_servicos_nome` com tradução para 409; lock e deadlock em 409 (ADR-027) |
| Tampering: alterar valor já cobrado em OS pelo `PUT` do catálogo | `ordens_servico_servicos` | o `PUT` só grava `servicos`; a junção guarda o valor congelado (CLAUDE.md, ADR-005). Fora desta decisão |
| Repudiation: quem editou | log | `servicos.editar servicoId ativo usuarioId` |
| Information disclosure: valor duplicado na mensagem 1062 | `ServicoService.gravar` | exceção de domínio sem causa; mensagem e código fixos |
| Information disclosure: 409 revela que existe serviço inativo com o nome | resposta | dado de catálogo, não pessoal; o `GET` sem filtro já lista inativos a qualquer autenticado |
| Elevation of privilege: qualquer perfil edita | `SecurityConfig` | aceito: ADMIN e FUNCIONARIO sem distinção (CLAUDE.md) |

Dado pessoal: `servicos` é catálogo da oficina e não guarda dado pessoal. O único dado pessoal do fluxo é o `usuarioId` (`sub` do JWT) no log, já coberto pelo registro LGPD da F02 e da F03a. Esta decisão não traz dado novo, finalidade, base legal nem prazo de retenção a registrar. O corpo da requisição nunca vai para o log (`ServicoAtualizarRequest.toString` devolve só o nome da classe).

### Confirmação

* `ServicoAtualizarIT` (MySQL real), casos acrescentados pelo ESPRESSO: nome sem acento contra ativo com acento responde 409 `SERVICO_NOME_DUPLICADO` (P1); `"  troca de ÓLEO "` responde 409 (P2); nome de serviço inativo responde 409 e a linha em edição fica intacta (P3); reativar mantendo o nome responde 200 com `ativo` verdadeiro (P4); salvar com o próprio nome cercado de espaços e valor novo responde 200, com o nome gravado aparado e a caixa preservada (P5); duas edições simultâneas para nomes equivalentes, soltas por `CountDownLatch`, terminam com status `{200, 409}`, nenhum 500 e um único serviço com o nome.
* Teste unitário de `ServicoService.atualizar`: `DataIntegrityViolationException` com restrição `uk_servicos_nome` vira `ServicoNomeDuplicadoException`; com outra restrição, é relançada.
* `ServicoNomeMigrationIT` continua afirmando a collation `utf8mb4_0900_ai_ci` de `servicos.nome`.
* Revisão: `git grep -n -i -E "lower\(|upper\(|collate|IgnoreCase" -- apps/api/src/main/java/br/com/mecanicasaojorge/api/repository/ServicoRepository.java` não acha nada, e `git grep -n SERVICO_NOME_EM_USO -- apps/` também não.
* A tabela **Decisões** do `overview.md` traz este ADR.

## Prós e contras das opções

### A. Manter o ADR-048 na edição (escolhida)

* Bom, porque não exige migration, código de produção novo nem mudança no protótipo.
* Bom, porque a consulta usa o índice (P6) e o banco segura a corrida.
* Bom, porque cumpre a decisão já aceita pela pessoa e o critério US-CAT-08 já aprovado na F11.
* Ruim, porque contradiz o texto atual do card da F12 em dois critérios e no código de erro, e o card precisa ser reescrito.
* Ruim, porque prende o nome do serviço inativo (P3).

### B. Índice funcional só de ativos, substituindo o ADR-048

* Bom, porque libera o nome do inativo (B1), como o card pede, e mantém a garantia no banco (B2).
* Bom, porque a forma está provada no MySQL 8.4 (B0 a B4).
* Ruim, porque a migration remove um índice (não aditiva, exceção ao ADR-003) e a consulta deixa de usar índice (B5).
* Ruim, porque inverte o US-CAT-08 já aprovado da F11 e muda testes, documentação e o frame S8.
* Ruim, porque reativar passa a poder dar 409 (B3) e a lista mostra nomes repetidos (B4).
* Custo do descarte: nenhum hoje. O caminho está medido acima, se a pessoa pedir.

### C. Só ativos só no service, sem restrição no banco

* Bom, porque o código da checagem é simples (`existsByNomeAndAtivoTrueAndIdNot`).
* Ruim, porque ainda exige remover `uk_servicos_nome` (migration não aditiva), senão US-SRV-ED-05 continua impossível (P3).
* Ruim, porque duas gravações simultâneas passam pela checagem e deixam dois ativos com o mesmo nome (falha U2).
* Ruim, porque script manual grava duplicata sem nenhuma barreira.
* Custo do descarte: nenhum; B entrega o mesmo comportamento com a garantia no banco.

### D. Manter A com um segundo código `SERVICO_NOME_EM_USO` na edição

* Bom, porque atende ao pé da letra o código citado no card.
* Ruim, porque a violação do mesmo índice devolve dois códigos conforme a rota, contra o catálogo fechado do ADR-041.
* Ruim, porque a F36 mapeia duas chaves para a mesma mensagem, e o `CodigoErroTest` e o `docs/api/erros.md` ganham uma constante sem causa nova.
* Custo do descarte: nenhum; o card troca o nome do código.

## Mais informações

* Aceite: a pessoa dona do produto decide entre A e B. Com A, a BUSSOLA reescreve o card conforme a tabela "Ajuste do card da F12". Com B, este ADR vai para `rejeitado` e o CARTOGRAFO escreve o ADR que substitui o ADR-048.
* Para o ESPRESSO: os testes da seção Confirmação que não dependem do escopo (P1, P2, P5, corrida, unitário) e o evento de log da regra 7 podem começar já. P3 e P4 esperam o aceite, porque se invertem com B.
* Fora desta decisão, mas ainda pendente na F12: o desserializador estrito em `ServicoAtualizarRequest` (DC5 do ADR-055, proposto) e a V15 provisória de `CHECK` de valor e tempo positivos (matriz de reconciliação do `overview.md`, recomendação sem critério que a exija). O item de OS com valor congelado (US-CAT-11) também fica fora, por instrução do comandante.
* Numeração: conferida com `git log --all -- docs/architecture/adr/` em 2026-12-23; o maior número em qualquer ramo era 056.
* Revisitar se a pessoa pedir B, se o catálogo virar multiempresa (o índice passaria a incluir a empresa) ou se a igualdade precisar tratar espaço interno ou caractere invisível.
