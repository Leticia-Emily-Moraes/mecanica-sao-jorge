# F45 · Rodada 16 do ESQUADRO: leitura do Figma, lacunas da rodada 11 e par do E1

Autoria: ESQUADRO (etapa 4 de 6). Data: 2026-11-30. Arquivo Figma `FPdB8RymAnN81pbKfizdzE`, sessão `ef6ffe52-b6cb-4939-b5cc-d5749cdf43b4`. Branch `docs/f45-revisao-sprint-02-rodada-2`.

**Somente leitura no Figma: nenhum nó foi criado, movido, ocultado ou alterado.** Nenhum código de produto foi alterado. Esta rodada não refaz a conferência das rodadas 6, 7, 10, 11 e 13: ela fecha três lacunas que a rodada 11 deixou na seção 6 ("o que não verifiquei") e tenta de novo a aprovação da F26.

## 1. Aprovação da F26 (critério 1)

| Item | Resultado |
|---|---|
| `get_comments` (arquivo todo, `limit` 50) | **Negado de novo**: "requested permissions to use `mcp__figma-remote__get_comments`, but you haven't granted it yet". Não contornei. Não há comentário lido, nem a favor nem contra |
| Nome da seção `106:2097` | "F26 — Clientes e Veículos — protótipo de alta fidelidade **(aguardando aprovação)**" |
| Contagem | 130 filhos, 41 frames de primeiro nível, 0 ocultos (mesma lista da rodada 13) |

**Ressalva registrada:** não existe registro de aprovação da F26 legível por agente. A aprovação **não é presumida**. F26 segue **Não verificada** e nenhuma feature fica Aprovada. A linha só muda com a fonte da decisão (comentário no Figma com link, ou linha do PO em `F45-registro-do-po-e-cards-de-correcao.md`). Para o ESQUADRO ler, a pessoa precisa conceder a permissão de `get_comments` na sessão.

## 2. Lacunas da rodada 11 fechadas por leitura (frame × código)

### 2.1 Selos de status do V1 `106:2214`

| Selo | Figma | App (`status-badge.styles.ts`, `tokens.ts`) | Resultado |
|---|---|---|---|
| EM ANDAMENTO `106:2256` | fundo `#2C5258`, pílula, texto Inter Semi Bold 12 branco | `color.status.inProgress` = `deepTeal` `#2C5258`, `radius.pill`, `typography.badge` (Semi Bold 12), `color.text.onBrand` | igual |
| ENTREGUE `106:2264` e `106:2272` | fundo `#3E6E4A`, texto branco | `color.feedback.success` = `moss` `#3E6E4A` | igual |
| Contraste (calculado sobre os tokens, não medido no app) | branco sobre `#2C5258` = **8,55:1**; branco sobre `#3E6E4A` = **5,94:1** | | passam AA (4,5) |
| Informação só por cor | não: o status é o texto do selo | o texto é o conteúdo | passa |

**R16-01 (nova, Baixa, hipótese não medida): o selo do app pode ficar 2 px maior que o do Figma.** O Figma desenha o selo de EM ANDAMENTO com 123 × 23 e **sem traço** (texto 103 × 15, 10 de cada lado, 4 em cima e embaixo). O `StatusBadge` do app põe `borderWidth: hairline` (1) na mesma cor do fundo em todos os tons, então a caixa soma 1 px por lado: 125 × 25 se a linha do texto medir 15. Não medi no app renderizado (sem aparelho); o `lineHeight` do texto no dispositivo pode mudar a conta. Esperado se confirmar: compensar o traço no `padding` (como o `text-field.styles.ts` já faz para o campo) ou tirar o traço dos tons preenchidos e deixá-lo só no `neutral`. Destino: F-APP-15, junto da conferência de medidas em aparelho. Não é achado pequeno desta revisão (limite de 5 correções já usado).

Também lido: as etiquetas "Exemplo" (traço `#1E3A3F`, Inter Semi Bold 12) dos três cartões de OS do V1 são dado de demonstração do frame; o app não as desenha (histórico vem vazio até a F-API-10). Já registrado como P-04 e P-11.

### 2.2 Borda dos campos de meia largura (N1 `106:2334`, N3 `106:2440`, M1 `106:2368`)

| Estado | Figma | App (`text-field.styles.ts`) | Resultado |
|---|---|---|---|
| Repouso (Marca, Modelo, Ano, Cor, largura 159 × 46) | traço `#8C8780`, 1 px, raio 8 | `border.default` `#8C8780`, `hairline` 1, `radius.sm` | igual |
| Erro (N3: Placa, Modelo, Ano) | traço `#B5453D`, 2 px | `inputRowHighlighted`, `borderWidth.field` 2, cor de erro | igual |
| Passo entre linhas de campos | rótulo a y 181 e y 261 (**80**) | `container.marginBottom` 16 → 84 | confirma DIV-8 também em N1, N3 e M1 |

Isso fecha a linha "borda dos campos de meia largura: não li" do checklist da rodada 10. **R10-03 confirmada na leitura:** em N3 o campo Marca (`106:2457`) tem traço neutro `#8C8780` de 1 px enquanto a faixa diz "3 campos" (Placa, Modelo e Ano têm traço vermelho). Marca vazia obrigatória sem destaque continua sendo decisão do PO.

