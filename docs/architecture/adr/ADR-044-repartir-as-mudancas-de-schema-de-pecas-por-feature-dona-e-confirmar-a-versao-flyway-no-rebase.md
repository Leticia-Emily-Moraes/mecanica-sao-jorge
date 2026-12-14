---
status: proposto
date: 2026-11-26
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, CORRENTE, PERGAMINHO]
---

# Repartir as mudanças de schema de `pecas` por feature dona, com a V10 da F17 restrita a `nome` e a versão Flyway confirmada no rebase antes do merge

Histórico de status:

* 2026-11-26: proposto (F17, revisão 2, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f17-cartografo-adr043-044`. DDL da V10 revisada provado em `mysql:8.4` (8.4.13) sobre V1 a V9 da ponta da F05a (7436ad6) nesta data.

Vínculos: F17 (tarefas 2 e 3, dúvida 4), F14 (criar peça, US-PEC-04 a 06), F15 (editar peça, US-PEC-07 a 09), F16 (movimentação, US-EST-01 a 10), linhas `pecas` e `movimentacoes_estoque` da matriz "Reconciliação do schema com o script de referência" em `docs/architecture/overview.md`. Complementa o [ADR-036](ADR-036-acrescentar-pecas-nome-por-v10-e-fixar-collation-ai-ci-em-toda-a-tabela.md) (proposto): mantém tudo o que ele decide e acrescenta uma instrução ao bloco normativo da V10. Aplica o ADR-003, o ADR-005 e o ADR-013. Leva para `pecas.nome` a regra de pontas do ADR-042 (serviços, ramo da F05a), conforme a linha C8 do [ADR-043](ADR-043-compartilhar-o-contrato-de-listagem-do-catalogo-entre-servicos-e-pecas-e-integrar-a-f17-sobre-a-f05a.md).

## Contexto e problema

O comandante pediu que a migration aditiva de `pecas` desta fatia tenha dono por feature, para não colidir com a F14. Hoje há dois tipos de colisão possíveis:

1. **De coluna.** O ADR-036 diz "cada um na feature dona" para `categoria`, `fabricante` e `unidade`, mas não diz quem é dono de `codigo`, que a F14 grava e a V10 da F17 altera pela collation. Também não diz quem é dono dos `CHECK` numéricos nem de `quantidade_estoque`.
2. **De número.** O Flyway roda sem `outOfOrder` (`application.yml` não liga a opção). Então a ordem das versões tem de ser a ordem dos merges. A regra do ADR-036 ("primeiro número livre no histórico de todos os ramos") já gerou um efeito colateral: o ramo da F06a carrega uma cópia da V10 da F17 para poder usar a V11. Se a F14 escolher a V12 hoje e a F06a ou a F32 entrarem depois com outra V12, uma das duas falha.

Além disso, a V9 da F05a passou a barrar espaço nas pontas de `servicos.nome` (ADR-042), e a V10 de peças não barra. Como repartir as mudanças de `pecas` entre F17, F14, F15 e F16, e como numerar as migrations, sem colisão e sem regra diferente entre as duas tabelas do Catálogo?

## Evidência (2026-11-26)

Schema lido com `git show`:

* `pecas` na V2 (`main` 00f3236): `codigo VARCHAR(50) NOT NULL` com `uq_pecas_codigo`, `custo` e `preco_venda` `DECIMAL(10,2) NOT NULL`, `quantidade_estoque` e `estoque_minimo` `INT NOT NULL DEFAULT 0`, `ativo BOOLEAN NOT NULL DEFAULT TRUE`. Não há `CHECK` em `pecas` na V2.
* `movimentacoes_estoque` na V2: `peca_id`, `ordem_id` anulável, `tipo` com `ck_mov_tipo` e `motivo` anulável. Não tem `quantidade`, `data_movimento` nem `usuario_id`.
* Versões em todo o histórico (`git log --all --name-only -- db/migration`): V1 a V11. A `main` tem V1 a V8, a ponta da F05a tem V1 a V9, a F17 tem V1 a V4 mais V9 (antiga) e V10, e a F06a tem V1 a V4 mais V9 (antiga), V10 (cópia da F17) e V11. Nenhum ramo tem V12 ou acima.

Prova da V10 revisada (texto normativo abaixo). O ambiente foi um contêiner `mysql:8.4` descartável, com `collation_server` `utf8mb4_0900_ai_ci`, cliente `mysql --default-character-set=utf8mb4`, V1 a V9 extraídas da ponta da F05a com `git archive`, e duas linhas em `pecas` antes da V10 (`FO-100` com 5/5 e `PF-200` com 6/5). Foi pelo cliente `mysql`, não por Flyway:

| Id | Verificação | Resultado |
|---|---|---|
| E1 | V1 a V9 e depois a V10 revisada | aplicaram sem erro |
| E2 | linhas anteriores | `Peca sem nome #1` e `Peca sem nome #2` |
| E3 | `nome` e `codigo` | `varchar(150)` e `varchar(50)`, `IS_NULLABLE = NO`, `utf8mb4_0900_ai_ci`; `TABLE_COLLATION` `utf8mb4_0900_ai_ci` |
| E4 | `CHECK_CONSTRAINTS` | `ck_pecas_nome_preenchido` = `(char_length(trim(nome)) > 0)`; `ck_pecas_nome_sem_espaco_nas_pontas` = `(char_length(nome) = char_length(trim(nome)))` |
| E5 | `GENERATION_EXPRESSION` dos dois `subtotal`, antes e depois | iguais à V2 (ADR-005) |
| E6 | `nome LIKE '%OLEO%'` sobre `Filtro de Óleo`; `nome LIKE '%pf-2%' OR codigo LIKE '%pf-2%'` | 1 linha cada |
| E7 | `INSERT` com nome `'Filtro '` e com `' Filtro'` | erro 3819 em `ck_pecas_nome_sem_espaco_nas_pontas` |
| E8 | `INSERT` com nome `'   '` | erro 3819 em `ck_pecas_nome_preenchido` |
| E9 | `INSERT` com `codigo = 'fo-100'` existindo `FO-100` | erro 1062 em `uq_pecas_codigo` |
| E10 | `INSERT` com `codigo = ' X-5 '` | **aceito e gravado com os espaços** |

O E10 mostra a lacuna que a F14 precisa fechar: a V10 não protege `codigo` contra espaço nas pontas, e o US-PEC-05 diz "código já cadastrado, ignorando caixa e espaços nas pontas".

## Fatores de decisão

* G1. Cada coluna e cada constraint de `pecas` e de `movimentacoes_estoque` tem um dono só. Medida: nenhuma linha da tabela de donos com duas features para a mesma escrita de DDL.
* G2. Nenhuma migration muda depois de entrar na `main` (ADR-003). Medida: `git diff --diff-filter=M main...HEAD -- db/migration` vazio em todo PR.
* G3. A ordem das versões é a ordem dos merges, sem `outOfOrder`. Medida: nenhuma versão repetida, e `FlywayMigrationIT` verde do zero na ponta integrada.
* G4. A mesma regra de `nome` vale nas duas tabelas do Catálogo (C8 do ADR-043). Medida: os dois `CHECK` presentes em `servicos` e em `pecas`.
* G5. A F17 só muda o que a lista dela precisa. Medida: a V10 não cria coluna que a lista não lê, e só toca `codigo` pela collation.
* G6. Custo: no máximo uma instrução a mais na V10, nenhuma configuração nova e nenhuma dependência nova.

## Opções consideradas

* O1. Manter como está: a V10 do ADR-036 (sem `CHECK` de pontas), "cada um na feature dona" sem tabela, e número pelo primeiro livre no histórico de todos os ramos.
* O2. Tabela de donos por item de schema; V10 da F17 com o `CHECK` de pontas em `nome`; número provisório reservado no `overview.md` e confirmado como maior versão da `main` + 1 no rebase antes do merge.
* O3. Uma migration única do Catálogo agora, escrita pela F17, com `nome`, `categoria`, `fabricante`, `unidade`, `CHECK` numéricos, pontas de `codigo` e as colunas de `movimentacoes_estoque`.
* O4. Ligar `spring.flyway.out-of-order` (ou versionar por data e hora) e deixar cada feature numerar como quiser.

## Resultado da decisão

Opção escolhida: "O2", porque é a única que atende G1 a G6.

* O1 falha em G1 (não há dono de `codigo`, dos `CHECK` numéricos nem do saldo), em G3 (a cópia da V10 no ramo da F06a é o sintoma) e em G4 (E7 passaria em `pecas` e falharia em `servicos`).
* O3 falha em G1 e G5. A F17 decidiria o formulário da F14 sem PRD dela: `categoria` e `unidade` dependem do protótipo F27, e o saldo depende da D3. Também decidiria a coluna de usuário da F16, que carrega dado pessoal com a D5 aberta.
* O4 falha em G3. Com `outOfOrder`, um banco que já tem a V12 aplica a V11 depois, e cada ambiente fica com uma ordem real diferente. Versão por data rompe a sequência V1 a V11 já citada em ADR e teste, e continua precisando de `outOfOrder` quando os merges invertem.

### Migration normativa da F17 (substitui o bloco do ADR-036)

Arquivo `apps/api/src/main/resources/db/migration/V10__adicionar_nome_em_pecas.sql`, escrito pelo ESPRESSO na branch `feat/f17-pecas-listar`. A diferença para o ADR-036 é a segunda `ADD CONSTRAINT` e o cabeçalho. O texto é o mesmo provado em E1 a E10:

```sql
-- F17 / ADR-036 e ADR-044: nome da peca (matriz de reconciliacao do overview.md).
-- Aditiva (ADR-003). Linha criada antes desta migration recebe nome provisorio com o id,
-- corrigivel pela edicao (F15). Nao toca ordens_servico_pecas nem a coluna gerada
-- subtotal (ADR-005). Collation fixada na tabela inteira, inclusive codigo, para a busca
-- (ADR-017); pontas de nome sem espaco, como servicos.nome (ADR-042). Regras de codigo: F14.
ALTER TABLE pecas ADD COLUMN nome VARCHAR(150) NULL AFTER id;
UPDATE pecas SET nome = CONCAT('Peca sem nome #', id) WHERE nome IS NULL;
ALTER TABLE pecas
    MODIFY COLUMN nome VARCHAR(150) NOT NULL,
    ADD CONSTRAINT ck_pecas_nome_preenchido CHECK (CHAR_LENGTH(TRIM(nome)) > 0),
    ADD CONSTRAINT ck_pecas_nome_sem_espaco_nas_pontas
        CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome)));
ALTER TABLE pecas CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

Mudar a V10 em vez de criar uma migration nova só vale porque ela ainda não está na `main` e o ADR-036 está proposto, o mesmo argumento que o ADR-042 usou para a V9. Depois do merge, qualquer mudança é migration nova.

Na entidade, nada muda além do que o ADR-036 já fixa (`Peca.nome` com `@Column(nullable = false, length = 150)`). A F17 não grava `nome`, então nenhum DTO de entrada nasce aqui. O aparo com `AparoUnicode` no `PecaRequest` é da F14 (regra 4 do ADR-042, aplicada a peças).

### Donos do schema de `pecas` e do estoque

| Item | Dono | Onde | Observação |
|---|---|---|---|
| `pecas.nome`: coluna, `NOT NULL`, `ck_pecas_nome_preenchido`, `ck_pecas_nome_sem_espaco_nas_pontas` | **F17** | V10 | este ADR |
| Collation `utf8mb4_0900_ai_ci` da tabela `pecas`, incluindo `codigo` | **F17** | V10 | ADR-036. Muda a comparação de `uq_pecas_codigo`, que é da F14: a F17 só fixa a collation, e a F14 cuida do que o índice recusa |
| `pecas.codigo`: aparo e formato no DTO, `CHECK` de pontas no banco, 409 `PECA_CODIGO_DUPLICADO` (ADR-041) | **F14** | migration própria, se houver DDL | E10 mostra a lacuna. Recomendação: `ck_pecas_codigo_sem_espaco_nas_pontas` no mesmo formato do E4, e caracteres ASCII imprimíveis validados no DTO (ADR-036). Quem decide e prova é a F14 |
| `pecas.codigo` imutável depois de criado | **F15** | nenhuma DDL | `PUT` sem `codigo` (P4, US-PEC-08) |
| `custo`, `preco_venda` e `estoque_minimo` não negativos | **F14** | DTO (400, US-PEC-06); `CHECK` no banco opcional, na migration da F14 | F15 reusa a validação e não cria DDL |
| `quantidade_estoque` | **F14** grava o valor inicial; **F16** é dona do saldo depois disso | `CHECK (quantidade_estoque >= 0)`, se houver, na migration da F16 | P2: saldo só muda por movimentação; US-EST-07: nunca negativo |
| `categoria`, `fabricante`, `unidade` | **F14** cria, se o formulário do F27 pedir; a F15 só edita | migration própria da F14 | fora da lista; não entram na V10 |
| `pecas.ativo` | ninguém nesta sprint | já está na V2 | ativar e inativar está fora do escopo da Sprint 03 |
| Índice ou `UNIQUE` em `pecas.nome` | ninguém agora | n/a | `LIKE '%x%'` não usa índice. Unicidade de nome só por ADR novo, com a F14 |
| `movimentacoes_estoque`: `quantidade`, `data_movimento`, usuário responsável e regra da FK `ordem_id` | **F16** | migration própria da F16 | o usuário é dado pessoal: a F16 registra finalidade, base legal e retenção (D1 e D5) em `docs/security/lgpd-registro-dados-pessoais.md` |
| `ordens_servico_pecas` | fora do Catálogo (F19) | n/a | colunas geradas intocadas (ADR-005) |

Regras:

1. A feature que não é dona não escreve DDL sobre o item. Se precisar, pede ao dono, ou o ADR do item é substituído.
2. A F15 não tem migration.
3. A F14 e a F16 escrevem cada uma a sua migration. Nenhuma das duas edita a V10.

### Número da versão Flyway (vale para toda migration nova, não só para `pecas`)

1. Enquanto o ramo está aberto, o número é **provisório**. Ele fica registrado na tabela "Reserva de versões Flyway" do `overview.md`, com feature, arquivo, ramo e status. Quem começa uma migration reserva o número seguinte ao maior reservado.
2. O número **definitivo** é o maior da `main` + 1, conferido no rebase feito logo antes do merge. Se o número reservado já estiver ocupado, o arquivo é renomeado (só o prefixo `V<n>__`), e mudam junto o `target` do IT de migration, o ADR e a tabela de reserva. O conteúdo não muda.
3. Um ramo de feature não carrega cópia de migration de outro ramo. Se depende dela, o ramo é empilhado sobre o outro (PR empilhado) ou espera o merge.
4. `outOfOrder` continua desligado.

Reservas na data deste ADR: V9 (F05a), V10 (F17) e V11 (F06a). Na ordem do ADR-043, as três coincidem com o número definitivo. F14, F16, F18 e F32 reservam quando começarem.

```mermaid
flowchart LR
  F05a[F05a: V9 servicos.nome] --> F17[F17: V10 pecas.nome]
  F17 --> F06a[F06a: V11 datas da OS]
  F17 -.-> F14[F14: codigo, numéricos e colunas do formulário, versão na reserva]
  F14 -.-> F16[F16: movimentacoes_estoque e saldo, versão na reserva]
  F14 -.-> F15[F15: sem migration]
```

### Dado pessoal e ameaças

`pecas` não tem dado pessoal, e nada aqui abre finalidade, base legal ou prazo novo. O único dado pessoal no estoque é o usuário da movimentação, que é da F16.

| Ameaça (STRIDE) | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering: nome vazio ou com espaço U+0020 nas pontas por script manual | `pecas.nome` | os dois `CHECK` da V10 | E7, E8 e o IT |
| Tampering: NBSP nas pontas | `pecas.nome` | não barrado no banco (o `TRIM` do MySQL só remove U+0020, ADR-042); a defesa é o `AparoUnicode` do DTO da F14 | teste da F14 |
| Tampering: código com espaço nas pontas por script ou pela API | `pecas.codigo` | aberto até a F14 (E10) | teste da F14 |
| Denial of service: migration falha no meio | V10 | quatro instruções sem transação no MySQL; recuperação manual (ADR-036) | checklist de deploy do ADR-036 |

### Consequências

* Bom, porque cada item de `pecas` tem um dono, e a F14 sabe o que é dela antes de começar: `codigo`, numéricos e colunas do formulário.
* Bom, porque `servicos.nome` e `pecas.nome` passam a ter a mesma regra no banco, e um espaço inicial não faz uma peça subir na lista (ordem do US-CAT-14c).
* Bom, porque nenhum ramo precisa copiar migration alheia para numerar a sua, e colisão de número vira um rename no rebase em vez de checksum quebrado.
* Ruim, porque a V10, já provada pelo `PecaNomeMigrationIT`, muda de conteúdo. Banco local que aplicou a V10 antiga acusa checksum.
* Ruim, porque `codigo` continua aceitando espaço nas pontas até a F14 entrar (E10). Só ADMIN com script consegue gravar isso antes, porque não há endpoint de escrita.
* Ruim, porque a tabela de reserva é processo manual: alguém precisa atualizar o `overview.md` ao começar a migration.
* Neutro, porque a F17 continua sem DTO de entrada. O `CHECK` protege a ordem da lista contra dado de script.

### Risco residual

* Se duas features reservarem o mesmo número sem atualizar a tabela, a segunda a entrar renomeia no rebase. O custo é baixo, mas depende de quem faz o rebase rodar o IT de migration.
* Se a F14 não fechar o E10, `PF-200` e `PF-200 ` podem coexistir e aparecer juntas na busca. Mitigação: linha da F14 na tabela de donos e caso de teste pedido no US-PEC-05.
* Os riscos do ADR-036 continuam valendo: códigos que colidem só pela collation fazem a V10 falhar com 1062, o nome provisório é dado inventado, e script sem `utf8mb4` grava com dupla codificação.

### Confirmação

* `PecaNomeMigrationIT` ganha: `ck_pecas_nome_sem_espaco_nas_pontas` presente em `CHECK_CONSTRAINTS`; `INSERT` com nome `'Filtro '` e com `' Filtro'` recusado por esse nome; e a linha provisória `Peca sem nome #<id>` aceita, porque não tem espaço nas pontas. O `target("9")` continua, porque a V9 segue sendo a anterior.
* `PecaListagemIT` continua verde sem mudança de dado: nenhum nome inserido por ele tem espaço nas pontas (conferido por `git grep` em 2026-11-26).
* Em todo PR com migration: `git diff --diff-filter=M --name-only main...HEAD -- apps/api/src/main/resources/db/migration` vazio; `ls apps/api/src/main/resources/db/migration | grep '^V' | cut -d_ -f1 | sort | uniq -d` vazio (rodado em 2026-11-26 neste ramo: vazio); e a versão nova é a maior da `main` + 1.
* A tabela "Reserva de versões Flyway" do `overview.md` muda no mesmo PR que cria, renomeia ou leva a migration para a `main`.
* Na revisão do PRD e do ADR da F14 e da F16, o CARTOGRAFO confere a tabela de donos.

## Prós e contras das opções

### O1. Manter como está

* Bom, porque não custa nada agora e a V10 já está provada.
* Ruim, porque `codigo`, numéricos e saldo ficam sem dono, e a F14 e a F16 podem escrever DDL sobre a mesma coluna.
* Ruim, porque "primeiro livre no histórico" leva a cópias de migration entre ramos (F06a) e colisão de número quando a ordem de merge muda.
* Custo do descarte: nenhum.

### O2. Donos por item, V10 com pontas e número confirmado no rebase (escolhida)

* Bom, porque atende G1 a G6 e repete na V10 a instrução provada na V9.
* Neutro, porque a regra de número formaliza o que o ADR-036 já fazia caso a caso ("se outro ramo entrar antes, usa o próximo livre").
* Ruim, porque a V10 muda de novo e depende de processo manual na tabela de reserva.

### O3. Migration única do Catálogo agora

* Bom, porque um arquivo só fecha a linha `pecas` da matriz de uma vez.
* Ruim, porque a F17 decidiria colunas de formulário sem PRD da F14 e sem o F27, e decidiria a coluna de usuário da F16 com a D5 aberta (falha G1 e G5).
* Ruim, porque qualquer ajuste posterior da F14 vira uma segunda migration sobre colunas recém-criadas.
* Custo do descarte: a F14 e a F16 escrevem uma migration cada.

### O4. `outOfOrder` ou versão por data e hora

* Bom, porque nenhuma feature precisa renumerar.
* Ruim, porque ambientes diferentes passam a ter ordens reais diferentes, e um erro de dependência entre migrations só aparece em produção (falha G3).
* Ruim, porque a versão por data rompe a sequência V1 a V11 já citada em ADR, IT (`target`) e matriz.
* Custo do descarte: um rename de arquivo no rebase, quando houver colisão.

## Mais informações

* Pendências: a pessoa aceita ou rejeita este ADR junto com o ADR-036. A F14 decide o `CHECK` de pontas de `codigo` e as colunas do formulário. A F16 decide o saldo e a coluna de usuário, com o VIGIA. O ESPRESSO aplica a V10 revisada e as asserções novas na `feat/f17-pecas-listar`.
* Revisitar se a F14 pedir unicidade de `nome`, se o projeto ligar `outOfOrder` por outro motivo ou se a regra de pontas do ADR-042 for rejeitada (aí a segunda `ADD CONSTRAINT` sai da V10 antes do merge).
* Pela regra da casa, a V10 revisada só é escrita depois do aceite deste ADR e do ADR-036.
