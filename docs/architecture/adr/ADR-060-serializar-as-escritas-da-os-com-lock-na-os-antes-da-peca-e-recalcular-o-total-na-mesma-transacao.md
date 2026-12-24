---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA, ANCORA]
---

# Serializar as escritas da OS com lock na linha da OS antes da peça e recalcular o total na mesma transação da baixa de estoque

Histórico de status:

* 2026-12-24: proposto (F19, CARTOGRAFO). Evidência em `mysql:8.4` (8.4.13, `REPEATABLE-READ`) nesta data. VIGIA e ANCORA ainda não revisaram.

Vínculos: F19; vale também para F20 (status e cancelamento) e F21 (parcelas). Par do [ADR-059](ADR-059-fixar-o-contrato-de-detalhe-itens-e-desconto-da-os-com-valor-congelado-do-catalogo.md). **Complementa** o [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) (lock na peça), sem mudá-lo. Usa sem mudar: [ADR-005](ADR-005-subtotais-da-os-como-coluna-gerada-no-banco.md) (subtotal gerado, totais no service), [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (409 sem nova tentativa), [ADR-050](ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md) (ponto único de movimentação) e [ADR-053](ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md) (movimentação imutável).

## Contexto e problema

Incluir uma peça na OS grava quatro coisas: o item, o saldo da peça, a movimentação de `SAIDA` e o total da OS. Falhar no meio não pode deixar nenhuma delas. O ADR-047 já trava a peça, e isso resolve o saldo. Não resolve o total: duas pessoas mexendo na mesma OS com peças diferentes, ou uma incluindo serviço e outra dando desconto, não disputam peça nenhuma. Como garantir que total, desconto, status e estoque fiquem coerentes com requisições simultâneas?

### Evidência

Tabelas mínimas (`os`, `itens` com `subtotal` gerado e FK para `os`, `pecas` com `CHECK (saldo >= 0)`) num contêiner descartável, sem dado real, com duas sessões simultâneas:

| # | Cenário | Resultado |
|---|---|---|
| P1 | Duas inclusões (100 e 200) na mesma OS, **sem** lock na OS | uma confirma, a outra cai com `1213` (deadlock): a FK do `INSERT` pega lock compartilhado na OS, e as duas pedem o exclusivo no `UPDATE` do total |
| P2 | As mesmas inclusões, com `SELECT ... FOR UPDATE` da OS como **primeira** consulta | total gravado 300,00 e soma real 300,00 |
| P3 | Igual a P2, mas a segunda sessão faz uma leitura comum **antes** do `FOR UPDATE` | total gravado **200,00** e soma real 300,00: a leitura comum fixou o snapshot antes do commit da outra |
| P4 | Saldo 3, duas saídas de 2 em OS diferentes, ordem OS e depois peça | a primeira lê 3 e é aceita; a segunda espera, lê 1 e é recusada; saldo final 1 |
| P5 | `INSERT` com valor 99.999.999,99 e quantidade 2 | erro `1264` na coluna gerada `subtotal` |
| P6 | Uma sessão trava OS e depois peça; a outra, peça e depois OS | `1213` em uma das duas |

Não verificado nesta etapa: o mesmo comportamento pelo Hibernate e pela API. Fica para os ITs da Confirmação.

## Fatores de decisão

* F1. Total correto: depois de N escritas simultâneas na mesma OS, `valor_total = soma dos subtotais - desconto` em 100% dos casos.
* F2. Estoque nunca negativo e `SUM(movimentações) = saldo` da peça (invariante do ADR-047).
* F3. Atomicidade: falha em qualquer gravação deixa 0 itens, 0 movimentações e saldo igual.
* F4. Nenhum desconto maior que a soma dos itens e nenhum item em OS `FINALIZADA`, `ENTREGUE` ou `CANCELADA`, mesmo com requisições simultâneas.
* F5. Quem perde a disputa recebe a regra de negócio (422 ou 409 de status), e não um conflito técnico, quando a espera fica abaixo de 3 s.
* F6. Custo: 0 migrations e 0 dependências novas.

## Opções consideradas

* A. Só o lock da peça do ADR-047 (manter como está).
* B. Lock pessimista na OS e depois na peça, com o total recalculado e gravado na mesma transação.
* C. Lock otimista com `@Version` em `OrdemServico`, mais o lock da peça.
* D. Não gravar o total: somar os itens em toda leitura, mais o lock da peça.

## Resultado da decisão

Opção escolhida: "B", porque é a única que atende F1 a F6.

* A falha F1 e F5 (P1) e F4: a checagem de status ou de desconto lê um valor que outra transação está mudando.
* C falha F6 (coluna `versao`) e F5: a segunda pessoa recebe 409 e precisa refazer, mesmo quando as duas inclusões são compatíveis.
* D atende F1 sem lock, mas falha F4: o desconto e a remoção simultâneos passam cada um na sua checagem e juntos deixam o desconto maior que a soma. Também muda a listagem da F06a, que lê `valor_total`.

### Regras normativas

1. **Lock na OS.** `OrdemServicoRepository` ganha `buscarParaAtualizar(id)`, com `@Lock(PESSIMISTIC_WRITE)` e `select o from OrdemServico o where o.id = :id`. **Sem `join fetch`**: o `FOR UPDATE` travaria também as linhas de cliente e veículo.
2. **Primeira consulta da transação.** Toda escrita numa OS existente começa por `buscarParaAtualizar`, antes de qualquer outra leitura, inclusive `existsById`, `findById` da própria OS ou do catálogo. É a condição que separa P2 de P3. Vale para F19, F20 e F21.
3. **Ordem fixa: OS, depois peça.** Nenhum código trava a peça e depois a OS (P6). Com várias peças (cancelamento na F20), vale a regra 5 do ADR-047: uma consulta só, em ordem crescente de `id`.
4. **Peça nunca é lida antes do lock.** Na remoção, o item é buscado por `id` e `ordem.id`, sem `join fetch` da peça. Uma `Peca` já carregada no contexto do Hibernate não seria atualizada pela consulta com lock, e o saldo sairia velho.
5. **Ponto único de estoque.** O service da OS não grava em `pecas` nem em `movimentacoes_estoque`. `MovimentacaoEstoqueService.registrar` ganha uma sobrecarga com `OrdemServico ordem`; a assinatura atual delega com `null`, e F14 e F16 não mudam. Propagação `REQUIRED`: a movimentação entra na transação da OS.
6. **Saldo conferido antes de `registrar`.** O método lança `IllegalStateException` (500) quando o saldo ficaria negativo. O service da OS compara `quantidade` com o saldo lido sob lock e lança o 422 antes de gravar o item.
7. **Movimentações.** Inclusão: `SAIDA`, delta negativo, motivo `Uso na OS <id>`. Remoção: `ENTRADA`, delta positivo, motivo `Estorno da OS <id>`. As duas com `ordem_id` e `usuario_id` do `sub` do JWT. A linha de `SAIDA` original não é tocada (ADR-053). Peça que ficou inativa depois da inclusão pode ser estornada.
8. **Total.** Depois do `INSERT` ou `DELETE`, o service soma `subtotal` por tipo com duas consultas (`coalesce(sum(i.subtotal), 0)`), nunca multiplicando valor e quantidade em Java. Grava `subtotal_servicos`, `subtotal_pecas` e `valor_total = subtotal_servicos + subtotal_pecas - desconto`. `BigDecimal` com escala 2. Um método privado único faz isso para itens e desconto.
9. **`subtotal` relido depois do `INSERT`.** O campo das entidades de junção ganha `@Generated(event = EventType.INSERT)`, como `OrdemServico.dataAbertura`. Sem isso, o item recém-gravado fica no contexto com `subtotal` nulo e sai nulo no 201.
10. **Limite antes de gravar.** O service confere `soma atual + valor × quantidade <= 99.999.999,99` e responde 422 `OS_VALOR_ACIMA_DO_LIMITE` (P5). É o único uso do produto em Java, e ele não é gravado.
11. **Leitura sem lock.** O `GET` usa `@Transactional(readOnly = true)` e três consultas: OS com `join fetch` de cliente e veículo, itens de serviço com `join fetch` do serviço e itens de peça com `join fetch` da peça. Em `REPEATABLE-READ` as três veem o mesmo snapshot, então itens e total batem. Não há `join fetch` de duas coleções na mesma consulta.
12. **Isolamento.** Fica o padrão do servidor. A F19 não cria `isolation` próprio nem nova tentativa automática (ADR-027).

### Onde o código fica

| Pacote | Classe | Papel |
|---|---|---|
| `controller` | `OrdemServicoController` | ganha o `GET /{id}` |
| `controller` | `OrdemServicoItemController` (nova) | itens e desconto |
| `service` | `OrdemServicoService` | ganha `detalhar` |
| `service` | `OrdemServicoItemService` (nova) | regras 2 a 10; dona da transação |
| `service` | `MovimentacaoEstoqueService` | sobrecarga de `registrar` com a OS |
| `repository` | `OrdemServicoServicoRepository`, `OrdemServicoPecaRepository` (novas) | itens e somas |

### Fluxo da inclusão de peça

```mermaid
sequenceDiagram
    participant App as App F42
    participant Ctl as OrdemServicoItemController
    participant Svc as OrdemServicoItemService
    participant Est as MovimentacaoEstoqueService
    participant DB as MySQL
    App->>Ctl: POST /ordens-servico/{id}/itens-pecas (JWT)
    Ctl->>Ctl: Bean Validation (400 sem abrir transação)
    Ctl->>Svc: incluirPeca(id, request, sub do JWT)
    Svc->>DB: SELECT OS FOR UPDATE (espera até 3 s)
    Svc->>Svc: OS existe (404), status permite (409)
    Svc->>DB: SELECT peça FOR UPDATE (espera até 3 s)
    Svc->>Svc: existe (404), ativa, limite e saldo (422)
    Svc->>DB: INSERT item com preco_venda congelado
    Svc->>Est: registrar(peça, SAIDA, -quantidade, motivo, autor, OS)
    Est->>DB: UPDATE saldo e INSERT movimentação
    Svc->>DB: SUM(subtotal) por tipo, UPDATE totais da OS
    Svc->>DB: COMMIT (libera os dois locks)
    Ctl-->>App: 201 com o detalhe
    Note over Svc,DB: Qualquer exceção desfaz item, saldo, movimentação e total
```

### Consequências

* Bom, porque total, desconto, status e estoque são checados e gravados sobre valores que ninguém mais está mudando.
* Bom, porque duas inclusões compatíveis na mesma OS passam as duas, uma depois da outra, sem 409.
* Bom, porque não há migration, coluna nem dependência nova.
* Bom, porque F20 e F21 herdam a mesma porta de entrada (`buscarParaAtualizar` da OS).
* Ruim, porque a regra 2 é fácil de quebrar numa refatoração e o erro é silencioso (total errado, sem exceção). O IT de P3 existe para isso.
* Ruim, porque uma requisição pode esperar dois locks, até 6 s, segurando uma conexão do pool.
* Ruim, porque escritas na mesma OS viram fila. Na oficina, poucas pessoas editam a mesma OS ao mesmo tempo.
* Ruim, porque o total gravado é um valor derivado: `UPDATE` manual no banco pode deixá-lo errado até a próxima escrita da OS.

### Confirmação

ITs com Testcontainers e MySQL 8.4, com transações reais (sem `@Transactional` na classe de teste):

* Duas inclusões simultâneas na mesma OS (serviços ou peças diferentes): dois 201 e `valor_total` igual à soma real. Cobre P1, P2 e P3.
* Desconto e remoção simultâneos na mesma OS: uma das duas é recusada com 422 e o desconto nunca passa da soma.
* Saldo 3 e duas inclusões simultâneas de 2 em OS diferentes: um 201, um 422 `ESTOQUE_INSUFICIENTE`, saldo final 1.
* Falha forçada em `MovimentacaoEstoqueRepository.save`: 0 itens, 0 movimentações, saldo e total iguais.
* Inclusão e remoção da mesma peça: uma `SAIDA` e uma `ENTRADA` com o mesmo `ordem_id`, saldo igual ao inicial e `SUM(quantidade)` igual ao saldo.
* Lock da OS preso por outra sessão além de 3 s: 409 `GRAVACAO_SIMULTANEA` e nada gravado.
* `subtotal` não nulo no corpo do 201.
* Revisão de PR: `OrdemServicoItemService` não injeta `MovimentacaoEstoqueRepository`, e todo método de escrita começa por `buscarParaAtualizar`.

## Prós e contras das opções

### A. Só o lock da peça

* Bom, porque já existe e não acrescenta espera.
* Neutro, porque resolve o estoque (P4), que é só parte do problema.
* Ruim, porque duas inclusões na mesma OS dão deadlock (P1), e desconto e status ficam sem proteção.

### B. Lock na OS e depois na peça

* Bom, porque atende F1 a F6 com um método de repository.
* Neutro, porque reaproveita o limite de 3 s e o 409 que já existem.
* Ruim, porque depende da ordem das consultas (P3) e soma duas esperas.

### C. `@Version` na OS

* Bom, porque não segura lock entre leitura e gravação e detecta qualquer escrita perdida.
* Neutro, porque a coluna `versao` é aditiva e simples.
* Ruim, porque exige migration, devolve 409 para edições compatíveis e pede tratamento novo no handler e na F42. O deadlock da FK (P1) continuaria possível.

### D. Total só em leitura

* Bom, porque não existe valor derivado para ficar errado.
* Neutro, porque a soma por OS é barata neste volume.
* Ruim, porque a listagem da F06a passaria a somar itens por linha, `valor_total` da V2 ficaria sem uso e o desconto continuaria precisando de lock.

## Mais informações

* **Risco residual 1:** remoção de item de serviço e mudança de desconto não deixam histórico no banco, só linha de log com `ordemId`, valores e `usuarioId`. Para peça, a movimentação guarda autor e data. Se a oficina pedir auditoria de desconto, é feature nova.
* **Risco residual 2:** estorno que passe de 2.147.483.647 unidades falha em `Math.addExact`, responde 500 e desfaz tudo. Não é alcançável no uso real.
* **Descartado agora:** `CHECK` de `quantidade > 0` nas junções e de `desconto >= 0` na OS. Seria a V16, com checagem prévia dos dados; a única porta de escrita é o service, coberto por IT. Reavaliar se outra aplicação gravar nessas tabelas.
* Pendências: aceite da pessoa; revisão do VIGIA; ANCORA confirmar o tamanho do pool para espera de até 6 s.
* Revisitar se aparecer 409 `GRAVACAO_SIMULTANEA` em uso normal ou se outra aplicação passar a gravar na OS.
