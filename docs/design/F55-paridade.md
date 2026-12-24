# F55 · Paridade do app com a F28 e evidência de QA (tarefa 13)

Autoria: ESQUADRO (versão inicial) e CRIVO (recaptura e QA). Data: 2026-12-24.

Figma `FPdB8RymAnN81pbKfizdzE`, seção `170:2912`, lido sem alteração. A F28 segue **sem aprovação registrada** (o ADR-056 exige).

## Como as capturas foram feitas

- Simulador iPhone 17, iOS 26.5, Expo Go, código desta branch.
- API desta branch com MySQL 8.4 descartável; falhas (lentidão, queda, 401, 404, 500) injetadas por um proxy entre o app e a API.
- Dados fictícios ("Cliente Ficticio QA", placa QAT1E23). Imagens reduzidas para 603 px de largura.
- Comparação visual, sem medir pixel a pixel. Android não foi capturado.

## Detalhe

| Frame | Figma | App | Divergência |
|---|---|---|---|
| D1 `179:3257` | <img src="F55-capturas/figma/D1.png" width="260"> | <img src="F55-capturas/D1-app.png" width="260"> <img src="F55-capturas/D1-fim-app.png" width="260"> | App tem a linha "Previsão" (C1) e cartões um pouco mais altos. |
| D2 `181:3392` | <img src="F55-capturas/figma/D2.png" width="260"> | <img src="F55-capturas/D2-app.png" width="260"> | **Diverge**: o Figma tem blocos de esqueleto; o app, só o indicador central com o texto. |
| D3 `181:3525` | <img src="F55-capturas/figma/D3.png" width="260"> | <img src="F55-capturas/D3-app.png" width="260"> | Mesmos textos. Ícone de nuvem no app e de wifi no Figma; botões na base no app e no centro no Figma. |
| D4 `179:3487` | <img src="F55-capturas/figma/D4.png" width="260"> | <img src="F55-capturas/D4-app.png" width="260"> | Igual, com a linha "Previsão" a mais. |
| D5 `181:3664` | <img src="F55-capturas/figma/D5.png" width="260"> | <img src="F55-capturas/D5-app.png" width="260"> | Mesma estrutura e ordem dos botões. |
| D6 `179:3655` | <img src="F55-capturas/figma/D6.png" width="260"> | <img src="F55-capturas/D6-app.png" width="260"> | **Falta a seção de parcelas** (resumo, lista e status). "Registrar pagamento" é de outra feature. |
| D7 `179:3845` | <img src="F55-capturas/figma/D7.png" width="260"> | <img src="F55-capturas/D7-app.png" width="260"> | Sem data e motivo (a API não tem). Faixa neutra no app e vermelha no Figma. |
| D8 `181:3732` | <img src="F55-capturas/figma/D8.png" width="260"> | <img src="F55-capturas/D8-app.png" width="260"> | Nenhuma relevante. |

## Folhas de item

| Frame | Figma | App | Divergência |
|---|---|---|---|
| D9 `181:3796` | <img src="F55-capturas/figma/D9.png" width="260"> | <img src="F55-capturas/D9-app.png" width="260"> | Nenhuma relevante. |
| D14 `315:7056` | <img src="F55-capturas/figma/D14.png" width="260"> | <img src="F55-capturas/D14-app.png" width="260"> | Nenhuma relevante. |
| D18 `329:7655` | <img src="F55-capturas/figma/D18.png" width="260"> | <img src="F55-capturas/D18-app.png" width="260"> | Nenhuma relevante. A faixa do erro anterior não aparece mais. |
| D19 `329:7684` | <img src="F55-capturas/figma/D19.png" width="260"> | <img src="F55-capturas/D19-app.png" width="260"> | Nenhuma relevante. |
| D21 `329:7760` | <img src="F55-capturas/figma/D21.png" width="260"> | <img src="F55-capturas/D21-app.png" width="260"> | Nenhuma relevante. |

## Desconto

| Frame | Figma | App | Divergência |
|---|---|---|---|
| D11 `226:5374` | <img src="F55-capturas/figma/D11.png" width="260"> | <img src="F55-capturas/D11-app.png" width="260"> | Caixa de informação com borda clara no app e escura no Figma. |
| D12 `226:5437` | <img src="F55-capturas/figma/D12.png" width="260"> | <img src="F55-capturas/D12-app.png" width="260"> | O campo mostra o texto digitado ("600"); o Figma mostra "600,00". |
| D23 `329:7853` | <img src="F55-capturas/figma/D23.png" width="260"> | <img src="F55-capturas/D23-app.png" width="260"> | Só a borda da caixa de informação. |

D22 `329:7790` (salvando desconto) não foi exportado nem capturado.

## Status

