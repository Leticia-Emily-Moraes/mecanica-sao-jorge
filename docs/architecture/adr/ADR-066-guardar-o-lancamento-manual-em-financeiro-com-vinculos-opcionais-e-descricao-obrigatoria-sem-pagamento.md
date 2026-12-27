---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA]
---

# Guardar o lançamento manual em `financeiro`, com vínculos opcionais e descrição obrigatória quando não há pagamento

Histórico de status:

* 2026-12-24: proposto (F32, CARTOGRAFO). VIGIA ainda não revisou.

Vínculos: F32; vale também para F22, F23, F31 e F43. Complementa o ADR-064 (F22, aceito; o arquivo chega à `main` com a F22) sem mudar nenhuma regra dele. Usa sem mudar: [ADR-003](ADR-003-versionar-schema-com-flyway-migrations-aditivas.md) (migration aditiva), [ADR-006](ADR-006-persistir-enum-de-dominio-como-string.md) (enum como texto), [ADR-052](ADR-052-contar-o-tamanho-de-texto-da-api-em-unidades-utf-16.md) (tamanho de texto) e [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md) (desserializador estrito). Os nomes no JSON são do [ADR-067](ADR-067-nomear-campos-do-json-em-camelcase-com-o-nome-completo-da-entidade-mais-id.md).

## Contexto e problema

A oficina precisa registrar dinheiro que entra ou sai sem ordem de serviço, como aluguel ou venda de sucata. O card pede uma entidade `Lancamento` e uma migration com valor, data, descrição e vínculos nuláveis. Parte disso já existe, e parte contradiz um ADR aceito. Qual é o modelo do lançamento, e o que sobra para a migration da F32?

Conferido no repositório em 2026-12-24 (HEAD `8709a4f` e ramo da F22 em `505a7fa`):

* A tabela `financeiro` existe desde a V2, com `tipo VARCHAR(10)`, `ordem_id` e `pagamento_id`, os dois já `NULL`. Não existe coluna `os_id`.
* A entidade `Financeiro` e o enum `TipoLancamento` (`ENTRADA`, `SAIDA`, `EnumType.STRING`) existem desde a F02. Não há classe `Lancamento` em nenhum ramo.
* A V17 da F22 cria `valor DECIMAL(10,2)`, `data_movimento DATE` e `uk_financeiro_pagamento`. A F22 **não está na `origin/main`** (referência local, sem `fetch`).
* O ADR-064, aceito, diz na regra 3: "A entidade continua `Financeiro`. Não se cria `Lancamento`".
* Só falta a coluna `descricao`.

## Fatores de decisão

* F1. Um lançamento manual é gravado com `ordem_id` e `pagamento_id` nulos (critério 03).
* F2. 0 regras do ADR-064 alteradas.
* F3. A F31 lista manuais e automáticos com 1 consulta, sem união de tabelas.
* F4. O banco recusa manual sem descrição e `tipo` em outra caixa, mesmo em `INSERT` direto.
* F5. Custo: 1 migration aditiva, 1 coluna nova, 0 dependências, 0 linhas alteradas em `registrarEntrada` da F22.

## Opções consideradas

* A. Manter `Financeiro`, acrescentar `descricao` e derivar a origem de `pagamento_id`.
* B. Criar ou renomear para a entidade `Lancamento`, como o card pede.
* C. Manter `Financeiro` e acrescentar a coluna `origem` (`MANUAL`, `PAGAMENTO`).
* D. Tabela própria `lancamentos_manuais`.
* E. Manter o schema como está depois da V17, sem descrição.

## Resultado da decisão

Opção escolhida: "A", porque é a única que atende F1 a F5.

* B falha F2. Custo: um ADR novo substituindo o ADR-064 e a troca do nome no código da F22, sem ganho no contrato, que já usa o termo lançamento.
* C falha F5: são 2 colunas e uma mudança em `registrarEntrada`, para guardar o que `pagamento_id` já informa.
* D falha F3 e cria um segundo ponto de escrita do caixa.
* E falha F4 e não entrega a feature.

