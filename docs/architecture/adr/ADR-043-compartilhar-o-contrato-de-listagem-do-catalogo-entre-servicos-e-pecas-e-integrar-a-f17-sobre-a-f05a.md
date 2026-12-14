---
status: proposto
date: 2026-11-26
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, ORLA, PERGAMINHO]
---

# Compartilhar o contrato de listagem do Catálogo entre `/servicos` e `/pecas` pelo mesmo código, com a F17 integrada sobre a ponta da F05a

Histórico de status:

* 2026-11-26: proposto (F17, revisão 2, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f17-cartografo-adr043-044`, a partir de `docs/f17-bussola-prd-pecas-listar` (9e17bde).

Vínculos: F05a (`GET /api/v1/servicos`, PRD `docs/product/F05a-servicos-listar.md` no ramo `docs/f05a-prd-servicos-listar`) e F17 (`GET /api/v1/pecas`, PRD `docs/product/F17-pecas-listar.md`), as duas consumidas pela F36 (`docs/product/F36-recebido-da-F17-pecas-listar.md`). Aplica sem mudar: [ADR-040](ADR-040-adotar-contrato-unico-de-paginacao-das-listagens.md) (página e envelope), [ADR-017](ADR-017-padronizar-listagem-com-busca-e-paginacao.md) (termo literal), [ADR-032](ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md) (`Paginacao`), [ADR-034](ADR-034-listar-pecas-com-busca-em-nome-ou-codigo-sem-filtro-de-ativo-e-sem-custo.md) (contrato de peças) e [ADR-011](ADR-011-handler-global-de-erro-e-mapeamento-de-status.md) (erro). Depende de dois ADRs que estão só no ramo da F05a (`docs/f05a-cartografo-adr042-comparacao-nome`, 7436ad6): ADR-041 (`codigo` no corpo de erro) e ADR-042 (aparo das pontas com `AparoUnicode` no `TermoBusca`). A parte de schema de `pecas` fica no [ADR-044](ADR-044-repartir-as-mudancas-de-schema-de-pecas-por-feature-dona-e-confirmar-a-versao-flyway-no-rebase.md). Fecha o DV2 do ADR-040 com uma ordem de integração.

## Contexto e problema

O comandante pediu que o envelope de paginação do Catálogo seja o mesmo para F05 e F17. O ADR-040 já fixa esse envelope para toda listagem. Só que o contrato que a F36 consome não é só o envelope: inclui o tratamento do termo `q`, o corpo de erro, a ordem e a forma do item. A F05a mudou duas dessas peças depois que a F17 foi cortada. O ADR-041 acrescenta `codigo` ao erro, e o ADR-042 troca o aparo do termo e a V9. A F17 está sobre um ponto antigo da F05a (a37bb83) e não tem V5 a V8 da `main`.

Hoje as duas listagens são iguais no envelope, mas não no termo nem na migration de base. Se cada uma entrar com a sua cópia, a F36 recebe dois comportamentos sob o mesmo contrato. Como garantir que `/servicos` e `/pecas` tenham o mesmo contrato de verdade, e não só no papel?

## Evidência (verificada em 2026-11-26)

Lido com `git diff`, `git show` e `git merge-tree`. Nada foi executado contra a aplicação nesta etapa. Pontas: `main` 00f3236, F05a 7436ad6, F17 9e17bde (base dela na F05a: a37bb83).

| Peça do contrato | F05a (7436ad6) | F17 (9e17bde) | Igual? |
|---|---|---|---|
| `dto/PaginaResponse.java` | 5 campos do ADR-040 | idem | sim (`git diff` vazio) |
| `service/Paginacao.java` (guarda O3) | presente | idem | sim (`git diff` vazio) |
| `page`, `size`, `q` no controller | `@Min(0)`, `@Min(1) @Max(100)`, `@Size(max = 100)` | idem | sim (tabela do ADR-040) |
| Ordem | `nome` asc, `id` asc | idem | sim |
| `service/TermoBusca.java` | `AparoUnicode.aparar` antes do NFC (ADR-042, regra 3) | `strip()` | **não** |
| `ErrorResponse.codigo` | ADR-041 proposto, **não implementado** (`git grep CodigoErro` vazio) | ausente | sim hoje; diverge se só uma adotar |
| `V9__adicionar_nome_em_servicos.sql` | dois `CHECK` (preenchido e pontas) | só o `CHECK` de preenchimento | **não** |
| V5 a V8 (Sprint 02) | presentes (merge 6c5b106 da `main`) | ausentes | **não** |
| Casos P1 a P11 do ADR-040 | DV3 fechado (a3c26af) | DV4 fechado (1686008), 16 testes no `PecaListagemIT` | sim |

Outros fatos:

* A F17 muda 12 arquivos de `apps/api` sobre a37bb83. Onze são novos, e só `entity/Peca.java` é alterado. Ela não toca `TermoBusca`, `PaginaResponse`, `Paginacao` nem a V9.
* `git merge-tree --write-tree docs/f05a-cartografo-adr042-comparacao-nome HEAD` conflita só em `docs/architecture/overview.md`. Código, testes e migrations entram limpos, com a V9 da F05a.
* O ramo da F06a (`docs/f06a-cartografo-adrs`) carrega uma cópia da V10 da F17, idêntica byte a byte (`git diff` vazio), além da V11 dele. A F06a depende da F17 do mesmo jeito que a F17 depende da F05a.

## Fatores de decisão

* F1. A F36 usa um parser só para as duas listagens. Medida: as mesmas chaves de envelope, de item-base e de erro nas duas rotas, provadas por teste.
* F2. Nenhuma peça do contrato existe em duas cópias. Medida: um arquivo só para `PaginaResponse`, `Paginacao` e `TermoBusca` depois do merge.
* F3. O Flyway sobe do zero e sobre banco existente, sem `outOfOrder`. Medida: `FlywayMigrationIT` e os IT da F05a e da F17 verdes na ponta integrada.
* F4. A F05a não é reaberta. Medida: nenhum arquivo dela alterado pelo PR da F17.
* F5. Custo: nenhuma classe nova e nenhuma dependência nova.

## Opções consideradas

* A. Manter como está: a F17 entra pela base atual (a37bb83), e quem fizer o merge resolve as diferenças na hora.
* B. Um contrato só, garantido pelo código compartilhado. A F17 é reaplicada sobre a ponta da F05a, ou sobre a `main` depois do merge dela. Ela herda `TermoBusca`, V9 e, se aceito, `codigo`, sem cópia. Este ADR lista o contrato do Catálogo e os casos que as duas rotas provam.
* C. Abstrair a listagem do Catálogo num tipo genérico (`ListagemCatalogoController<T>` e um service-base) para os dois recursos.
* D. Contrato próprio do Catálogo, com envelope diferente do ADR-040 (por exemplo `temProxima` ou um contador de peças com estoque baixo).
* E. Integrar a F17 primeiro e a F05a depois, sobre ela.

## Resultado da decisão

Opção escolhida: "B", porque é a única que atende F1 a F5. Por que as outras ficam de fora:

* A falha em F1 e F3. Sem rebase, o merge traria a V9 antiga ou a nova conforme quem resolvesse o conflito, e um banco que já aplicou a outra acusaria checksum diferente. A busca de peças também poderia ficar com `strip()`, e aí NBSP nas pontas mudaria o resultado só em `/pecas`.
* C falha em F5 e no ADR-001. São dois endpoints com filtro diferente (`ativo` só em serviços), e o que eles têm em comum já está fatorado em `Paginacao` e `TermoBusca`.
* D falha em F1 e no F1 do ADR-040: quebra a F35, que já lê `itens` e `totalItens`.
* E falha em F4. A F17 depende de `Paginacao` (57bca0d) e da V9, que são da F05a. Integrar a F17 primeiro carregaria commits da F05a num PR que não é dela.

### Contrato de listagem do Catálogo (normativo, vale para `/servicos` e `/pecas`)

| Id | Regra | Fonte | Diferença permitida entre as rotas |
|---|---|---|---|
| C1 | Corpo 200 `PaginaResponse<T>` com `itens`, `pagina`, `tamanho`, `totalItens` e `totalPaginas` | ADR-040 | nenhuma |
| C2 | `page` base 0 (padrão 0); `size` de 1 a 100 (padrão 20); `q` com até 100 caracteres no valor bruto. Fora disso, 400 | ADR-040 | nenhuma |
| C3 | Termo por `TermoBusca.de`: `AparoUnicode.aparar`, NFC, e `%`, `_` e `!` literais com `ESCAPE '!'`. Termo vazio depois do aparo lista sem filtro | ADR-017, ADR-042 (regra 3) | campos buscados: `nome` em serviços; `nome` ou `codigo` em peças (ADR-034) |
| C4 | Ordem `nome` asc, `id` asc, sem `sort` vindo do cliente | ADR-040 (regra 2) | nenhuma |
| C5 | Erros no formato do ADR-011. Quando o ADR-041 for aceito, `codigo` sai **nas duas rotas no mesmo release**: `PARAMETRO_INVALIDO` (400), `NAO_AUTENTICADO` (401), `ERRO_INTERNO` (500) e, enquanto não houver POST, `METODO_NAO_PERMITIDO` (405) | ADR-011, ADR-041 | nenhuma |
| C6 | O item é o DTO de lista do recurso (`ServicoListResponse`, `PecaListResponse`), nunca a entidade, e não traz custo | ADR-007, ADR-034 | campos do item; em peças, `estoqueBaixo` calculado no service (ADR-035) |
| C7 | Filtro próprio só tipado e só com ADR do recurso | ADR-040 (regra 8) | `ativo` só em serviços; peças sem filtro (ADR-034) |
| C8 | `nome` comparado pela collation `utf8mb4_0900_ai_ci`, com `CHECK` de preenchimento e de pontas no banco | ADR-042 (serviços), ADR-044 (peças) | nenhuma |

As diferenças da última coluna são as únicas permitidas. Qualquer outra diferença entre as duas rotas exige ADR novo.

### Ordem de integração (fecha o DV2 do ADR-040)

```mermaid
flowchart LR
  M[(main 00f3236: V1 a V8)] --> A[1. PR da F05a: V9 revisada, TermoBusca com AparoUnicode]
  A --> B[2. feat/f17-pecas-listar a partir da main atualizada: commits de API da F17 reaplicados e V10 do ADR-044]
  B --> C[3. F06a reaplicada: descarta a cópia da V10 e mantém a V11]
```

1. A F05a entra na `main` primeiro. Se o ADR-041 for aceito antes, o `codigo` entra com ela, sem depender da F17.
2. O ESPRESSO cria `feat/f17-pecas-listar` a partir da `main` atualizada (tarefa 1 da F17) e reaplica os cinco commits de API da F17 (86c9bbc, 3f5a056, f238c48, 1686008 e 57015b1), com `git rebase --onto main a37bb83` ou com `cherry-pick` dos mesmos commits. Os commits de documentação vêm junto, e o conflito previsto é só em `overview.md`. Na mesma branch, a V10 ganha o `CHECK` de pontas do ADR-044, e o `PecaNomeMigrationIT` ganha a asserção correspondente.
3. Se o merge da F05a atrasar, a mesma branch pode partir da ponta da F05a (7436ad6) como PR empilhado. A regra não muda: o PR da F17 não reescreve nada da F05a.
4. A F06a só entra depois da F17. No rebase dela, a cópia da V10 sai, e vale a da `main`.

O momento de cada merge é decisão do PRUMO e da pessoa. Este ADR fixa só a dependência técnica.

### Dado pessoal e ameaças

Serviço e peça não carregam dado pessoal. O contrato não abre finalidade, base legal nem prazo de retenção novos. O log de listagem segue o ADR-017 (registra o tamanho do termo, não o termo).

| Ameaça (STRIDE) | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering | termo com NBSP ou curinga mudando o resultado só numa das rotas | um `TermoBusca` só (C3) | `git diff` da Confirmação e caso de NBSP no IT |
| Information disclosure | corpo de erro diferente entre as rotas, com detalhe interno numa delas | um handler só e `codigo` de lista fechada (C5) | 400, 401 e 500 nas duas rotas |
| Denial of service | `size` grande ou `page` gigante | limites de C2 e guarda O3 de `Paginacao` | P5 e P7 do ADR-040 |

### Consequências

* Bom, porque o contrato do Catálogo é um só por construção: não existe segunda cópia para divergir (F2).
* Bom, porque a tarefa 1 da F17 fica cumprível, e o rebase é barato: 11 arquivos novos e 1 alterado, com conflito só em documento.
* Bom, porque a busca de peças ganha o aparo de NBSP do ADR-042 sem código novo.
* Ruim, porque a F17 continua presa à F05a. Se a revisão da F05a demorar, a F17 espera ou vai como PR empilhado.
* Ruim, porque o ADR-041, se aceito, muda as asserções de erro da F17: o IT passa a conferir `codigo`. É uma linha por caso, mas é retrabalho.
* Ruim, porque a premissa 6 do PRD da F17 ("termo aparado com trim") passa a valer como `AparoUnicode`, e a BUSSOLA precisa ajustar o texto.
* Neutro, porque este ADR não muda nenhuma linha de produção além das que a F05a e o ADR-044 já decidem.

### Risco residual

* Banco local de desenvolvimento que aplicou a V9 antiga, ou a V10 sem o `CHECK` de pontas, acusa checksum. Mitigação: recriar o volume ou rodar `flyway repair`. CI e Testcontainers sobem do zero e não são afetados.
* O ADR-041 pode ser aceito entre o merge da F05a e o da F17. Mitigação: a Confirmação exige `codigo` nas duas rotas assim que o enum existir na `main`.
* O comportamento com NBSP em `/pecas` é inferido do código compartilhado até o IT da F17 ganhar o caso.

### Confirmação

Na revisão do PR de `feat/f17-pecas-listar` (`C` = `apps/api/src/main/java/br/com/mecanicasaojorge/api`, `R` = `apps/api/src/main/resources/db/migration`):

* `git merge-base --is-ancestor <ponta da F05a na main> HEAD` responde verdadeiro.
* `git diff main...HEAD -- $C/dto/PaginaResponse.java $C/service/Paginacao.java $C/service/TermoBusca.java $R/V9__adicionar_nome_em_servicos.sql` volta vazio.
* `git diff --diff-filter=M --name-only main...HEAD -- $R` volta vazio: nenhuma migration existente é editada.
* O `PecaListagemIT` ganha um caso com `q` cercado de NBSP (U+00A0), que deve dar o mesmo resultado do termo sem espaço (C3).
* Se `CodigoErro` existir na `main`, os casos de 400, 401 e 500 do `PecaListagemIT` conferem `$.codigo` com os mesmos valores do `ServicoListagemIT` (C5).
* O CRIVO marca a matriz P1 a P11 do ADR-040 e as linhas C1 a C8 nas duas rotas.
* `FlywayMigrationIT`, `ServicoListagemIT`, `PecaListagemIT` e `PecaNomeMigrationIT` ficam verdes na mesma execução.

## Prós e contras das opções

### A. Manter como está

* Bom, porque não exige trabalho agora.
* Ruim, porque o merge pode trazer a V9 antiga ou o `strip()`, conforme quem resolver o conflito (falha F1 e F3).
* Ruim, porque a tarefa 1 da F17 continua impossível de cumprir.
* Custo do descarte: nenhum.

### B. Contrato único por código compartilhado, com a F17 sobre a F05a (escolhida)

* Bom, porque atende F1 a F5, e o `merge-tree` mostra que o custo é um conflito de documento.
* Neutro, porque não cria regra nova: junta num lugar regras que já estão em sete ADRs.
* Ruim, porque fixa a ordem F05a, F17 e F06a.
* Ruim, porque a tabela C1 a C8 repete regras de outros ADRs e envelhece se um deles for substituído.

### C. Abstração genérica de listagem do Catálogo

* Bom, porque uma terceira listagem do Catálogo herdaria tudo.
* Ruim, porque não há terceira listagem com busca prevista no Catálogo: o histórico da F16 tem ordem e filtro próprios, e o que é comum já está em `Paginacao` e `TermoBusca`.
* Ruim, porque um tipo genérico com filtro opcional espalha a regra de `ativo` por uma classe-base (falha F5).
* Custo do descarte: os dois controllers repetem cerca de 15 linhas de anotação de parâmetro.

### D. Envelope próprio do Catálogo

* Bom, porque a F36 receberia pronto o `temProxima` ou um contador de peças com estoque baixo.
* Ruim, porque quebra o ADR-040 e a F35, e o ADR-032 já descartou o `temProxima` (PRD da F05a, D1).
* Custo do descarte: a F36 calcula `pagina + 1 < totalPaginas`, uma linha.

### E. F17 antes da F05a

* Bom, porque a F17 não esperaria a revisão da F05a.
* Ruim, porque o PR da F17 carregaria `Paginacao` e a V9, que são da F05a, e a revisão da F05a aconteceria dentro do PR errado (falha F4).
* Custo do descarte: a F17 espera a F05a.

## Mais informações

* Pendências: o PRUMO e a pessoa fixam o momento dos merges. A BUSSOLA troca "trim" por `AparoUnicode` na premissa 6 do PRD da F17. O ESPRESSO executa a ordem de integração e os dois casos novos da Confirmação.
* Revisitar quando o Catálogo ganhar uma terceira listagem com busca (a opção C volta a valer) ou quando o ADR-041 ou o ADR-042 forem rejeitados (C3 e C5 mudam).
* Pela regra da casa, a implementação da Confirmação só começa depois do aceite deste ADR, do ADR-040 e do ADR-044.
