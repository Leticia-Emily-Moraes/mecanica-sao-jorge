# F42: conferência do app contra a F28 (ESQUADRO)

Lista para a ORLA corrigir. Nada foi alterado no Figma nem no código do app.

## 1. Como foi conferido

- App rodando: iPhone 17 (simulador, iOS 26.5, Expo Go), 402 pt de largura.
- API: servidor falso local, com os dados fictícios da F28. A API real não foi usada.
- Cada imagem em `F42-capturas-esquadro/` traz o frame à esquerda (1x) e o app à direita (1 pt = 1 px).
- Não contam como divergência: barra de status do sistema, renderização de fonte, largura 402 x 362 e as datas relativas a hoje (24/12/2026).

## 2. Referência

A F28 **não está aprovada** (`F28-prototipo-os.md`, seção 11: "Aprovação da pessoa: não houve"). A paridade abaixo é contra a versão atual e pode mudar.

Arquivo: https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE (página `20:2132`, seção `170:2912`).
Link de um frame: acrescente `?node-id=` com o nó, trocando `:` por `-`.

Componentes vistos: selo `170:2935`, cartão de OS `172:2925` (328×96, respiro 13, vão 6, raio 8), cabeçalho `174:3018`, botão `174:3037` (328×50, raio 8), campo `174:3063` (328×70; 91 com erro), faixa `174:3084`, chip `184:3834`.

| Par | Nó | Estado | Resultado |
|---|---|---|---|
| O1 | `172:2928` | lista preenchida | diferenças baixas (cartão, chips) |
| O2 | `175:2996` | lista vazia | estrutura, textos e ícone conferem |
| O3 | `175:3120` | carregando | indicador nativo (D16) |
| O4 | `175:3238` | erro ao carregar | D11 |
| O5 | `175:3367` | filtro sem resultado | textos conferem; botões secundários (D13) |
| O6 | `310:6042` | filtrada | D4 |
| O7 | `315:6794` | busca sem resultado | estrutura, textos e ícone conferem |
| N1 | `177:3397` | preenchido | caixa informativa (D12) |
| N2 | `177:3549` | validação | D2, D8, D9 |
| N3 | `177:3706` | salvando | D13, D16 |
| N4 | `177:3855` | erro ao salvar | D8 |
| N5 | `177:4007` | sucesso | D1 |
| N6 | `177:4153` | cliente sem veículo | D5 |
| N7 | `315:6467` | formulário vazio | D12, D13, D15 |
| N8 | `315:6636` | carregando | D10 |
| N9 | `315:6666` | erro ao carregar | D11 |
| N10 | `315:6553` | cliente escolhido | textos conferem |
| N11 | `328:8834` | validação sem cliente | D8, D9 |
| N12 | `328:8909` | previsão anterior a hoje | D8, D9; ver a ressalva na seção 6 |

O `F42-paridade.md` compara o formulário vazio com N1. O par certo é N7.

## 3. Divergências

Caminhos relativos a `apps/mobile/src`.

### Alta

D1. Sucesso (N5, par `N5.jpg`).
    Frame: tela própria "OS aberta", com faixa branca de borda verde, cartão da OS nova, "Ver detalhe da OS" e "Voltar para a lista".
    App: volta à lista com faixa verde preenchida, colada ao cabeçalho (`screens/order-list/order-list-screen.tsx:91`).
    Precisa de decisão (seção 5). Não corrigir antes dela.

D2. Borda de erro presa no campo Cliente (`defeito-borda-cliente.jpg`). Defeito, visto no app rodando.
    Passos: enviar o formulário vazio e escolher um cliente.
    O campo fica com borda vermelha de 2 px, válido e sem mensagem. A faixa já conta só 2 campos.
    Causa (leitura de código): o `focus()` por código chama `onFocus()` (`components/ui/select-field/select-field.tsx:43`), o toque nunca gera `onBlur`, e a borda usa `focused || hasError` (`components/ui/select-field/select-field.tsx:68`).
    Correção sugerida: limpar o foco ao abrir o seletor, com teste.

D3. Barra de status invisível nos seletores (`seletor-cliente.jpg`, `seletor-veiculo.jpg`). Defeito de acessibilidade.
    Conteúdo branco sobre `#F7F5F2`, contraste 1.09:1.
    O modal (`components/ui/picker-sheet/picker-sheet.tsx:51`) não troca o estilo claro herdado do cabeçalho.
    Correção sugerida: `<StatusBar style="dark" />` dentro do modal.

D4. Lista filtrada (O6, par `O6.jpg`).
    Falta o botão "Limpar filtro" quando o filtro tem resultado.
    No frame, "Limpar filtro" e "Nova OS" (sem ícone "+") vêm logo abaixo dos cartões. No app, "+ Nova OS" fica preso no rodapé (`components/ordens/order-list/order-list.tsx:58`).

D5. Cliente sem veículo (N6, par `N6.jpg`).
    O app mantém Descrição e Previsão, que o frame esconde.
    Aviso: rosa de erro no app (`components/ordens/order-vehicle-field/order-vehicle-field.tsx:77`); no frame é branco, borda bronze e texto petróleo.
    "Abrir OS" desabilitado (`components/ordens/order-create-form/order-create-form.tsx:175`): vermelho esmaecido no app, cinza quente no frame.

D6. Anúncio no iOS. Só leitura de código; VoiceOver não testado.
    A faixa de erro de Nova OS (`components/ordens/order-create-form/order-create-form.tsx:106`) e a tela de erro (`components/ui/error-state/error-state.tsx:36`) dependem de `accessibilityLiveRegion`, que só vale no Android.
    Correção sugerida: `AccessibilityInfo.announceForAccessibility`, como a faixa de sucesso já faz.