### Regras normativas

1. **Nome.** Entidade `Financeiro`, enum `TipoLancamento`, repositório `FinanceiroRepository`, service `FinanceiroService`. "Lançamento" é o termo do contrato e da tela: `LancamentoManualRequest`, `LancamentoResponse`, `lancamentoId`.
2. **Origem derivada.** `pagamento_id` nulo é lançamento manual; preenchido é gerado por pagamento. Não há coluna de origem.
3. **Vínculos opcionais.** `ordem_id` e `pagamento_id` seguem `NULL`. O manual grava os dois nulos, sempre. O banco não proíbe manual com `ordem_id`: ligar uma despesa a uma OS no futuro não exigirá mudar o schema.
4. **Tipo.** `@Enumerated(EnumType.STRING)`, só `ENTRADA` e `SAIDA`. O sinal vem do tipo; `valor` é sempre positivo.
5. **Descrição.** `VARCHAR(255) NULL`. Obrigatória no manual, pela API e por `CHECK`. Nula no lançamento de pagamento, porque a F22 não a preenche. O texto é gravado literalmente, depois do aparo das pontas.
6. **Valor.** Fica `DECIMAL(10,2)`, o tipo da V17 e o mesmo de pagamentos: até 99.999.999,99. O card sugeria `DECIMAL(12,2)` "a confirmar". A recusa de 3 casas é da API: o MySQL arredonda 10,005 para 10,01 sem erro (prova D6 do ADR-064).
7. **Data.** `data_movimento`, sem hora. Hoje é calculado com o `Clock` injetado em `America/Sao_Paulo`. Data futura é recusada no service.
8. **Escrita.** `FinanceiroService.criarManual`, com `@Transactional` comum (`REQUIRED`), na mesma classe de `registrarEntrada`. Nenhuma outra classe chama `FinanceiroRepository.save`.
9. **Imutável.** Sem `PUT`, `PATCH` ou `DELETE` (ADR-064, regra 6).
10. **Uma rota.** O `POST /api/v1/financeiro` é só da F32. A F23 entrega leitura.

### Modelo

```mermaid
erDiagram
    ORDENS_SERVICO |o--o{ FINANCEIRO : "ordem_id, opcional"
    PAGAMENTOS |o--o| FINANCEIRO : "pagamento_id, opcional e unico"
    FINANCEIRO {
        bigint id PK
        varchar tipo "ENTRADA ou SAIDA (V2)"
        decimal valor "10,2 maior que zero (V17)"
        date data_movimento "sem hora (V17)"
        varchar descricao "255, nula so com pagamento (F32)"
        bigint ordem_id FK "nulo no manual"
        bigint pagamento_id FK "nulo no manual"
    }
```

### Migration da F32

Nome: `V<n>__adicionar_descricao_em_financeiro.sql`. O número é o maior da `main` mais 1, conferido depois da entrada da F22 (hoje seria V18).

```sql
ALTER TABLE financeiro
    ADD COLUMN descricao VARCHAR(255) NULL,
    ADD CONSTRAINT ck_financeiro_tipo_exato
        CHECK (CAST(tipo AS BINARY) IN (CAST('ENTRADA' AS BINARY), CAST('SAIDA' AS BINARY))),
    ADD CONSTRAINT ck_financeiro_manual_com_descricao
        CHECK (pagamento_id IS NOT NULL
               OR (descricao IS NOT NULL AND CHAR_LENGTH(TRIM(descricao)) > 0));
```

A F32 **não** recria `valor`, `data_movimento` nem os vínculos. O índice por data continua com a F31.

Prova em `mysql:8.4` (8.4.13), contêiner descartável, dado fictício, V1 a V16 aplicadas antes, depois a V17 da F22 e o DDL acima:

