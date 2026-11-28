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

### Consequências

* Bom, porque as duas trilhas têm número e dono por item antes de começar, e nenhuma copia migration da outra.
* Bom, porque a F14 cria numa versão tudo o que a primeira escrita de estoque exige: F15 e F16 ficam sem migration, e a sprint tem no máximo duas migrations além de V9 e V10.
* Bom, porque o dado pessoal do funcionário fica só em `usuarios`, e a D5 se resolve com uma rotina sobre uma tabela.
* Ruim, porque a F14 fica maior (duas tabelas na migration, entidade alterada, primeira gravação de movimentação); o quadro precisa refletir isso.
* Ruim, porque muda uma linha do ADR-044 (proposto): quem ler só o ADR-044 vê a F16 como dona. O ADR-044 precisa citar este ADR no rebase da F17.
* Ruim, porque o delta com sinal exige que a F16 decida como mostrar a `SAIDA` (−4 ou 4 com o tipo).
* Neutro, porque a regra de número e o processo manual vêm do ADR-044 sem mudança.

### Risco residual

* Se a pessoa reverter a D3, `movimentacoes_estoque` volta para a F16; a V12 da F14 fica só com as constraints de `pecas`.
* Se a leitura literal (F17) prevalecer, a F17 reabre a V10 e o QA dela.
* Se a D5 for "manter nome e e-mail no histórico", este ADR é substituído: uma coluna de cópia exige nova linha no registro LGPD e expurgo no histórico.
* A tabela de reserva é manual: esquecer de reservar só aparece no rebase, e a correção é renomear o arquivo.

### Confirmação

* Todo PR com migration: `git diff --diff-filter=M --name-only main...HEAD -- apps/api/src/main/resources/db/migration` vazio; `ls apps/api/src/main/resources/db/migration | grep '^V' | cut -d_ -f1 | sort | uniq -d` vazio; tabela "Reserva de versões Flyway" do `overview.md` alterada no mesmo PR.
* PR da F14: IT de migration (Testcontainers, `mysql:8.4`, do zero) afirma pelo `information_schema` as colunas, a FK `fk_mov_usuario` com `DELETE_RULE` diferente de `CASCADE` e `SET NULL`, os `CHECK`s de `motivo`, de sinal e de `quantidade_estoque`, e o índice; `INSERT` com `quantidade_estoque = -1` e com `motivo = '   '` falha com erro 3819.
* PR da F16: IT afirma `SUM(quantidade) = quantidade_estoque` depois de `ENTRADA`, `SAIDA` e `AJUSTE` na mesma peça.
* PR da F16: nenhuma ocorrência de `email` em DTO, service ou log de movimentação (`git grep -n -i email` nos arquivos de movimentação, salvo comentário).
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
* Revisitar quando a D3 ou a D5 mudarem, quando a F11 decidir `descricao` e a unicidade de `nome`, ou se o projeto ligar `outOfOrder`.
* Nenhuma migration de V12 em diante é escrita antes do aceite deste ADR.
