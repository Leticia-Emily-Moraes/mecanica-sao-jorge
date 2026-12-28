# F43 · Comparação lado a lado com o F29

ESQUADRO, 2026-12-27, sobre o commit `3f54c6e`. Complementa [F43-divergencias-f29.md](F43-divergencias-f29.md): os códigos G, P, R, L e D são os já registrados ali; os códigos N são novos.

## Limites

- Capturas do app: iPhone de 440 pt, feitas pelo QA (`F43-capturas-qa/rodada-2/`) e, onde indicado, na rodada antiga (`F43-capturas-app/`). Não capturei telas nesta etapa.
- Frames: 360 de largura. Diferença causada só pela largura não foi contada.
- Medidas: `get_metadata` (nós `358:8435`, `358:8566`, `358:8611`, `357:8441`, `357:8449`, `358:9758`) e estilos do código. Tamanho de fonte estimado pela altura da caixa de texto. Espessura de borda dos botões não conferida. `get_design_context` não foi usado: a instrução exigida antes dele não pôde ser lida nesta sessão.
- Android, VoiceOver e teclado externo: não verificados. Fonte ampliada: só as capturas do QA.
- O F29 segue sem aprovação registrada no repositório.

Destino: **C** corrigir (ORLA) · **A** manter e registrar o aceite (quem decide) · **B** bloqueado por contrato. Nenhum item A está aceito.

## Divergências novas

| # | Onde | F29 | App | Origem no código (`apps/mobile/src/`) | Destino |
|---|---|---|---|---|---|
| N1 | FP5, FL2, FL4 | vazio e erro centrados na área livre | bloco encostado abaixo dos filtros; G3 está feito só em parte | `components/financeiro/section-error` (sem `flex`); `entries-section` (estado no cabeçalho da lista) | C |
| N2 | FP6 | chips inteiros com o aviso na tela | chips cortados embaixo com fonte padrão (parente do QA-08) | `components/ui/filter-chips/filter-chips.styles.ts`: `scroll` sem `flexShrink: 0` (causa provável, não testada) | C |
| N3 | FR5 | anel de foco no primeiro campo inválido (nó "Foco — primeiro campo inválido") | campo focado e campo só com erro têm a mesma borda de 2 px; só o cursor distingue | `components/ui/text-field/text-field.styles.ts` | C |
| N4 | FR1, FR4, FR5, FR8, FL1 | rótulo de campo escuro e em negrito (contradiz o G2) | rótulo cinza, peso médio | `text-field.styles.ts`, `label` | A |
| N5 | FR1, FR4, FR5, FR8 | 12 entre o campo e o bloco seguinte | 28 (16 de margem do campo mais 12 do formulário) | `text-field.styles.ts`, `container`; `payment-form.styles.ts` | C |
| N6 | FR5 | erros de um só tamanho (ícone 14, texto de 15 de altura) | erro da forma com ícone 18 e texto 13; erro dos campos com 12 e 12 | `payment-method-selector.styles.ts` | C |
| N7 | FR6 | campos brancos durante o envio | fundo cinza azulado | `text-field.styles.ts`, `inputRowDisabled` (`surface.skeleton`) | A |
| N8 | FR1, FR5, FL1 | caixa do campo com 48 (derivado da instância) | 46 (`size.field`, do design system) | `theme/tokens.ts` | A |
| N9 | FL1 | cartão: título 14, respiro 12, raio 8, altura 71 | título 15, respiro 14, raio 12, altura perto de 78 | `entry-card.styles.ts`; `ui/list-card/list-card.styles.ts` | A |
| N10 | FL2 | botão do vazio com 288 de largura | até 320 (`layout.dialogMaxWidth`) | `ui/state-view/state-view.styles.ts` | A |
| N11 | FD1 | 8 entre os cartões | 12 | `screens/entry-detail`: `DetailScroll gap="compact"` | A |

Recomendação para os itens A: manter, porque vêm de componentes ou tokens do design system usados em outras telas.

## Estados do app sem frame

- Falha ao atualizar com dados antigos (`F43-capturas-qa/rodada-2/parc-erro.png`): o aviso usa círculo com exclamação; o do FR4 usa triângulo.
- Indicador de atualização sobre a lista depois do pagamento.
- Conflito (409) e aviso de parcela alterada no reenvio (já registrados).
- Lista antiga sob filtro novo (`parc-carregando.png`): defeito QA-07, registrado em `F43-qa.md`, não é estado de desenho.

## Fonte ampliada (já em F43-qa.md: QA-08, QA-09, QA-10)

<img src="F43-capturas-qa/rodada-2/fonte-parcelas.png" width="260"> <img src="F43-capturas-qa/rodada-2/fonte-pagamento-fim.png" width="260"> <img src="F43-capturas-qa/rodada-2/fonte-lancamentos.png" width="260">

## Lado a lado

