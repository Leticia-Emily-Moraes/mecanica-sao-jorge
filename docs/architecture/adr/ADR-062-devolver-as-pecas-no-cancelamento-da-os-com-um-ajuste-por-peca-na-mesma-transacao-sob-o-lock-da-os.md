---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA, ANCORA]
---

# Devolver as peças no cancelamento da OS com um AJUSTE por peça, na mesma transação e sob o lock da OS

Histórico de status:

* 2026-12-24: proposto (F20, CARTOGRAFO). Evidência em `mysql:8.4` (8.4.13, `REPEATABLE-READ`) nesta data. VIGIA e ANCORA ainda não revisaram.
* 2026-12-24: revisto, ainda proposto, depois da revisão humana das 10:02. A regra 1 separa o log do efeito, entrou o risco residual 4 e a Confirmação ganhou a falha no `UPDATE` do status.

Vínculos: F20 (US-OS-24, US-OS-25, US-OS-STS-11 a 15). Par do ADR-061 (matriz e contrato). Usa sem mudar: ADR-047 (lock nas peças), ADR-050 (ponto único de movimentação), ADR-053 (movimentação imutável) e ADR-060 (lock da OS).

## Contexto e problema

A F19 baixa o estoque quando a peça entra na OS. Cancelar a OS sem devolver deixa o saldo menor que a prateleira. A pessoa dona do produto já decidiu que cancelar **devolve** as peças por `AJUSTE`, em vez de ser bloqueado. Falta decidir como gravar status, saldos e movimentações juntos, e como impedir que dois toques em "cancelar" devolvam as mesmas peças duas vezes.

### Premissas do card, conferidas no código (HEAD `00375b1`)

| Premissa | Resultado |
|---|---|
| 7. A baixa acontece na inclusão do item | **confirmada**: `OrdemServicoItemService.incluirPeca` grava `SAIDA`, e `removerPeca` grava `ENTRADA`. O que está na OS já foi baixado e ainda não voltou |
| 8. `AJUSTE` aceita quantidade positiva, motivo e OS | **confirmada** no método interno `MovimentacaoEstoqueService.registrar(peca, tipo, quantidade, motivo, usuarioId, ordem)` e no `CHECK` da V14 (`AJUSTE` diferente de zero) |
| D4. `AJUSTE` absoluto ou diferença | os dois existem. Em `registrarManual` (rota da F16) é a **contagem final**. Em `registrar` é a **diferença com sinal**. O cancelamento usa só o segundo |

### Evidência

Tabelas mínimas (`os`, `itens`, `pecas`, `mov`) num contêiner descartável, sem dado real. OS 1 em `EM_ANDAMENTO` com a peça 1 em dois itens (1 + 1) e a peça 2 em um item (1). Saldos iniciais 8 e 3.

| # | Cenário | Resultado |
|---|---|---|
| C1 | Dois cancelamentos simultâneos lendo o status **sem** lock | os dois leram `EM_ANDAMENTO`; 4 movimentações; saldos **12 e 5**: devolução em dobro |
| C2 | Os mesmos, com `SELECT ... FOR UPDATE` na OS | o segundo esperou e leu `CANCELADA`; 2 movimentações; saldos 10 e 4 |
| C3 | OS 1 e OS 2 com as mesmas peças, canceladas juntas, peças travadas em ordem de `id` | as duas confirmaram, sem deadlock; saldos 11 e 5 |
| C4 | Falha (1452) na segunda movimentação | nada ficou: OS em `EM_ANDAMENTO`, saldos 8 e 3, 0 movimentações |
| C5 | Lock por `id IN (1,2) ORDER BY id FOR UPDATE` em tabela de 4 peças | `performance_schema.data_locks` mostra trava só nas linhas 1 e 2 |
| C6 | Índice único funcional em `ordem_id` e `peca_id` quando `AJUSTE` | aceita `SAIDA` repetida e `AJUSTE` sem OS; recusa o segundo `AJUSTE` da mesma peça na mesma OS com `1062` |
| C7 | Consulta de auditoria da Confirmação | 0 linhas com lock; sem lock, aponta as duas peças, com sobra 2 e 1 |

Não verificado nesta etapa: o mesmo pelo Hibernate e pela API. Fica para os ITs da Confirmação.

## Fatores de decisão

