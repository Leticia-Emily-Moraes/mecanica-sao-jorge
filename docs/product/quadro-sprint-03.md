# Quadro da Sprint 03: Catálogo e Estoque

- Autor: PRUMO (gestão de projeto)
- Data: 2026-11-26 (revisão 2, após a revisão humana de 26/11, 23:03)
- Meta da sprint: catálogo de serviços e peças com movimentação e alerta de estoque mínimo.
- Origem da correção: instrução do comandante (remover F13, devolver F06 à Sprint 04 e F07 à Sprint 05, registrar o corte da F05, mostrar o paralelismo F05 e F17).
- Como ler: "Verificado" é o que li no repositório (`git ls-tree`, `git grep`, `docs/`). O restante é registro do card e está marcado como tal.

## 1. Mudança no quadro

| Item | Antes | Agora | Motivo |
|---|---|---|---|
| F13 | Sprint 03 (duplicata da F17) | **removida do quadro** | Duplicata da F17; sem trabalho próprio, não fica listada |
| F06 (OS, listar) | Sprint 03 | **Sprint 04** | OS depende do catálogo pronto; a baixa automática de estoque na OS já é da Sprint 04 |
| F07 (parcelas e pagamentos) | Sprint 03 | **Sprint 05** | Depende de OS (F06) |
| F05 | card único, 29 critérios | **F05a: só `GET /api/v1/servicos`** (critérios 1 a 6) | Revisão humana de 24/11 |
| POST e PUT de serviço | dentro da F05 | **saem da F05**: F11 (POST) e F12 (PUT, ativar/inativar) | Critérios 7 a 10 |
| Peças (GET, POST, PUT) | dentro da F05 | **saem da F05**: F17 (GET), F14 (POST), F15 (PUT) | Critérios 11 a 19 |
| Movimentação de estoque | dentro da F05 | **sai da F05**: F16 | Critérios 20 a 29 |

Features da Sprint 03 depois da correção: **F05 (F05a), F11, F12, F14, F15, F16, F17**, mais a F36 (front), liberada pelo protótipo F27. São 7 com trabalho próprio mais a F36.

Ressalva sobre F06: já existem ramos de documentação (`docs/f06a-bussola-prd-os-listar`, `docs/f06a-cartografo-adrs`). É trabalho feito e não é reaberto; só a data sai desta sprint. Decisão de entrar na `main` antes da Sprint 04 é da pessoa.

## 2. F05 e F17 correm em paralelo e dividem a sequência de migrations

| | F05a (serviços, GET) | F17 (peças, GET) |
|---|---|---|
| Migration | **V9** `adicionar_nome_em_servicos` (ADR-033) | **V10** `pecas.nome` + collation de `pecas` (ADR-032) |
| Contrato compartilhado | cria `Paginacao` e o contrato de lista (ADR-017, ADR-032) | reaproveita o contrato (ADR-032, ADR-040) |
| Pode ir para a `main` sozinha? | sim | **não antes da V9**: Flyway sem `outOfOrder` recusa número menor depois de maior |

Sequência de migrations a fechar (pedido da revisão humana): **V9 (F05a) → V10 (F17) → V11 (F06a, Sprint 04)**. A V11 é da F06a (ADR-038) e a F06a saiu da Sprint 03: a V11 **não entra antes da V9 e da V10**. Verificado em 26/11: a V9 aparece em `test/f17-crivo-cobertura-pecas-listar` e em `docs/f06a-cartografo-adrs`; no ramo `docs/f05a-prd-servicos-listar` a pasta de migrations só chega à V4. As V5 a V8 (F03c, ADR-020, F04, F10) também ainda não estão na `main`.

Consequência para a data: paralelo não é independente. A F17 herda o contrato da F05a; se o aceite dos ADR-017, 032, 033, 041 e 042 atrasar, as duas atrasam juntas (R1, R2).

## 3. Cadeia de dependência (visível até a F36)

```
F00 > F02 (Sprint 01, aprovadas)
        |
        +--> F05a (GET servicos) --> F11 (POST) --> F12 (PUT, ativar/inativar) ---+
        |        |  V9 + contrato de lista                                        |
        |        v  (paralelas; dividem V9 -> V10 e o contrato)                   +--> F36 (telas)
        +--> F17 (GET pecas) -----> F14 (POST) --> F15 (PUT)                      |
                                               +--> F16 (movimentacao) -----------+
                                                                                  ^
F27 (prototipo alta fidelidade, Catalogo e Estoque) ------------------------------+ (libera o front)

Fora da sprint: F06 (Sprint 04), F07 (Sprint 05)
```

| Cadeia | Ordem | Quem bloqueia quem |
|---|---|---|
| Serviços | F05a > F11 > F12 | F11 depende do contrato de lista da F05a; F12 depende da F11 |
| Peças | F17 > F14 > F15 e F16 | F14 depende da lista F17; F15 e F16 podem andar em paralelo entre si |
| Entre cadeias | F05a e F17 em paralelo | só compartilham migration (V9 antes de V10) e contrato de lista |
| Front | F36 | espera as duas cadeias **e** o protótipo F27 aprovado |