| # | Cenário | Resultado |
|---|---|---|
| A1 | `tipo = 'entrada'` só com os `CHECK`s da V2 | **aceito**: o `ck_financeiro_tipo` atual não diferencia caixa |
| B1 | `SAIDA` 1500.00, "Aluguel de novembro", sem vínculos | aceito, `ordem_id` e `pagamento_id` nulos |
| B2 | Descrição com `<script>` e `'; DROP TABLE` | aceito, texto literal |
| B3 | `tipo = 'entrada'` depois do DDL | erro `3819`, `ck_financeiro_tipo_exato` |
| B4, B5 | Manual sem descrição; só com espaços | erro `3819`, `ck_financeiro_manual_com_descricao` |
| B6, B7 | 256 letras; 255 emojis | erro `1406`; aceito |
| B8 | Valor zero | erro `3819` |
| B9 | 99999999.99; 100000000.00 | aceito; erro `1264` |
| C1 | Com `pagamento_id` e sem descrição, como a F22 grava | aceito |
| C2, C3 | Mesmo `pagamento_id` repetido; `pagamento_id` inexistente | erro `1062`; erro `1452` |

O C1 e o C2 rodaram com `FOREIGN_KEY_CHECKS = 0`, para não montar cliente, OS e parcela. O script rodou pelo cliente `mysql`. Flyway, Hibernate `validate` e API não foram exercitados.

### O que muda em relação ao card

| Card | Vale | Motivo |
|---|---|---|
| Entidade `Lancamento` | `Financeiro` | ADR-064, regra 3 |
| `os_id` | coluna `ordem_id`, campo `ordemServicoId` | V2 e ADR-067 |
| `pagamento_id` no JSON | `pagamentoId` | ADR-067 |
| Migration com valor, data e vínculos | só `descricao` e dois `CHECK`s | o resto já existe na V2 e na V17 |
| `DECIMAL(12,2)`, a confirmar | `DECIMAL(10,2)` | regra 6 |

### Ameaças e dado pessoal

| Ameaça (STRIDE) | Vetor | Controle | Resíduo |
|---|---|---|---|
| Spoofing | chamar sem token | JWT na rota, 401 antes do controller | nenhum identificado |
| Tampering | mandar `ordemServicoId` ou `pagamentoId` para simular recebimento | campos fora do DTO, ignorados; o service grava nulo | a resposta mostra `null`, mas quem não a lê não percebe |
| Tampering | SQL ou HTML na descrição | JPA parametrizado; texto literal; a tela mostra como texto | exportar para planilha no futuro precisa neutralizar `=`, `+`, `-` e `@` no início |
| Repudiation | negar ter lançado uma despesa | log com `lancamentoId` e `usuarioId` | sem autor no banco (risco 1) |
| Information disclosure | descrição ou valor em log ou erro | `toString` só com o nome da classe; mensagem fixa; log só com ids e tipo | todo usuário autenticado lê a descrição |
| Denial of service | corpo grande | limite de 255 na descrição | sem limite de requisições por usuário |
| Elevation of privilege | `FUNCIONARIO` lançar despesa | sem distinção de perfil nesta fase (CLAUDE.md) | aceito no card |

Dado pessoal: **entra** só pela `descricao`, texto livre que pode citar alguém ("Salário do João"). **Circula** entre o app, a API e `financeiro`. **Sai** no 201 desta rota e, no futuro, na F31 e na F23. Não vai para log nem para terceiro. Finalidade: controle financeiro e prestação de contas. Base legal proposta: art. 7º, II e IX. Retenção proposta: 5 anos a partir de `data_movimento`. As duas aguardam confirmação. Detalhe em [`lgpd-registro-dados-pessoais.md`](../../security/lgpd-registro-dados-pessoais.md).

### Consequências

* Bom, porque manual e automático ficam na mesma tabela, com o mesmo service e a mesma listagem.
* Bom, porque a migration da F32 cai para uma coluna e dois `CHECK`s.
* Bom, porque o banco barra manual sem descrição, inclusive em carga feita à mão.
* Ruim, porque a classe se chama `Financeiro` e o contrato fala em lançamento. Quem chega precisa ler a regra 1.
* Ruim, porque a obrigatoriedade da descrição depende de outra coluna, e a entidade não mostra isso. Só o `CHECK` e o DTO.
* Ruim, porque a F32 fica bloqueada até a F22 entrar na `main`.

