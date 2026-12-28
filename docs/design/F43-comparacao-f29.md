# F43 · Comparação lado a lado com o F29

ESQUADRO, 2026-12-27, sobre o commit `3f54c6e`; capturas do app e situação atualizadas pela ORLA em 2026-12-27, sobre o commit `754bea5`. Complementa [F43-divergencias-f29.md](F43-divergencias-f29.md) e [F43-divergencias-atual.md](F43-divergencias-atual.md): os códigos G, P, R, L, D, N e E são os já registrados ali.

## Limites

- Capturas do app: `F43-capturas-app/`, simulador iPhone 17, iOS 26.5, Expo Go, API real local com dados fictícios, reduzidas a 440 px de largura.
- Frames: 360 de largura. Diferença causada só pela largura não foi contada.
- Conferência da ORLA por leitura visual dos pares; sem sobreposição nem medição de pixel.
- Android, VoiceOver, teclado externo, fonte ampliada e largura de 360: não verificados.
- O F29 segue sem aprovação registrada no repositório.
- 2026-12-28 (ESQUADRO): 19 frames ajustados no Figma e reexportados em `f43-capturas/` (FP1–FP6, FR1, FR4–FR6, FR8, FL1–FL7, FM6). As imagens abaixo são as novas; a coluna "Já registradas" cita divergências de antes do ajuste. Situação vigente: [F43-divergencias-atual.md](F43-divergencias-atual.md).

Destino: **C** corrigir (ORLA) · **A** manter e registrar o aceite (quem decide) · **B** bloqueado por contrato. Nenhum item A está aceito.

## Divergências novas

| # | Onde | F29 | App em `3f54c6e` | Origem no código (`apps/mobile/src/`) | Situação em `754bea5` | Destino |
|---|---|---|---|---|---|---|
| N1 | FP5, FL2, FL4 | vazio e erro centrados na área livre | bloco encostado abaixo dos filtros | `components/financeiro/section-error`; `entries-section` | corrigido, conferido em captura | C |
| N2 | FP6 | chips inteiros com o aviso na tela | chips cortados embaixo | `components/ui/filter-chips/filter-chips.styles.ts` | corrigido, conferido em captura | C |
| N3 | FR5 | anel de foco no primeiro campo inválido | campo focado igual ao campo só com erro | `components/ui/text-field/text-field.styles.ts` | corrigido, conferido em captura | C |
| N4 | FR1, FR4, FR5, FR8, FL1 | rótulo de campo escuro e em negrito | rótulo cinza, peso médio | `text-field.styles.ts`, `label` | mantido | A |
| N5 | FR1, FR4, FR5, FR8 | 12 entre o campo e o bloco seguinte | 28 | `text-field.styles.ts`, `container`; `payment-form.styles.ts` | corrigido, conferido em captura | C |
| N6 | FR5 | erros de um só tamanho | erro da forma maior que o dos campos | `payment-method-selector.styles.ts` | corrigido, conferido em captura | C |
| N7 | FR6, FM4 | campos brancos durante o envio | fundo cinza azulado | `text-field.styles.ts`, `inputRowDisabled` | mantido | A |
| N8 | FR1, FR5, FL1 | caixa do campo com 48 | 46 (`size.field`) | `theme/tokens.ts` | mantido | A |
| N9 | FL1 | cartão: título 14, respiro 12, raio 8 | título 15, respiro 14, raio 12 | `entry-card.styles.ts`; `ui/list-card/list-card.styles.ts` | mantido | A |
| N10 | FL2 | botão do vazio com 288 de largura | até 320 | `ui/state-view/state-view.styles.ts` | mantido | A |
| N11 | FD1 | 8 entre os cartões | 12 | `screens/entry-detail` | mantido | A |

Recomendação para os itens A: manter, porque vêm de componentes ou tokens do design system usados em outras telas.

## Estados do app sem frame

- Falha ao atualizar mantendo os dados antigos.
- Indicador de atualização sobre a lista depois do pagamento.
- Conflito (409) e aviso de parcela alterada no reenvio.
- Novo lançamento: tentativa já gravada, data futura e diálogo de descarte.

## Fonte ampliada (QA-08, QA-09, QA-10)

Capturas do QA anteriores à correção; a correção não foi reconferida em simulador.

<img src="F43-capturas-qa/rodada-2/fonte-parcelas.png" width="260"> <img src="F43-capturas-qa/rodada-2/fonte-pagamento-fim.png" width="260"> <img src="F43-capturas-qa/rodada-2/fonte-lancamentos.png" width="260">

## Lado a lado

### Parcelas

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FP1 preenchido | <img src="f43-capturas/fp1.png" width="260"> | <img src="F43-capturas-app/parcelas-sucesso.png" width="260"> | G1, P1, P2, P3 | sem divergência nova |
| FP2 filtro Pagas | <img src="f43-capturas/fp2.png" width="260"> | <img src="F43-capturas-app/parcelas-pagas.png" width="260"> | P1, P2, P3 | sem divergência nova |
| FP3 vazio | <img src="f43-capturas/fp3.png" width="260"> | <img src="F43-capturas-app/parcelas-vazio.png" width="260"> | P5 | sem divergência nova |
| FP4 carregando | <img src="f43-capturas/fp4.png" width="260"> | <img src="F43-capturas-app/parcelas-carregando.png" width="260"> | G5 | sem divergência nova |
| FP5 erro | <img src="f43-capturas/fp5.png" width="260"> | <img src="F43-capturas-app/parcelas-erro.png" width="260"> | G3, G4 | N1 corrigido |
| FP6 aviso de pagamento | <img src="f43-capturas/fp6.png" width="260"> | <img src="F43-capturas-app/parcelas-pagamento-registrado.png" width="260"> | P7, P8, P9 | N2 corrigido |