| Frame | Figma | App | Divergência |
|---|---|---|---|
| T1 `182:3644` | <img src="F55-capturas/figma/T1.png" width="260"> | <img src="F55-capturas/T1-app.png" width="260"> | Ajuda da CANCELADA sem citar motivo. OS em estado diferente do frame. |
| T2 `182:3800` | <img src="F55-capturas/figma/T2.png" width="260"> | <img src="F55-capturas/T2-app.png" width="260"> | Igual em OS entregue. O mesmo texto aparece em OS cancelada (achado 2). |
| T3 `182:3935` | <img src="F55-capturas/figma/T3.png" width="260"> | <img src="F55-capturas/T3-app.png" width="260"> | Sem campo de motivo. Faixa vermelha no app e âmbar no Figma. |
| T4 `182:4077` | <img src="F55-capturas/figma/T4.png" width="260"> | <img src="F55-capturas/T4-app.png" width="260"> | Nenhuma relevante. |
| T5 `182:4235` | <img src="F55-capturas/figma/T5.png" width="260"> | <img src="F55-capturas/T5-app.png" width="260"> | Nenhuma relevante. |
| T6 `182:4396` | <img src="F55-capturas/figma/T6.png" width="260"> | <img src="F55-capturas/T6-app.png" width="260"> | Faixa de sucesso cheia no app. **Falta "Configurar parcelamento"** (a captura é de Em análise). |
| T8 `315:7217` | <img src="F55-capturas/figma/T8.png" width="260"> | <img src="F55-capturas/T8-app.png" width="260"> | Ajuda da CANCELADA sem citar motivo. |

## Estados sem frame na F28

Textos propostos na seção 8 de `F55-especificacao-os-detalhe.md`, aguardando aprovação.

| Estado | Captura |
|---|---|
| OS não encontrada | <img src="F55-capturas/D404-app.png" width="200"> |
| Catálogo (seletor) | <img src="F55-capturas/catalogo-servico-app.png" width="200"> |
| Item incluído | <img src="F55-capturas/item-adicionado-app.png" width="200"> |
| Quantidade inválida | <img src="F55-capturas/quantidade-invalida-app.png" width="200"> |
| Estoque insuficiente | <img src="F55-capturas/estoque-insuficiente-app.png" width="200"> |
| Remoção recusada pelo desconto | <img src="F55-capturas/remover-recusado-app.png" width="200"> |
| Transição recusada em OS cancelada em outro aparelho | <img src="F55-capturas/recusa-transicao-app.png" width="200"> |
| Lista depois da troca de status | <img src="F55-capturas/lista-apos-status-app.png" width="200"> |

Sem captura: catálogo vazio, desconto negativo, salvando em cancelar e em remover, erro ao cancelar, previsão ausente, confirmação de item removido e de desconto salvo, recusa por item inativo.

O inverso também ocorre: a F28 mostra o que a API não entrega, e o app não implementa. Motivo e data do cancelamento (T3, T9, D7, D24), recebido, saldo e "Registrar pagamento" (P12, D10) e a prévia pelo primeiro vencimento (P2). Os frames de parcelas D10, P2 a P5, P11 e P12 não foram capturados.

## Fonte a 200% (só iOS, `accessibility-large`)

| Detalhe | Fim do detalhe | Status | Desconto | Folha de item |
|---|---|---|---|---|
| <img src="F55-capturas/fonte200-detalhe-app.png" width="180"> | <img src="F55-capturas/fonte200-detalhe-fim-app.png" width="180"> | <img src="F55-capturas/fonte200-status-app.png" width="180"> | <img src="F55-capturas/fonte200-desconto-app.png" width="180"> | <img src="F55-capturas/fonte200-item-app.png" width="180"> |

Contraste do achado 3: <img src="F55-capturas/contraste-placeholder-app.png" width="200">

## Achados abertos

| # | Severidade | Achado | Reproduzir | Teste |
|---|---|---|---|---|
| 1 | Alta | Geração e consulta de parcelas não existem (C21, C23) | Abrir uma OS finalizada ou entregue: não há seção de parcelas | sem teste |
| 2 | Média | OS cancelada diz "Esta OS foi entregue e não tem próximo status" | Abrir "Alterar status", escolher um status, cancelar a OS em outro aparelho, confirmar | `it.failing` em `order-status-screen.test.tsx` |
| 3 | Baixa | Placeholder sobre fundo de erro com contraste 4,46:1 | Folha de item, tocar "Adicionar à OS" sem escolher | `it.failing` em `theme/tokens.test.ts` |
| 4 | Média | Com fonte a 200% o título vira "OS #0…" e "Desconto da OS #…" | Aumentar a fonte do sistema e abrir o detalhe e o desconto | manual |
| 5 | Baixa | Depois de falha de rede, o "Tentar novamente" do detalhe não recarrega as opções de status, que têm botão próprio | Abrir a OS sem rede, religar, tocar "Tentar novamente" | manual |
| 6 | Baixa | Carregamento sem o esqueleto da D2 | Abrir uma OS com a API lenta | manual |
| 7 | Baixa | Link direto do desconto em OS finalizada diz "O status da OS mudou" | Abrir `/ordens-servico/<id>/desconto` de OS finalizada | manual |