### Risco residual

1. **Lançamento sem autor.** `financeiro` não tem `usuario_id`; quem lançou fica só no log. Vale para a F22 também. O autor das linhas antigas não se recupera depois. Recomendo decidir junto com o aceite.
2. **Lançamento errado não tem correção** pelo sistema nesta fase. A saída é um lançamento contrário, com descrição que explique.
3. **Envio duplicado** grava duas linhas: não há idempotência no servidor (premissa 8 do card). O app deve travar o botão.

### Confirmação

* IT (Testcontainers, MySQL 8.4): a migration sobe pelo Flyway com `ddl-auto: validate`; `information_schema` mostra `descricao`, `ordem_id` e `pagamento_id` como nuláveis.
* IT de `INSERT` direto: manual sem descrição e `tipo = 'entrada'` recusados pelo nome do `CHECK`.
* IT do `POST` com `ordemServicoId`, `pagamentoId`, `os_id` e `pagamento_id` no corpo: 201 e as duas colunas nulas no banco.
* Os ITs da F22 continuam verdes depois da migration, sem alteração.
* Revisão de PR: nenhuma classe `Lancamento`, e `FinanceiroRepository` injetado só no `FinanceiroService`.

## Prós e contras das opções

### A. `Financeiro` com `descricao` e origem derivada

* Bom, porque reaproveita tabela, entidade, enum e service.
* Neutro, porque a F31 calcula a origem com um teste de nulo.
* Ruim, porque uma terceira origem no futuro (importação, por exemplo) exigirá a coluna da opção C.

### B. Entidade `Lancamento`

* Bom, porque o código teria o mesmo nome do contrato e do card.
* Neutro, porque a tabela poderia continuar `financeiro`.
* Ruim, porque contraria um ADR aceito no mesmo dia e mexe em código em revisão.

### C. Coluna `origem`

* Bom, porque a origem fica explícita e aceita novos valores.
* Neutro, porque seguiria o ADR-006 como os outros enums.
* Ruim, porque `origem` e `pagamento_id` podem divergir, o que pede mais um `CHECK`.

### D. Tabela própria

* Bom, porque `descricao` seria `NOT NULL` sem condição.
* Neutro, porque o volume das duas tabelas é pequeno.
* Ruim, porque listagem, filtro, total e paginação da F31 passam a unir duas tabelas, e o `id` do lançamento deixa de ser único.

### E. Sem descrição

* Bom, porque dispensa migration e não cria texto livre com dado pessoal.
* Neutro, porque a F22 não depende da coluna.
* Ruim, porque um lançamento manual sem descrição não diz do que se trata.

## Mais informações

Decisões pedidas à pessoa dona do produto:

| Decisão | Recomendação | Se for a outra |
|---|---|---|
| Aceitar este ADR | aceitar | a F32 não começa |
| Despesa com data futura | recusar, como o card recomenda | cai a checagem do service, e o caixa passa a misturar previsto e realizado |
| Guardar o autor (`usuario_id`) | sim, em coluna nula, antes do uso real; exige linha no registro LGPD | aceitar o risco 1 por escrito |
| Limite da descrição | 255 na API. O protótipo da F29 usa 200 na tela, o que é compatível | reduzir para 200 muda o critério 08 |

* Retenção de 5 anos e base legal: confirmar com a contabilidade e com o VIGIA.
* Forma de pagamento no lançamento manual (D10 da F29) fica fora: o card não pede. Se entrar, é coluna nova.
* Contrato da rota e mensagens de erro: [`arquitetura-backend.md`](../arquitetura-backend.md), seção Financeiro / Pagamentos.
* Revisitar quando houver estorno, categoria, recorrência ou importação de extrato.
