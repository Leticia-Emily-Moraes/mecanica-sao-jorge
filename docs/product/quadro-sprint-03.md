# Quadro da Sprint 03: Catálogo e Estoque

- Autor: PRUMO (gestão de projeto)
- Data: 2026-11-26
- Meta da sprint: catálogo de serviços e peças com movimentação e alerta de estoque mínimo.
- Origem da correção: instrução do comandante (tirar F06 e F07, manter F13 como duplicata da F17, deixar visível a cadeia até a F36).
- Como ler: "Verificado" é o que li no repositório (`git log --all`, `docs/product/`). O restante é registro do card e está marcado como tal. Não há arquivo de quadro anterior versionado no repositório; este é o primeiro registro.

## 1. Mudança no quadro

| Item | Antes | Agora | Motivo |
|---|---|---|---|
| F06 (OS, listar) | Sprint 03 | **fora da Sprint 03**, vai para a Sprint 04 | OS depende de catálogo pronto e a baixa automática de estoque na OS já está na Sprint 04 |
| F07 (parcelas e pagamentos) | Sprint 03 | **fora da Sprint 03**, vai para a Sprint 04 ou posterior | Instrução do comandante; depende de OS |
| F13 | Sprint 03 | **mantida como duplicata da F17**, sem trabalho próprio | Instrução do comandante |
| F05 | card único com 29 critérios | corte em **F05a** (só `GET /api/v1/servicos`) | Revisão humana de 24/11; critérios 7 a 29 redistribuídos |

Features da Sprint 03 depois da correção: **F05, F11, F12, F13 (duplicata), F14, F15, F16, F17**, mais a F36 (front) liberada pelo protótipo F27. São 7 com trabalho próprio mais a duplicata.

Ressalva: a F06a já tem ramos de documentação (`docs/f06a-bussola-prd-os-listar`, `docs/f06a-cartografo-adrs`) e commits de teste/contrato no histórico. Isso é trabalho já feito, não é reaberto; só a data de entrega sai desta sprint. Quem decide se esse código entra na `main` antes da Sprint 04 é a pessoa.

## 2. Cadeia de dependência (visível até a F36)

```
F00 > F02 (Sprint 01, aprovadas)
        |
        v
      F05 (F05a: GET servicos) > F11 (POST servico) > F12 (PUT, ativar/inativar) ---+
                                                                                    |
      F17 (GET pecas)  > F14 (POST peca) > F15 (PUT peca)                           +--> F36 (telas do app)
                                         > F16 (movimentacao de estoque) -----------+
      F13 = duplicata da F17 (nao executar)                                         ^
                                                                                    |
      F27 (prototipo de alta fidelidade do Catalogo e Estoque) --------------------+ (libera o front)
```

| Cadeia | Ordem | Quem bloqueia quem |
|---|---|---|
| Serviços | F05 > F11 > F12 | F11 depende do contrato de lista da F05; F12 depende da F11 |
| Peças | F17 > F14 > F15 e F16 | F14 depende da lista F17; F15 e F16 dependem da criação da F14 (F15 e F16 podem andar em paralelo entre si) |
| Front | F36 | espera as duas cadeias **e** o protótipo F27 aprovado |

Dependências que o repositório confirma (lidas no PRD da F05a e no ADR-040): F05a antes de F17 (contrato de paginação, ADR-032 e ADR-040); F05a bloqueia F11, F12 e F36.
Não verificado: a ordem F17 > F14 > F15 e F16 vem da instrução do comandante; nenhum PRD de F11, F12, F14, F15 e F16 existe em `docs/product/` (só `F05a-servicos-listar.md` e `F05a-criterios-redistribuidos.md`, no ramo `docs/f05a-prd-servicos-listar`).

## 3. Estado por item (só o que foi verificado)

| Item | Estado | Evidência |
|---|---|---|
| F05a | PRD e registro dos critérios 7 a 29 gravados; ADR-032, ADR-033 e ADR-017 sem aceite; sem merge na `main` | commits `45d0a14`, `ca896f4`, `a3c26af` (ramos F05a); `main` em `00f3236` não os contém |
| F11, F12, F14, F15, F16 | sem PRD, sem código | nenhum arquivo no repositório |
| F17 | PRD e ADR-040 em ramo de documentação | ramos `docs/f17-*` |
| F36 | não iniciada; depende da F27 | ramo `docs/f27-prototipo-catalogo-estoque` existe (estado do protótipo não verificado) |

## 4. Riscos e impedimentos

| ID | Risco / bloqueio | Impacto na data | Dono | Registrado em |
|---|---|---|---|---|
| R1 | ADR-032, ADR-033 e ADR-017 implementados antes do aceite (V9 e `Paginacao`) | F11 e F17 não devem herdar contrato sem aceite; atrasa a cadeia inteira | CARTOGRAFO / pessoa | 2026-11-26 |
| R2 | Números de migration 5 a 8 reservados em outros ramos; V9 depende da ordem de merge | merge fora de ordem quebra o Flyway; trava F05a e quem herda | ESPRESSO / ANCORA | 2026-11-26 |
| R3 | D3 (estoque inicial gera ENTRADA) sem resposta | bloqueia o início da F14 | BUSSOLA / pessoa | 2026-11-26 |
| R4 | D2 (destaque do estoque baixo) e D5 (anonimização na saída do funcionário) abertas | D2 trava a F17; D5 trava o histórico da F16 em produção (LGPD art. 15, 16, 18 VI) | BUSSOLA / VIGIA | 2026-11-26 |
| R5 | Colisão de acento em `uq_pecas_codigo` após a collation nova | pode falhar a migration da F14 | CARTOGRAFO / CORRENTE | 2026-11-26 |
| R6 | Critérios 5 e 6 da F05a seguem abertos (401 só vale para servicos; 500 com MySQL parado nunca testado) | não tratar a F05a como pronta | CRIVO | 2026-11-26 |
| R7 | Sprint com duas cadeias sequenciais e F36 no fim: pouca folga | se F14 atrasar, F15, F16 e F36 escorregam juntas | PRUMO | 2026-11-26 |

Datas de entrega por item: não há estimativa em pontos nem data nos documentos que li; **não inventei**. Pendente: a pessoa e o comandante estimarem F11 a F17 (pontos) para fechar a data da sprint.

## 5. Atualização de status (curta)

- **Entrou:** F05a (corte só de leitura de serviços), registro dos critérios 7 a 29.
- **Saiu:** F06 e F07 (para a Sprint 04 ou depois); F13 sem trabalho próprio (duplicata da F17).
- **Travou:** aceite dos ADR-032, ADR-033 e ADR-017; ordem de merge da V9; D3 antes da F14.