* F1. Atomicidade: falha em qualquer gravação deixa status igual, saldos iguais e 0 movimentações (STS-13).
* F2. Devolução única: N cancelamentos da mesma OS, em sequência ou simultâneos, geram 1 devolução; os outros recebem 422 (STS-14).
* F3. Um `AJUSTE` por peça distinta, com a quantidade total da peça na OS (STS-11).
* F4. Saldo e histórico coerentes: por OS cancelada e peça, a soma das movimentações é zero.
* F5. Custo: 0 migrations e 0 dependências novas.

## Opções consideradas

* A. Conferir o status sem lock (`findById`) e devolver.
* B. Lock pessimista na OS, conferência sob o lock e tudo numa transação.
* C. Lock otimista com `@Version` em `OrdemServico`.
* D. `UPDATE` condicional (grava `CANCELADA` só se a origem ainda for a lida) e devolver quando 1 linha mudar.
* E. B mais um índice único no banco como segunda barreira.

## Resultado da decisão

Opção escolhida: "B", porque atende F1 a F5 com o método de lock que a F19 já criou. C2, C3 e C4 mostram F1 e F2 no banco.

* A falha F2 (C1).
* C falha F5 (coluna de versão) e responde 409 a quem deveria receber 422.
* D atende F2, mas foge da porta única do ADR-060: um `UPDATE` direto deixa a entidade em memória com o status velho e cria outra forma de escrever na OS.
* E atende F1 a F4 (C6), mas falha F5: exige a V16, número hoje reservado à F12, e trava um segundo `AJUSTE` legítimo ligado à mesma OS. Fica como opção se outra aplicação passar a gravar movimentações.

### Regras normativas

1. **Uma transação só.** `OrdemServicoStatusService` abre `@Transactional`; `registrar` entra nela (`REQUIRED`). Proibido `REQUIRES_NEW`, `@Async` ou evento depois do commit para gravar status, saldo ou movimentação. Só o log `ACEITA` sai depois do commit (ADR-061, regra 10).
2. **Ordem fixa:**
   1. ler o autor do `sub` do JWT;
   2. `buscarParaAtualizar(ordemId)`, a primeira consulta (404 se vazio);
   3. conferir a transição pelo mapa do ADR-061 (422 se recusada, sem tocar em peça);
   4. se o destino for `CANCELADA`, somar as peças da OS (regra 3);
   5. travar as peças (regra 4);
   6. chamar `registrar` uma vez por peça (regra 5);
   7. gravar o status, registrar o log para depois do commit e devolver o detalhe.
3. **Soma no banco, sem carregar a peça.** Consulta nova em `OrdemServicoPecaRepository`: `peca.id` e `sum(quantidade)` por OS, agrupada e ordenada por `peca.id`. Não usar `listarPorOrdem`, que traz a peça por `join fetch` **antes** do lock (ADR-060, regra 4). `SUM` volta como `Long`: converter com `Math.toIntExact`.
4. **Lock das peças numa consulta só.** Método novo em `PecaRepository` com `PESSIMISTIC_WRITE`, `where p.id in :ids order by p.id` (ADR-047, regra 5). Se voltarem menos peças que ids, lançar `IllegalStateException`: a FK impede, e seguir em frente perderia estoque. OS sem peças não chama a consulta nem `registrar` (STS-12).
5. **Movimentação.** `registrar(peca, AJUSTE, +total, "Cancelamento da OS <id>", autor, ordem)`, com o prefixo em constante. Nunca `registrarManual`: ali 2 significaria "o saldo final é 2".
6. **Motivo sem dado pessoal.** Só o texto fixo e o id da OS. Nada do corpo da requisição entra no motivo.
7. **Peça inativa também volta** (ADR-060, regra 7): o item físico existe.
8. **Itens continuam na OS.** Cancelar não apaga item nem muda valor, desconto ou total. As linhas de `SAIDA` originais não são alteradas.
9. **Falha desfaz tudo.** Não há `try/catch` em volta de `registrar` nem devolução parcial. Não há nova tentativa automática (ADR-027).

### Por que não há segundo caminho de devolução

