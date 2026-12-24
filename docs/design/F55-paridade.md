# F55 · Paridade do app com a F28 (tarefa 13)

Autoria: ESQUADRO. Data: 2026-12-24.

Figma `FPdB8RymAnN81pbKfizdzE`, seção `170:2912`, lido sem alteração. A F28 segue **sem aprovação registrada**.

## Situação

A paridade está conferida só para o que existe no app: detalhe, itens e status. Desconto e parcelas estão **pendentes**.

## Como as capturas foram feitas

- App: simulador iOS com Expo Go, em 2026-12-24. Código com alterações locais ainda não versionadas.
- Figma: exportação dos frames para `F55-capturas/figma/`.
- Dados: conferi cada imagem. Os nomes e a placa são fictícios; não há e-mail, telefone ou CPF.
- D2, D3, D4, D6, D7 e T1 a T8 são de antes (14:57 a 15:08) das capturas de itens (15:17 a 15:18). A D4 está desatualizada: não mostra os botões de adicionar, que o código atual renderiza. Recapturar.

## Detalhe

| Frame | Figma | App | Divergência |
|---|---|---|---|
| D1 `179:3257` | <img src="F55-capturas/figma/D1.png" width="260"> | <img src="F55-capturas/D1-app.png" width="260"> | App tem a linha "Previsão" (esperado, C3). Falta "Editar" no desconto. Falta a seção "Parcelas" com o aviso. |
| D2 `181:3392` | <img src="F55-capturas/figma/D2.png" width="260"> | <img src="F55-capturas/D2-app.png" width="260"> | Figma tem indicador no topo e blocos de esqueleto; o app tem só o indicador central com o texto. |
| D3 `181:3525` | <img src="F55-capturas/figma/D3.png" width="260"> | <img src="F55-capturas/D3-app.png" width="260"> | Mesmos textos. Ícone de nuvem cortada no app e de wifi cortado no Figma; botões na base no app e no centro no Figma. |
| D4 `179:3487` | <img src="F55-capturas/figma/D4.png" width="260"> | <img src="F55-capturas/D4-app.png" width="260"> | Captura desatualizada (ver acima). Falta o aviso de parcelas. |
| D5 `181:3664` | <img src="F55-capturas/figma/D5.png" width="260"> | <img src="F55-capturas/D5-app.png" width="260"> | Mesma estrutura e ordem dos botões. |
| D6 `179:3655` | <img src="F55-capturas/figma/D6.png" width="260"> | <img src="F55-capturas/D6-app.png" width="260"> | Sem resumo financeiro e parcelas (C8 e bloqueio). |
| D7 `179:3845` | <img src="F55-capturas/figma/D7.png" width="260"> | <img src="F55-capturas/D7-app.png" width="260"> | Sem data e motivo (esperado, C4). Falta o aviso de parcelas da OS cancelada. |
| D8 `181:3732` | <img src="F55-capturas/figma/D8.png" width="260"> | <img src="F55-capturas/D8-app.png" width="260"> | Faixa de erro no topo, como no Figma. Falta o aviso de parcelas. |

## Folhas de item

| Frame | Figma | App | Divergência |
|---|---|---|---|
| D9 `181:3796` | <img src="F55-capturas/figma/D9.png" width="260"> | <img src="F55-capturas/D9-app.png" width="260"> | Nenhuma relevante. |
| D14 `315:7056` | <img src="F55-capturas/figma/D14.png" width="260"> | <img src="F55-capturas/D14-app.png" width="260"> | Nenhuma relevante. |
| D18 `329:7655` | <img src="F55-capturas/figma/D18.png" width="260"> | <img src="F55-capturas/D18-app.png" width="260"> | **Defeito**: a faixa do erro anterior continua visível durante "Adicionando…". |
| D19 `329:7684` | <img src="F55-capturas/figma/D19.png" width="260"> | <img src="F55-capturas/D19-app.png" width="260"> | Faixa e "Tentar novamente", como no Figma. |
| D21 `329:7760` | <img src="F55-capturas/figma/D21.png" width="260"> | <img src="F55-capturas/D21-app.png" width="260"> | Na recusa por estoque o app mantém "Adicionar à OS" e mostra o motivo (texto proposto pela F55). |

## Status