D7. Urgência do anúncio. A F28 pede erro "assertive". A faixa padrão é "polite" (`components/ui/inline-alert/inline-alert.tsx:25`).
    A mesma troca de D8 resolve.

### Média

D8. Ícone da faixa de erro (N2, N4, N11, N12): círculo "!" no app, triângulo no frame.
    Correção sugerida: `tone="warning"` em `components/ordens/order-create-form/order-create-form.tsx:106`.

D9. Primeiro campo inválido (N2, N11, N12): o frame tem anel de foco petróleo (`319:911`); o app não distingue o campo focado dos outros com erro.

D10. Carregando em Nova OS (N8): app com indicador central; frame com arco pequeno, texto no topo e blocos de esqueleto.

D11. Telas de erro (O4, N9): ícone de nuvem (`components/ui/error-state/error-state.tsx:41`) em vez de Wi-Fi cortado; botões no rodapé em vez de logo abaixo da descrição.
    O ícone é de componente base e está travado em `error-state.test.tsx`: mudar afeta outras telas.

D12. Caixa informativa (N1, N7): cinza com borda clara no app; branca, borda petróleo de 1 px e texto petróleo médio no frame.

D13. Controles.
    Desabilitados (N3, N6, N7 e veículo em N2 e N11): cinza azulado com borda no app; cinza quente sem borda no frame.
    "Cancelar" desabilitado (N3): contorno esmaecido no app; preenchido cinza no frame.
    Botões secundários: transparentes com borda fina no app; brancos com borda mais grossa no frame.

D14. Rótulos dos campos: cinza `#6E6A66` no app, petróleo no frame. Os dois passam em AA.

D15. Descrição com várias linhas (76 pt) no app; linha única (~47 pt) no frame. Precisa de decisão (seção 5).

### Baixa

D16. Indicador nativo do iOS no lugar do arco petróleo (O3, N3, N8).
D17. Erro em `#B5453D` no app e `#923631` no frame; borda mais grossa; texto de exemplo cinza em vez de avermelhado.
D18. Cartão: raio 12 e respiro 14 no app; 8 e 13 no frame.
D19. Chips recuados ~4 pt em relação à busca (O1); texto do chip petróleo no app, cinza no frame.
D20. Vão entre campos: 16 no app, 12 no frame.
D21. Aba Financeiro esmaecida no app (desabilitada desde a F33); normal no frame. Fora da F42.

A borda `#8C8780` de campos e chips é mais escura que no frame, mas foi aprovada (decisão D-17 da F41). Não mudar.

## 4. Contraste medido

Fórmula da WCAG, sobre os valores de `theme/tokens.ts`. Texto pede 4.5; borda, ícone e texto grande pedem 3.

| Uso | Frente | Fundo | Razão | AA |
|---|---|---|---|---|
| Barra de status no seletor (D3) | `#FFFFFF` | `#F7F5F2` | 1.09 | reprova |
| Texto de erro no app | `#B5453D` | `#F7F5F2` | 4.97 | passa |
| Texto de erro no frame | `#923631` | `#F7F5F2` | 6.91 | passa |
| Rótulo do campo | `#6E6A66` | `#F7F5F2` | 4.93 | passa |
| Texto cinza sobre campo com erro | `#6E6A66` | `#F6E7E5` | 4.46 | reprova por pouco |
| Borda do campo | `#8C8780` | `#F7F5F2` | 3.28 | passa |
| Faixa de sucesso | `#FFFFFF` | `#3E6E4A` | 5.94 | passa |
| Selo Aberta | `#FFFFFF` | `#6E6A66` | 5.36 | passa |
| Selo Em análise | `#FFFFFF` | `#33575D` | 7.89 | passa |
| Selo Aguardando peça | `#FFFFFF` | `#8A6A2F` | 5.02 | passa |
| Selo Em andamento | `#FFFFFF` | `#2C5258` | 8.55 | passa |
| Selo Finalizada | `#FFFFFF` | `#4D7A58` | 4.95 | passa |
| Selo Entregue | `#FFFFFF` | `#3E6E4A` | 5.94 | passa |
| Selo Cancelada | `#FFFFFF` | `#B5453D` | 5.41 | passa |
| Aba inativa | `#B7B2AC` | `#1E3A3F` | 5.76 | passa |
| Aba ativa | `#EE8279` | `#1E3A3F` | 4.68 | passa |

D22. Média. O texto de exemplo (`color.text.placeholder`) sobre o fundo rosado de campo com erro fica em 4.46. O cinza foi aprovado na F41 (D-17); o problema aparece só nesse fundo. O frame usa o tom de erro nesse estado.

## 5. Decisões pendentes (pessoa ou comandante)

1. D1: a história US-OS-FRONT-08 pede voltar à lista com confirmação anunciada; o frame N5 desenha outra tela, com "Ver detalhe", que está fora da F42. Sugestão: manter o app e ajustar o frame.
2. D15: manter várias linhas é melhor para digitar. Sugestão: manter e registrar no frame.
3. A F28 precisa de aprovação para a paridade valer.

## 6. Não verificado

- Android, VoiceOver, TalkBack e navegação por teclado.
- Larguras 360, 768 e 1280.
- Paginação e falha só na busca de veículos.
- API real.
- Alvo de toque: não foi medido no app nesta conferência.
- N12: o teclado ficou aberto, cobrindo a mensagem e os botões. A captura foi conduzida por script e o teclado numérico do iOS não tem tecla de retorno. Conferir à mão se dá para fechar o teclado e chegar em "Abrir OS".

## 7. Dados pessoais

Os seletores mostram só o nome do cliente e a placa com o modelo do veículo, sem CPF, telefone, e-mail ou endereço. As capturas usam os dados fictícios da F28. Esta etapa não coleta nem guarda dado pessoal.