Não verificado: a ordem F17 > F14 > F15 e F16 vem da instrução do comandante; não há PRD de F11, F12, F14, F15 e F16 em `docs/product/`. Os critérios 7 a 29 estão redistribuídos em `F05a-criterios-redistribuidos.md` (ramo `docs/f05a-prd-servicos-listar`).

## 4. Pontos da revisão humana de 26/11 (F05a)

| Ponto | Situação | Dono | Próximo passo |
|---|---|---|---|
| Crit. 3: próxima página | Aceito derivar de `pagina + 1 < totalPaginas` | BUSSOLA | Reescrever o texto do critério no card; campo explícito exigiria decidir antes o contrato do ADR-017 |
| Crit. 4: `ativo=1`, `yes`, `on` | **Aberto**: contrato ou 400? | BUSSOLA / CARTOGRAFO | Decidir e cobrir com teste. Confirmado pela revisão (curl): `ativo=true` traz 23 ativos; sem filtro, 25 |
| Crit. 5: 401 | **Mantido aberto**; só vale para `GET /servicos` (7 variações de token) | CRIVO | Repetir com peças e movimentações quando F17 a F16 entregarem |
| Crit. 6: 500 | Atendido com MySQL parado; resposta levou ~30 s | CARTOGRAFO / ANCORA | Decidir se 30 s é aceitável ou se entra timeout |
| Tarefa 1 | Vale só para `servicos.nome` (V9) | ESPRESSO | `pecas.nome` e `movimentacoes_estoque.quantidade` ficam com F17 e F16 |
| CI | Checkstyle e Spotless a corrigir | ESPRESSO / ANCORA | Antes da aprovação |
| Documentos | PRD revisão 3 e registro dos critérios 7 a 29 a gravar | BUSSOLA | Antes da aprovação |
| ADRs | Aceitar 017, 032, 033, 041 e 042 | pessoa | Antes da aprovação; destrava R1 |

Os números de curl e de variações de token vêm do texto da revisão humana; não os reexecutei.

## 5. Estado por item (só o que foi verificado)

| Item | Estado | Evidência |
|---|---|---|
| F05a | PRD e registro dos critérios 7 a 29 em ramo; ADRs sem aceite; sem merge na `main` | ramos `docs/f05a-*` |
| F11, F12, F14, F15, F16 | sem PRD, sem código | nenhum arquivo no repositório |
| F17 | PRD e ADR-040 em ramo de documentação; teste de cobertura em ramo | ramos `docs/f17-*`, `test/f17-crivo-cobertura-pecas-listar` |
| F36 | não iniciada; depende da F27 | ramo `docs/f27-prototipo-catalogo-estoque` existe (estado não verificado) |

## 6. Riscos e impedimentos

| ID | Risco / bloqueio | Impacto na data | Dono | Registrado em |
|---|---|---|---|---|
| R1 | ADR-017, 032, 033, 041 e 042 sem aceite com código já escrito (V9, `Paginacao`) | F11 e F17 não devem herdar contrato sem aceite; atrasa as duas cadeias | CARTOGRAFO / pessoa | 2026-11-26 |
| R2 | Ordem de merge V9 → V10 → V11 não fechada; F05a e F17 em paralelo | merge fora de ordem quebra o Flyway e trava as duas | ESPRESSO / ANCORA | 2026-11-26 |
| R3 | D3 (estoque inicial gera ENTRADA) sem resposta | bloqueia o início da F14 | BUSSOLA / pessoa | 2026-11-26 |
| R4 | D2 (destaque do estoque baixo) trava a F17; D5 (anonimização na saída do funcionário) trava o histórico da F16 em produção (LGPD art. 15, 16, 18 VI) | F17 e F16 | BUSSOLA / VIGIA | 2026-11-26 |
| R5 | Colisão de acento em `uq_pecas_codigo` após collation nova; o registro dos critérios cita "V10, ADR-036" para a collation e o ADR-032 também reserva a V10 para `pecas` (numeração a conferir) | pode falhar a migration da F14 | CARTOGRAFO / CORRENTE | 2026-11-26 |
| R6 | Crit. 5 aberto fora de `GET /servicos`; crit. 4 sem decisão sobre `ativo=1/yes/on`; crit. 6 com ~30 s | não tratar a F05a como pronta | CRIVO / BUSSOLA | 2026-11-26 |
| R7 | Duas cadeias sequenciais e F36 no fim: pouca folga | se F14 atrasar, F15, F16 e F36 escorregam juntas | PRUMO | 2026-11-26 |
| R8 | Checkstyle e Spotless falham no CI | bloqueia a aprovação da F05a | ESPRESSO | 2026-11-26 |

Datas e pontos: não há estimativa em pontos nem data nos documentos que li; **não inventei**. Pendente: estimar F11 a F17 para fechar a data da sprint.

## 7. Atualização de status (curta)

- **Entrou:** F05a (só leitura de serviços); registro dos critérios 7 a 29; paralelismo F05a e F17 explícito.
- **Saiu:** F13 (removida, duplicata da F17); F06 (Sprint 04); F07 (Sprint 05); POST, PUT, peças e movimentação saíram da F05 para F11, F12, F14, F15, F16 e F17.
- **Travou:** aceite dos ADRs 017, 032, 033, 041 e 042; ordem V9 → V10 → V11; Checkstyle e Spotless; D3 antes da F14.