### 2.3 Diálogos de descartar X1 a X4

X1 `119:905`, X2 `119:976`, X3 `119:1041` e X4 `119:1120` têm a **mesma geometria**: fundo `#1E3A3F` a 55%, cartão 316 × 246 em (23, 248), raio 10, título Barlow Condensed Bold 22, mensagem Inter Regular 14, botões de 276 × 50 em y 364 e y 424 (vão 10), textos "Continuar editando" e "Descartar". Contra `confirm-dialog.styles.ts`: overlay `color.surface.overlay` = `rgba(30,58,63,0.55)`, `paddingHorizontal` 22 (360 − 44 = 316), `padding` 20 (texto em x 43), `gap` 14 (título a mensagem a botão) e 10 entre botões: **sem divergência de medida**; só PA-06 (X de fechar), já com o PO. Fecha a frase "não reli X2 a X4".

## 3. Par do E1 (editar cliente, preenchido) comparado por imagem

Abri `figma-f26-sem-foco/E1-106-2300.png` e `app-E1-editar-cliente-preenchido-ios-402x874.png`. **Não montei o arquivo do par** (`pares/par-E1-…`): o Python desta máquina não tem Pillow e o ImageMagick e o `sips` ficam fora da pasta permitida. Comparação feita olhando as duas imagens, não por medida de pixel.

| Elemento | Figma | App | Classe |
|---|---|---|---|
| Cabeçalho (Voltar 36, título Barlow Condensed) | igual | igual | sem divergência |
| Rótulos, campos, "opcional", aviso de nota fiscal sob o CPF | igual | igual | sem divergência |
| Asterisco de "Nome completo" | vermelho `#B5453D` | cinza, no mesmo texto do rótulo | **real**: N-04, card F-APP-1 |
| Borda do Endereço | clara `#E2DEDA` (1,34:1) | `#8C8780` | **real, no Figma**: R10-01 |
| Botões "Cancelar" e "Salvar alterações" | ancorados na base do frame | logo abaixo do campo Endereço | **real**: PA-04 (já com decisão proposta: em fluxo, ajustar o Figma) |
| Barra de status, ilha dinâmica, tamanho 402 × 874 | não tem | tem | plataforma |
| Dados (Teodoro Lemos × Maria Souza Fictícia) e quebra do endereço | outro texto | outro texto | massa de teste |

Nenhuma divergência além das já registradas. **Aviso de privacidade:** a captura do app do E1 mostra o campo CPF inteiro, sem máscara (é o formulário de edição). É a captura E1 já registrada como VG-10 (F-API-6 e F-APP-8, até 2026-12-04); este documento não repete o valor.

## 4. Pedidos da revisão humana que dependem de aparelho (critérios 7, 8 e 9)

| Pedido | Estado hoje |
|---|---|
| Percorrer as 7 telas com VoiceOver ou TalkBack e teclado externo; anel de foco do cabeçalho (N-05); contraste no app renderizado | **Não feito.** Nenhum simulador iOS está ligado (`xcrun simctl list devices booted` vazio), não há Android, e leitor de tela não se opera por agente. **Critério 7 segue não atendido**; F-APP-4 (ORLA com aparelho), prazo 2026-12-09. Se a revisão fechar antes, o PO assina a ressalva escrita |
| Capturas 360 × 740 e quatro estados com API desligada e "tentar novamente" | **Não feito.** O simulador iOS não tem 360 × 740 e a API e o Expo não estão no ar nesta sessão. As 18 capturas do app e os 13 pares existentes são iOS 402 × 874. Lacunas de design D-PO-4 mantidas (preenchido em criar, vazio em editar) |
| Divergências além de DIV-1 a DIV-9 e R10-01 a R10-04 | uma nova, **R16-01** (selo, hipótese). Nenhuma outra surgiu |
| Medir o botão de ícone (36 contra 44) antes do F-APP-15 | já corrigido na rodada 11: a caixa visível mede 36 no Figma e no app; o 44 é a anotação do alvo de toque. Falta só medir o alvo em aparelho |

## 5. Não consegui

- Ler comentários e a aprovação da F26 (`get_comments` negado).
- Capturas do app em 360 × 740, leitor de tela, teclado externo e contraste renderizado (sem aparelho).
- Montar o arquivo do par do E1 (sem biblioteca de imagem acessível).
- Carregar a instrução `figma-use` (`get_figma_skill` não está disponível); usei `use_figma` só para leitura.
- Reler os frames fora de V1, N1, N3, M1 e X1 a X4 nesta rodada.

## 6. Dono e prazo

| Pendência | Dono | Prazo |
|---|---|---|
| Aprovação da F26 e decisões da seção 3.3 da rodada 11 (inclui R10-03) | PO | 2026-12-02 |
| Permissão de `get_comments` para o ESQUADRO | pessoa | até o PO registrar a aprovação |
| R16-01 (selo 2 px), junto de F-APP-15 | ORLA | a definir pelo PRUMO |
| Leitor de tela, teclado, 360 × 740, quatro estados com API desligada (F-APP-4) | pessoa com aparelho, ORLA | 2026-12-09 |