### Registrar pagamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FR1 formulário | <img src="f43-capturas/fr1.png" width="260"> | <img src="F43-capturas-app/pagamento-formulario.png" width="260"> | R1, R2, R3, R4, R5 | N4, N8; N5 corrigido |
| FR2 parcela sem saldo | <img src="f43-capturas/fr2.png" width="260"> | <img src="F43-capturas-app/pagamento-quitada.png" width="260"> | R9, R10 | conferidos |
| FR3 estado do frame | <img src="f43-capturas/fr3.png" width="260"> | sem captura | R11 | estado não existe no app |
| FR4 falha de conexão | <img src="f43-capturas/fr4.png" width="260"> | <img src="F43-capturas-app/pagamento-erro.png" width="260"> | R8 | N4; N5 corrigido |
| FR5 erro de campo | <img src="f43-capturas/fr5.png" width="260"> | <img src="F43-capturas-app/pagamento-validacao.png" width="260"> | R3, R6 | N4, N8; N3, N5 e N6 corrigidos |
| FR6 enviando | <img src="f43-capturas/fr6.png" width="260"> | <img src="F43-capturas-app/pagamento-carregando.png" width="260"> | R12 | N7 |
| FR7 estado do frame | <img src="f43-capturas/fr7.png" width="260"> | sem captura | R11 | estado não existe no app |
| FR8 valor maior que o saldo | <img src="f43-capturas/fr8.png" width="260"> | <img src="F43-capturas-app/pagamento-acima-do-saldo.png" width="260"> | R7 | N4; N5 corrigido |

### Lançamentos

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FL1 preenchido | <img src="f43-capturas/fl1.png" width="260"> | <img src="F43-capturas-app/lancamentos-periodo.png" width="260"> | L6 | N4, N8, N9; chips de tipo desenhados no frame em 2026-12-28 (E1) |
| FL2 vazio | <img src="f43-capturas/fl2.png" width="260"> | <img src="F43-capturas-app/lancamentos-vazio.png" width="260"> | L6, L7, L8 | captura sem período aplicado; N10; N1 corrigido |
| FL3 carregando | <img src="f43-capturas/fl3.png" width="260"> | <img src="F43-capturas-app/lancamentos-carregando.png" width="260"> | L9, G5 | sem divergência nova |
| FL4 erro | <img src="f43-capturas/fl4.png" width="260"> | <img src="F43-capturas-app/lancamentos-erro.png" width="260"> | G3, G4 | N1 corrigido |
| FL5 período invertido | <img src="f43-capturas/fl5.png" width="260"> | <img src="F43-capturas-app/lancamentos-periodo-invalido.png" width="260"> | L10, L11 | sem divergência nova |
| FL6 lançamento registrado | <img src="f43-capturas/fl6.png" width="260"> | <img src="F43-capturas-app/lancamentos-registrado.png" width="260"> | L2, E2 | aviso movido para dentro da lista (`754bea5`); botão de fechar como em P9 |
| FL7 data incompleta | <img src="f43-capturas/fl7.png" width="260"> | <img src="F43-capturas-app/lancamentos-data-incompleta.png" width="260"> | L10 | sem divergência nova |

### Novo lançamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FM1 vazio | <img src="f43-capturas/fm1.png" width="260"> | <img src="F43-capturas-app/manual-vazio.png" width="260"> | L1, E4, E9 | E4 corrigido |
| FM2 preenchido | <img src="f43-capturas/fm2.png" width="260"> | <img src="F43-capturas-app/manual-preenchido.png" width="260"> | E4, E9 | E4 corrigido |
| FM3 validação | <img src="f43-capturas/fm3.png" width="260"> | <img src="F43-capturas-app/manual-validacao.png" width="260"> | E6, E7 | E6: borda vermelha no seletor, frame neutra |
| FM4 enviando | <img src="f43-capturas/fm4.png" width="260"> | <img src="F43-capturas-app/manual-carregando.png" width="260"> | E8, G5 | N7 |
| FM5 falha no envio | <img src="f43-capturas/fm5.png" width="260"> | <img src="F43-capturas-app/manual-erro.png" width="260"> | E3 | E3 corrigido |
| FM6 descrição longa | <img src="f43-capturas/fm6.png" width="260"> | <img src="F43-capturas-app/manual-descricao-longa.png" width="260"> | E5 | 255 no app, na API e no frame (ajustado em 2026-12-28); o campo limita a digitação a 255, o estado foi provocado por valor injetado |

### Detalhe do lançamento

| Frame | F29 | App | Já registradas | Novas e notas |
|---|---|---|---|---|
| FD1 pagamento | <img src="f43-capturas/fd1.png" width="260"> | <img src="F43-capturas-app/detalhe-pagamento.png" width="260"> | D1, D2, D3, D4, D5, D6 | N11; D1 e D3 com número da parcela |
| FD2 manual | <img src="f43-capturas/fd2.png" width="260"> | <img src="F43-capturas-app/detalhe-manual.png" width="260"> | D7 | cartão Origem presente |
| FD3 carregando | <img src="f43-capturas/fd3.png" width="260"> | <img src="F43-capturas-app/detalhe-carregando.png" width="260"> | G5 | sem divergência nova |
| FD4 erro | <img src="f43-capturas/fd4.png" width="260"> | <img src="F43-capturas-app/detalhe-erro.png" width="260"> | G4, D8 | sem divergência nova |
| FD5 não encontrado | <img src="f43-capturas/fd5.png" width="260"> | <img src="F43-capturas-app/detalhe-nao-encontrado.png" width="260"> | D9 | sem divergência nova |