## Dúvidas 1 a 3

1. As opções de status vêm de `GET /ordens-servico/{id}/transicoes`. A API não informa se a OS aceita edição; o app decide por `osPermiteEdicao`.
2. Itens e desconto são bloqueados em `FINALIZADA`, `ENTREGUE` e `CANCELADA` (409 `OS_STATUS_NAO_EDITAVEL`).
3. Falta de estoque recusa a inclusão de peça (422 `ESTOQUE_INSUFICIENTE`); não é recusa de troca de status.

## Defeitos da F42

| Defeito | Situação |
|---|---|
| A1 (erro não anunciado no iOS) | Corrigido no código; falta ouvir no VoiceOver |
| A2 e D3 (barra de status no seletor) | Corrigido; visto no simulador |
| M1 e D2 (borda de erro presa no `select-field`) | Aberto segundo o mapa de contratos; não reproduzi |
| M2 (opção do seletor sem anel de foco) | Aberto; não verificável no simulador sem teclado |
| M3 (`fetch` sem tempo limite) | Aberto |
| D7 (anúncio "polite") | Resolvido onde se usa `tone="warning"` |
| D22 (contraste) | Confirmado em 4,46:1 (achado 3) |

A suíte `qa/f42-qa-real-api.test.tsx` não foi executada.

## Evidência de teste (2026-12-24)

Em `apps/mobile`:

| Comando | Saída |
|---|---|
| `npm test -- --silent --testPathIgnorePatterns=real-api /node_modules/` | 154 de 154 suítes, 1272 de 1272 testes |
| `npm run typecheck` | sem erro |
| `npm run lint` | 0 erros, 20 avisos |
| `npx jest src/qa/f55-contrato-real-api.test.ts src/screens/order-status/order-status-screen.test.tsx src/theme/tokens.test.ts` | 3 de 3 suítes, 64 de 64 testes |

O contrato só roda com `QA_F55_API` (URL com `/api/v1`), `QA_F55_EMAIL` e `QA_F55_SENHA` apontando para uma base descartável: ele cria cliente, veículo, serviço, peça e OS. Sem `QA_F55_API`, a suíte é pulada. Os dois `it.failing` contam como aprovados enquanto o defeito existir.

## Testes por critério

`detail` = `screens/order-detail/order-detail-screen.test.tsx`, `status` = `screens/order-status/order-status-screen.test.tsx`, `editor` = `components/ordens/order-detail-editor/order-detail-editor.test.tsx`, `writes` = `screens/order-detail/order-detail-writes.test.tsx`, `discount` = `screens/order-discount/order-discount-screen.test.tsx`, `parcels` = `components/ordens/order-parcels-section/order-parcels-section.test.tsx`, `contrato` = `qa/f55-contrato-real-api.test.ts`.

| US-OS-DET | Teste (arquivo:linha) | Sem cobertura automatizada |
|---|---|---|
| 01 | detail:111; `order-list-screen.test.tsx:78`; contrato | abrir da lista e conferir os campos num só teste; parcelas |
| 02 | detail:99 | |
| 03 | detail:152; contrato | |
| 04 | detail:163 | |
| 05 | detail:173; status:294; editor:201; writes:67; discount:186; contrato | parcelas |
| 06 | detail:132; `order-items-section.test.tsx:13` | |
| 07, 08 | status:108 e 250; detail:182 e 191; contrato (cancelada) | |
| 09 | status:128; detail:213 | status novo na lista |
| 10 | status:149 e 183 | |
| 11 | status:195 e 236; contrato | |
| 12 | editor:130 | |
| 13 | editor:149 | |
| 14 | editor:164 e 178 | |
| 15 | editor:188 e 244; contrato (estoque) | |
| 16 | editor:269; status:128 | geração de parcelas |
| 17 | editor:323 e 344; contrato (recusa) | |
| 18 | discount:89; detail:111; contrato | |
| 19 | discount:113; contrato | |
| 20 | editor:379 e 404; discount:175 e 197; `order-detail-view.test.tsx:41`; contrato | |
| 21, 23 | **sem teste** | não implementados |
| 22 | parcels:8, 15 e 21 | a ação não existe em status nenhum |
| 24 | parcial (rótulos): `order-item-row.test.tsx`; `order-items-section.test.tsx:24` | VoiceOver, TalkBack, retorno do foco |
| 25 | parcial: `status-option-group.test.tsx`, `theme/tokens.test.ts` | fonte 200% (manual, só iOS) |
| 26 | parcial: `currency.test.ts`, `order-summary-card.test.tsx` | texto fixo (busca manual) |
| 27 | editor:216; status:167; discount:154; writes:75 | sucesso das ações (logs conferidos à mão no iOS) |

## Não verificado

- VoiceOver, TalkBack, Android, teclado físico, larguras 768 e 1280.
- Parcelas: geração e consulta bloqueadas (B1 a B4 do mapa de contratos).
- Prazo de retenção (5 anos, provisório): a validar com a contabilidade.