| Caminho | Barreira |
|---|---|
| Cancelar de novo, em sequência ou ao mesmo tempo | origem lida sob lock é `CANCELADA`: 422 (C2) |
| Remover o item depois de cancelar | `permiteAlteracao()` falso: 409 `OS_STATUS_NAO_EDITAVEL` |
| Remover o item e cancelar ao mesmo tempo | as duas travam a OS primeiro. Se a remoção vence, a soma já não inclui o item; se o cancelamento vence, a remoção recebe 409 |
| Incluir peça e cancelar ao mesmo tempo | igual: ou a peça entra e é devolvida, ou a inclusão recebe 409 |
| Reabrir e cancelar de novo | `CANCELADA` é final (ADR-061, T3). **Se T3 mudar, este ADR precisa ser revisto** |
| Ajuste manual da F16 depois do cancelamento | não há barreira: é decisão de quem conta o estoque, com autor e motivo gravados |

### Fluxo do cancelamento

```mermaid
sequenceDiagram
    participant App
    participant Ctl as OrdemServicoStatusController
    participant Svc as OrdemServicoStatusService
    participant Est as MovimentacaoEstoqueService
    participant DB as MySQL
    App->>Ctl: PATCH status CANCELADA (JWT)
    Ctl->>Svc: mudar status, com o sub do JWT
    Svc->>DB: SELECT OS FOR UPDATE (espera até 3 s)
    Svc->>Svc: existe (404), transição permitida (422)
    Svc->>DB: SUM(quantidade) por peça da OS
    Svc->>DB: SELECT peças FOR UPDATE em ordem de id (até 3 s)
    loop uma vez por peça
        Svc->>Est: registrar AJUSTE com o total da peça
        Est->>DB: UPDATE saldo e INSERT movimentação
    end
    Svc->>DB: UPDATE status e COMMIT (libera os locks)
    Ctl-->>App: 200 com o detalhe
    Note over Svc,DB: Qualquer exceção desfaz status, saldos e movimentações
```

### Ameaças e dado pessoal

| Ameaça (STRIDE) | Vetor | Mitigação | Verificação |
|---|---|---|---|
| Tampering | dois toques ou reenvio do cancelamento para inflar o saldo | lock da OS e origem sob lock | IT concorrente e STS-14 |
| Tampering | mandar quantidade no corpo para devolver mais | o corpo só tem `status`; a quantidade vem do banco | revisão do DTO |
| Repudiation | negar o cancelamento | movimentação imutável com autor, data e OS. **OS sem peças não deixa autor** (ADR-061, risco 1) | STS-11 |
| Information disclosure | nome, placa ou telefone no motivo | motivo fixo com o id | STS-15 |
| Denial of service | OS com muitas peças prende os saldos de outras OS | locks só até o commit; espera de 3 s e 409 | ITs da F19 |

Dado pessoal: o único gravado é `movimentacoes_estoque.usuario_id`, já tratado no ADR-053. Finalidade: auditoria de estoque. Base legal: LGPD art. 7º, IX. Retenção: 5 anos contados do fim do exercício, proposta e à espera da P20 do registro LGPD. `registrar` também loga o `usuarioId`, como em toda movimentação.

### Consequências

* Bom, porque a segunda pessoa a cancelar recebe a regra de negócio (422), e não um conflito técnico.
* Bom, porque reaproveita `registrar`, os `CHECK`s da V14 e o lock da F19, sem migration.
* Bom, porque `AJUSTE` separa, no histórico da peça, cancelamento de remoção de item (`ENTRADA`).
* Ruim, porque relatório de consumo por peça precisa descontar `AJUSTE` com OS, além de `ENTRADA` com OS.
* Ruim, porque cancelar trava todas as peças da OS até o commit, e outra OS com a mesma peça espera.
* Ruim, porque a proteção vale só para quem passa pela API: `UPDATE` ou `INSERT` manual no banco não é barrado.

### Risco residual

1. **Peça já consumida.** O sistema devolve ao saldo tudo o que está na OS, mesmo o que foi instalado ou usado (óleo, por exemplo). Está fora do escopo do card, mas deixa saldo maior que a prateleira até alguém fazer o ajuste manual. A tela deve avisar antes de confirmar.
2. **Refatoração que leia antes do lock** volta ao cenário C1 sem erro visível. O IT concorrente existe para isso.
3. **Saldo acima de 2.147.483.647** falha em `Math.addExact`, responde 500 e desfaz tudo. Não é alcançável no uso real.
4. **Log de estoque antes do commit.** `MovimentacaoEstoqueService.registrar` (F16) escreve `estoque.movimentar` antes do commit. No cancelamento desfeito, a linha `tipo=AJUSTE` aparece sem movimentação gravada (visto em execução em 2026-12-24). O banco fica certo; quem investigar pelo log precisa conferir a tabela. Corrigir afeta F14, F16 e F19: fica para card próprio.