### Parcelas

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FP1 preenchido | <img src="f43-capturas/fp1.png" width="260"> | <img src="F43-capturas-qa/rodada-2/parcelas-sucesso.png" width="260"> | G1, P1, P2, P3 | sem divergência nova |
| FP2 filtro Pagas | <img src="f43-capturas/fp2.png" width="260"> | sem captura | P1 | sem captura: o chip Pagas fica fora da tela nas capturas |
| FP3 vazio | <img src="f43-capturas/fp3.png" width="260"> | <img src="F43-capturas-qa/rodada-2/parcelas-vazio.png" width="260"> | P5 (conferido) | sem divergência nova |
| FP4 carregando | <img src="f43-capturas/fp4.png" width="260"> | <img src="F43-capturas-qa/rodada-2/parc-carregando-inicial.png" width="260"> | G5 | sem divergência nova |
| FP5 erro | <img src="f43-capturas/fp5.png" width="260"> | <img src="F43-capturas-qa/rodada-2/parc-erro-inicial.png" width="260"> | G3 (parcial), G4 | N1 |
| FP6 aviso de pagamento | <img src="f43-capturas/fp6.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-sucesso.png" width="260"> | P7, P8 (conferidos), P9 | N2 |

### Registrar pagamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FR1 formulário | <img src="f43-capturas/fr1.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-form.png" width="260"> | R1, R4 (conferidos), R2, R3, R5 | N4, N5, N8 |
| FR2 parcela sem saldo | <img src="f43-capturas/fr2.png" width="260"> | sem captura | R9, R10 | sem captura do estado |
| FR3 estado do frame | <img src="f43-capturas/fr3.png" width="260"> | sem captura | R11 | estado não existe no app |
| FR4 falha de conexão | <img src="f43-capturas/fr4.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-conexao.png" width="260"> | R8 (conferido) | N4, N5 |
| FR5 erro de campo | <img src="f43-capturas/fr5.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-invalido.png" width="260"> | R3, R6 (conferido) | N3, N4, N5, N6, N8 |
| FR6 enviando | <img src="f43-capturas/fr6.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-carregando.png" width="260"> | R12 | N7 |
| FR7 estado do frame | <img src="f43-capturas/fr7.png" width="260"> | sem captura | R11 | estado não existe no app |
| FR8 valor maior que o saldo | <img src="f43-capturas/fr8.png" width="260"> | <img src="F43-capturas-qa/rodada-2/pag-excede.png" width="260"> | R7 | N4, N5 |

### Lançamentos

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FL1 preenchido | <img src="f43-capturas/fl1.png" width="260"> | <img src="F43-capturas-qa/rodada-2/lancamentos.png" width="260"> | L1, L6 | N4, N8, N9 |
| FL2 vazio | <img src="f43-capturas/fl2.png" width="260"> | <img src="F43-capturas-qa/rodada-2/lanc-vazio-inicial.png" width="260"> | L1, L6, L7 (conferido), L8 | N1, N10 |
| FL3 carregando | <img src="f43-capturas/fl3.png" width="260"> | <img src="F43-capturas-qa/rodada-2/lanc-carregando.png" width="260"> | L9 | sem divergência nova |
| FL4 erro | <img src="f43-capturas/fl4.png" width="260"> | <img src="F43-capturas-qa/rodada-2/lanc-erro-inicial.png" width="260"> | G3 (parcial), G4, L11 | N1 |
| FL5 período invertido | <img src="f43-capturas/fl5.png" width="260"> | <img src="F43-capturas-qa/rodada-2/lanc-periodo-invertido.png" width="260"> | L10 (conferido) | sem divergência nova |
| FL6 lançamento registrado | <img src="f43-capturas/fl6.png" width="260"> | sem captura | L2 | estado ausente: não há Novo lançamento |
| FL7 data incompleta | <img src="f43-capturas/fl7.png" width="260"> | sem captura | L10 | sem captura do estado |

### Novo lançamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FM1 estado 1 | <img src="f43-capturas/fm1.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |
| FM2 estado 2 | <img src="f43-capturas/fm2.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |
| FM3 estado 3 | <img src="f43-capturas/fm3.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |
| FM4 estado 4 | <img src="f43-capturas/fm4.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |
| FM5 estado 5 | <img src="f43-capturas/fm5.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |
| FM6 estado 6 | <img src="f43-capturas/fm6.png" width="260"> | sem captura | L1 (tela removida em 98b94bc, B) | tela ausente |

### Detalhe do lançamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FD1 pagamento | <img src="f43-capturas/fd1.png" width="260"> | <img src="F43-capturas-qa/rodada-2/detalhe-pagamento.png" width="260"> | D1, D2, D4 (conferidos), D3, D5, D6 | N11 |
| FD2 manual | <img src="f43-capturas/fd2.png" width="260"> | <img src="F43-capturas-app/detalhe-manual.png" width="260"> | D7 (só pelo código) | captura antiga (0b96dce), sem o cartão Origem |
| FD3 carregando | <img src="f43-capturas/fd3.png" width="260"> | <img src="F43-capturas-app/detalhe-carregando.png" width="260"> | nenhuma | captura antiga (0b96dce) |
| FD4 erro | <img src="f43-capturas/fd4.png" width="260"> | <img src="F43-capturas-app/detalhe-erro.png" width="260"> | G4, D8 | captura antiga (0b96dce) |
| FD5 não encontrado | <img src="f43-capturas/fd5.png" width="260"> | <img src="F43-capturas-app/detalhe-nao-encontrado.png" width="260"> | D9 | captura antiga (0b96dce) |