| Frame | Figma | App | Divergência |
|---|---|---|---|
| T1 `182:3644` | <img src="F55-capturas/figma/T1.png" width="260"> | <img src="F55-capturas/T1-app.png" width="260"> | Ajuda da CANCELADA sem citar motivo (esperado, C4). |
| T2 `182:3800` | <img src="F55-capturas/figma/T2.png" width="260"> | <img src="F55-capturas/T2-app.png" width="260"> | Nenhuma relevante. |
| T3 `182:3935` | <img src="F55-capturas/figma/T3.png" width="260"> | <img src="F55-capturas/T3-app.png" width="260"> | Sem campo de motivo (esperado, C4). Faixa vermelha no app e âmbar no Figma. |
| T4 `182:4077` | <img src="F55-capturas/figma/T4.png" width="260"> | <img src="F55-capturas/T4-app.png" width="260"> | Nenhuma relevante. |
| T5 `182:4235` | <img src="F55-capturas/figma/T5.png" width="260"> | <img src="F55-capturas/T5-app.png" width="260"> | Ícone de círculo no app e triângulo no Figma. Na falha comum o `InlineAlert` usa `tone="default"`; usar `warning`. |
| T6 `182:4396` | <img src="F55-capturas/figma/T6.png" width="260"> | <img src="F55-capturas/T6-app.png" width="260"> | App soma o aviso "OS finalizada: aguardando a entrega ao cliente.". Sem a seção de parcelas (bloqueada). |
| T8 `315:7217` | <img src="F55-capturas/figma/T8.png" width="260"> | <img src="F55-capturas/T8-app.png" width="260"> | Nenhuma relevante (o Figma mostra uma opção já escolhida). |

## Sem frame correspondente

| Tela do app | Observação |
|---|---|
| <img src="F55-capturas/catalogo-servico-app.png" width="260"> | Seletor do catálogo. **Defeito**: barra de status clara sobre fundo claro, quase ilegível. |
| <img src="F55-capturas/item-adicionado-app.png" width="260"> | Aviso "Item adicionado à OS.". |

## Pendente: desconto

Nenhuma tela do app chama `PATCH /desconto`. Frames de referência:

| D11 `226:5374` | D12 `226:5437` | D23 `329:7853` |
|---|---|---|
| <img src="F55-capturas/figma/D11.png" width="260"> | <img src="F55-capturas/figma/D12.png" width="260"> | <img src="F55-capturas/figma/D23.png" width="260"> |

D22 `329:7790` (salvando) não foi exportado.

## Pendente: parcelas

Sem captura do app: geração e consulta não existem (bloqueios B1 a B4). D10 `225:5316`, P2 a P5, P11 e P12 ficam para quando destravarem.

## Evidência de teste (2026-12-24, com as alterações locais)

Em `apps/mobile`:

| Comando | Saída |
|---|---|
| `npm test -- --silent --testPathIgnorePatterns=real-api /node_modules/` | 147 de 148 suítes e 1232 de 1233 testes passaram; 1 falha |
| `npm run typecheck` | sem erro |
| `npm run lint` | 0 erros, 20 avisos |

A falha é `src/integration/ui-structure.test.ts:70`: `order-item-catalog.styles.ts` está na pasta de outro componente (`order-add-item-sheet`). Os testes `real-api` não rodaram.

## Testes por critério

Ligação feita pelo nome do teste; não é avaliação do critério. `detail` = `screens/order-detail/order-detail-screen.test.tsx`, `status` = `screens/order-status/order-status-screen.test.tsx`, `editor` = `components/ordens/order-detail-editor/order-detail-editor.test.tsx`.

| US-OS-DET | Teste (arquivo:linha) |
|---|---|
| 01 | detail:111 |
| 02 | detail:99 |
| 03 | detail:152 |
| 04 | detail:163 |
| 05 | detail:173; status:265 |
| 06 | detail:132; `order-items-section.test.tsx:13` |
| 07, 08 | status:107; detail:182 e 191; `order-status-action.test.tsx:23` |
| 09 | status:127; detail:213 |
| 10 | status:166 |
| 11 | status:178 e 219 |
| 12 | editor:129 |
| 13 | editor:148 |
| 14 | editor:163 e 179 |
| 15 | editor:189 e 229; `order-add-item-sheet.test.tsx:105` |
| 16 | editor:214; status:127 |
| 17 | editor:268, 289, 303 e 313 |
| 18, 19 | **sem teste**: desconto não implementado |
| 20 | editor:202 e 324; `order-detail-view.test.tsx:39`; `os-status.test.ts:6` |
| 21 a 23 | **sem teste**: parcelas não implementadas |
| 24 | parcial (rótulos): `order-item-row.test.tsx:44`; `order-items-section.test.tsx:24`; detail:99 |
| 25 | parcial: status em texto (`status-option-group.test.tsx:12`), contraste (`theme/tokens.test.ts`); fonte 200% sem teste |
| 26 | parcial: `currency.test.ts:15` e `:19`; `order-summary-card.test.tsx:24`; nenhum teste ligado acusa texto fixo |
| 27 | **sem teste**; busca por `console.` em `src` não achou ocorrência |

## Não verificado

- Leitor de tela, fonte a 200%, larguras 768 e 1280, Android.
- Comparação visual, sem medir pixel a pixel.
