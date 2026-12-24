# F55 · Paridade do app com a F28 (tarefa 13)

Autoria: ESQUADRO. Data: 2026-12-24.

Figma `FPdB8RymAnN81pbKfizdzE`, seção `170:2912`, lido sem alteração. A F28 segue **sem aprovação registrada**.

## Situação

A paridade está conferida por captura só para detalhe, itens e status, e **as capturas são anteriores ao código atual**. Desconto e o aviso de parcelas foram implementados depois e **não têm captura**: a tarefa 13 segue aberta. Geração e consulta de parcelas continuam bloqueadas.

### Mudou no código depois das capturas (ORLA, sem verificação em simulador ou aparelho)

- D1: "Editar" no desconto e seção "Parcelas" com o aviso (também D4, D7 e D8; não aparece em OS finalizada ou entregue).
- D11, D12, D22 e D23: tela de desconto. O card de totais mostra os valores da API, sem prévia calculada no app.
- D18: a faixa do erro anterior sai ao reenviar.
- Seletor do catálogo: barra de status escura.
- T5: ícone de alerta (`warning`).
- Seguem abertas: esqueleto da D2 e posição dos botões da D3.

Para recapturar: a subida de um Metro desta pasta e de uma API simulada não foi autorizada na sessão; o Metro e a API que estavam no ar são de outra cópia do repositório.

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

## Pendente: captura do desconto

A tela existe (`screens/order-discount`), sem captura. Frames de referência:

| D11 `226:5374` | D12 `226:5437` | D23 `329:7853` |
|---|---|---|
| <img src="F55-capturas/figma/D11.png" width="260"> | <img src="F55-capturas/figma/D12.png" width="260"> | <img src="F55-capturas/figma/D23.png" width="260"> |

D22 `329:7790` (salvando) não foi exportado.

## Pendente: parcelas

Sem captura do app: geração e consulta não existem (bloqueios B1 a B4). D10 `225:5316`, P2 a P5, P11 e P12 ficam para quando destravarem.

## Evidência de teste (2026-12-24, código versionado)

Em `apps/mobile`, Jest sobre Node (sem simulador):

| Comando | Saída |
|---|---|
| `npm test -- --silent --testPathIgnorePatterns=real-api /node_modules/` | 154 de 154 suítes, 1270 de 1270 testes |
| `npm run typecheck` | sem erro |
| `npm run lint` | 0 erros, 20 avisos |

Os testes `real-api` não rodaram.

## Testes por critério

Ligação feita pelo nome do teste; não é avaliação do critério. `detail` = `screens/order-detail/order-detail-screen.test.tsx`, `status` = `screens/order-status/order-status-screen.test.tsx`, `editor` = `components/ordens/order-detail-editor/order-detail-editor.test.tsx`, `writes` = `screens/order-detail/order-detail-writes.test.tsx`, `discount` = `screens/order-discount/order-discount-screen.test.tsx`, `parcels` = `components/ordens/order-parcels-section/order-parcels-section.test.tsx`.

| US-OS-DET | Teste (arquivo:linha) | Sem cobertura |
|---|---|---|
| 01 | detail:111; `order-list-screen.test.tsx:78` | abrir da lista e conferir os campos num só teste; parcelas |
| 02 | detail:99 | |
| 03 | detail:152 | |
| 04 | detail:163 | |
| 05 | detail:173; status:282; editor:201; writes:67; discount:186 | parcelas |
| 06 | detail:132; `order-items-section.test.tsx:13` | |
| 07, 08 | status:108 e 250; detail:182 e 191 | |
| 09 | status:128; detail:213 | status novo na lista |
| 10 | status:149 e 183 | |
| 11 | status:195 e 236 | |
| 12 | editor:130 | |
| 13 | editor:149 | |
| 14 | editor:164 e 178 | |
| 15 | editor:191 e 244 | |
| 16 | editor:269; status:128 | geração de parcelas |
| 17 | editor:323 e 344 | |
| 18 | discount:89; detail:111 | total 450 na tela depois de salvar 50 sobre 500 |
| 19 | discount:113 | |
| 20 | editor:379 e 404; discount:175 e 197; `order-detail-view.test.tsx:41` | |
| 21, 23 | **sem teste** | geração e consulta não implementadas |
| 22 | parcels:8, 15 e 21 | o app não tem a ação em status nenhum |
| 24 | parcial (rótulos): `order-item-row.test.tsx`; `order-items-section.test.tsx:24` | VoiceOver e TalkBack |
| 25 | parcial: `status-option-group.test.tsx`, `theme/tokens.test.ts` | fonte 200% e capturas |
| 26 | parcial: `currency.test.ts`, `order-summary-card.test.tsx` | texto fixo; ambiente do aparelho |
| 27 | editor:216; status:167; discount:154; writes:75 | sucesso das ações e leituras; parcelas |

## Não verificado

- Leitor de tela, fonte a 200%, larguras 768 e 1280, Android.
- Comparação visual, sem medir pixel a pixel.
