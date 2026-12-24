---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA]
---

# Gravar data_fechamento da OS ao entrar em ENTREGUE ou CANCELADA

Histórico de status:

* 2026-12-24: proposto (F20, CARTOGRAFO), a pedido da revisão humana das 10:02. **Nada deste ADR é implementado antes do aceite.**

Vínculos: F20 (F06d). Responde ao T10 do ADR-061. Usa sem mudar: ADR-013 (migration aditiva), ADR-038 (que atribui a coluna à F20) e ADR-039 (instante em UTC).

## Contexto e problema

A F20 é a primeira feature que encerra uma OS, mas não guarda quando isso aconteceu. A política de dados conta 5 anos a partir do último evento do cliente, que inclui a entrega da OS (R1, seção 3 de `docs/security/politica-dados-pessoais-cliente.md`). O ADR-038 atribui `data_fechamento` à F20; o card não a cita. Cada OS encerrada sem a data perde a informação de vez. Gravar já ou deixar para depois?

## Fatores de decisão

* F1. Datas perdidas: 0 OS encerrada pela API sem data.
* F2. Retenção calculável por consulta à OS, sem depender de log (hoje sem persistência).
* F3. Custo: número de migrations, tabelas e classes novas.
* F4. Contrato do ADR-059 sem mudança.

## Opções consideradas

* A. Coluna `data_fechamento` em `ordens_servico`, gravada pelo service.
* B. Tabela de histórico de transições (origem, destino, autor e data).
* C. Manter como está.

## Resultado da decisão

Opção escolhida: "A", porque atende F1, F2 e F4 com o menor custo entre as que resolvem: uma migration e um campo, sem tabela nem classe nova. B também atende, mas o card a exclui (D1). C falha F1 e F2.

### Regras normativas

1. **Migration aditiva:** `ALTER TABLE ordens_servico ADD COLUMN data_fechamento TIMESTAMP NULL`. O número é o maior da `main` mais 1 na hora do rebase. O `overview.md` reserva a V16 para a F12 de forma provisória: quem entrar primeiro fica com ela.
2. **Quem grava:** só `OrdemServicoStatusService`, com o `Clock` que `MovimentacaoEstoqueService` já usa, ao entrar em `ENTREGUE` ou `CANCELADA`, na mesma transação do status. `FINALIZADA` não grava. Os dois estados são finais, então o valor nunca é trocado.
3. **Não sai na API** por enquanto: o detalhe do ADR-059 não muda. A tela que precisar abre a mudança de contrato.
4. **OS já encerrada antes da coluna** fica com `NULL`. Não inventar data; a rotina de descarte trata `NULL` em status final como "não descartar".

### Consequências

* Bom, porque o prazo de retenção passa a ter data de origem confiável.
* Bom, porque serve aos relatórios de prazo, que são foco do projeto.
* Ruim, porque ocupa um número de migration disputado com a F12.
* Ruim, porque não diz quem encerrou nem guarda as etapas intermediárias (ADR-061, risco residual 1).
* Ruim, porque `TIMESTAMP` vai só até 2038-01-19, limite já aceito no ADR-038.

### Risco residual

* Um `UPDATE` manual do status não preenche a data. Não proponho `CHECK` ligando as colunas, porque ele falharia com OS já encerrada sem data.
* A política cita "abertura ou entrega" como evento, e o ADR-061 conta também o cancelamento. O VIGIA precisa confirmar se `CANCELADA` conta. A coluna serve aos dois casos, porque o status diz qual foi.

### Confirmação

* IT: `ENTREGUE` e `CANCELADA` gravam a data; as outras transições deixam `NULL`; cancelamento desfeito deixa `NULL`.
* IT de migration: banco com OS anterior à coluna sobe com `NULL`.
* Conferência em produção, esperado 0 para OS encerrada depois da migration: contar status final com `data_fechamento` nula.

## Prós e contras das opções

### A. Coluna na OS

* Bom, porque é uma coluna e uma consulta simples.
* Neutro, porque o volume é pequeno e não pede índice.
* Ruim, porque guarda só o encerramento.

### B. Histórico de transições

* Bom, porque dá data, autor e tempo por etapa.
* Neutro, porque a data de encerramento sairia do último registro.
* Ruim, porque custa tabela, entidade, repositório e inventário LGPD do autor, fora do escopo do card. Custo do descarte: transições seguem sem autor.

### C. Manter como está

* Bom, porque não custa nada agora.
* Neutro, porque nenhum descarte automático roda hoje.
* Ruim, porque a perda é definitiva para cada OS encerrada até a coluna existir. Custo do descarte: uma migration na F20.

## Mais informações

* Dado pessoal: a data sozinha não identifica ninguém. Base legal e retenção são as da OS.
* Pendências: aceite da pessoa; VIGIA confirmar `CANCELADA` como evento; PRUMO avisar a F12 sobre o número.
* Revisitar se a feature de histórico de transições for aprovada.
* ADRs relacionados: [ADR-013](ADR-013-adotar-migrations-flyway-como-fonte-unica-de-verdade-do-schema.md), [ADR-038](ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md), [ADR-039](ADR-039-representar-data-e-hora-na-api-como-instant-utc-com-fuso-da-conexao-fixado.md) e [ADR-061](ADR-061-validar-as-transicoes-de-status-da-os-num-mapa-unico-no-service-usado-pelo-patch-e-pelo-get.md).