### Confirmação

ITs com Testcontainers e MySQL 8.4, com transações reais (sem `@Transactional` na classe de teste):

* Peça A em dois itens e peça B em um: um `AJUSTE` por peça, com a soma, `ordem_id`, autor e motivo; saldos 8 para 10 e 3 para 4.
* Dois `PATCH` para `CANCELADA` soltos juntos, repetidos 20 vezes: um 200, um 422 e uma devolução só.
* Cancelamento e remoção de item soltos juntos, repetidos 20 vezes: a consulta de auditoria devolve 0 linhas nas duas ordens possíveis.
* Falha forçada ao gravar a **segunda** movimentação: status, saldos e contagem de movimentações iguais aos de antes.
* Falha forçada no `UPDATE` do status, depois de todas as movimentações: status, saldos e contagem iguais, sem linha `ACEITA`.
* OS sem peças: 200 e 0 movimentações. Peça inativa: devolvida.
* Teste unitário: transição recusada não chama a soma, o lock de peças nem `registrar`.
* Revisão de PR: `OrdemServicoStatusService` não injeta `MovimentacaoEstoqueRepository`, e a primeira consulta é `buscarParaAtualizar`.

Consulta de auditoria, para o IT e para conferência em produção. Esperado: 0 linhas.

```sql
SELECT m.ordem_id, m.peca_id, SUM(m.quantidade) AS sobra
FROM movimentacoes_estoque m
JOIN ordens_servico o ON o.id = m.ordem_id
WHERE o.status = 'CANCELADA'
GROUP BY m.ordem_id, m.peca_id
HAVING SUM(m.quantidade) <> 0;
```

## Prós e contras das opções

### A. Conferir sem lock

* Bom, porque é o código mais curto.
* Neutro, porque atende F1 e barra o segundo cancelamento quando ele vem depois do commit.
* Ruim, porque dois cancelamentos simultâneos devolvem em dobro (C1). Custo do descarte: um `SELECT ... FOR UPDATE` e a espera de quem chega depois.

### B. Lock na OS e conferência sob lock

* Bom, porque atende F1 a F5 e cobre também item incluído ou removido ao mesmo tempo.
* Neutro, porque a espera de 3 s e o 409 já existem.
* Ruim, porque depende da ordem das consultas e pode segurar uma conexão por até 6 s, somando OS e peças.

### C. `@Version`

* Bom, porque detecta qualquer escrita perdida na OS sem depender de disciplina.
* Neutro, porque a coluna é aditiva.
* Ruim, porque exige migration e devolve 409 a edições compatíveis. Custo do descarte: a proteção depende de todo service começar pelo lock.

### D. `UPDATE` condicional

* Bom, porque decide numa instrução, sem lock explícito.
* Neutro, porque também precisa de transação para as movimentações.
* Ruim, porque 0 linha alterada não separa 404 de 422 e cria uma segunda forma de escrever na OS. Custo do descarte: a leitura com lock antes da gravação.

### E. Lock mais índice único

* Bom, porque o banco barra a devolução dupla até de script manual (C6).
* Neutro, porque o índice não pesa neste volume.
* Ruim, porque exige migration, e o `1062` precisaria de tradução no service. Custo do descarte: script manual não é barrado; a consulta de auditoria só detecta depois.

## Mais informações

* Pendências: aceite da pessoa; revisão do VIGIA; ANCORA confirmar o pool para esperas de até 6 s.
* Revisitar se T1 ou T3 do ADR-061 mudarem, se outra aplicação gravar movimentações ou se a oficina quiser devolução parcial.
* ADRs relacionados: [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md), [ADR-047](ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md), [ADR-050](ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md), [ADR-053](ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md), [ADR-060](ADR-060-serializar-as-escritas-da-os-com-lock-na-os-antes-da-peca-e-recalcular-o-total-na-mesma-transacao.md) e [ADR-061](ADR-061-validar-as-transicoes-de-status-da-os-num-mapa-unico-no-service-usado-pelo-patch-e-pelo-get.md).
