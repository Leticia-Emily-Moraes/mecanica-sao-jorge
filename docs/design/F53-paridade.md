# F53 — Garagem: paridade app × F46 e acessibilidade

## 1. Método

- Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção `373:9123`. Somente leitura.
- A F46 segue registrada em `figma.md` como "aguardando aprovação" (D1 da especificação); o pedido da F53 a trata como aprovada.
- App: iOS Simulator (iPhone 17 Pro, 402 × 874), Expo Go, contra API simulada. Não foi usada a API real nesta conferência.
- Cada par em `F53-capturas/` traz o frame à esquerda e o app à direita.
- Não conta como divergência: barra de status, largura 402 × 360, renderização de fonte, indicador de atividade nativo (O4, R2) e área segura na barra de abas.
- Nenhum código foi alterado nesta etapa. Caminhos abaixo relativos a `apps/mobile/src`.

## 2. Estados e fluxo

| Estado                        | Nó          | Par                                               | Resultado                       |
| ----------------------------- | ----------- | ------------------------------------------------- | ------------------------------- |
| Preenchido                    | `373:9124`  | [A1](F53-capturas/A1-preenchido.jpg)              | diverge: C4, C10, S4            |
| Carregando                    | `373:9237`  | [A2](F53-capturas/A2-carregando.jpg)              | diverge: C5, C6, C10            |
| Vazio                         | `373:9361`  | [A3](F53-capturas/A3-vazio.jpg)                   | diverge: C10                    |
| Erro                          | `373:9490`  | [A4](F53-capturas/A4-erro.jpg)                    | diverge: C10                    |
| Escolher cliente              | `375:9293`  | [O1](F53-capturas/O1-selecionar-cliente.jpg)      | diverge: C1, C7, C8, D6, D7, S3 |
| Escolher veículo              | `375:9357`  | [O2](F53-capturas/O2-selecionar-veiculo.jpg)      | diverge: C4, C7                 |
| Cliente sem veículo           | `375:9441`  | [O2s](F53-capturas/O2s-sem-veiculo.jpg)           | diverge: C2, C3                 |
| Veículo em outra vaga         | `375:9471`  | [O2v](F53-capturas/O2v-veiculo-em-outra-vaga.jpg) | diverge: C1, C4, C7, C9         |
| Confirmar ocupação            | `375:9504`  | [O3](F53-capturas/O3-confirmar-ocupar.jpg)        | diverge: S1                     |
| Ocupando                      | `375:9534`  | [O4](F53-capturas/O4-ocupando.jpg)                | diverge: S1, S2                 |
| Ocupada                       | `375:9598`  | [O5](F53-capturas/O5-ocupada-sucesso.jpg)         | diverge: C4, C9, C11, D3        |
| Erro ao ocupar                | `375:9568`  | [O6](F53-capturas/O6-erro-ocupar.jpg)             | diverge: S1                     |
| Vaga ocupada por outra pessoa | `375:9718`  | [O7](F53-capturas/O7-conflito.jpg)                | diverge: C9, C11, D3 (ver 6)    |
| Confirmar liberação           | `375:9838`  | [R1](F53-capturas/R1-confirmar-liberar.jpg)       | diverge: S1                     |
| Liberando                     | `375:9947`  | [R2](F53-capturas/R2-liberando.jpg)               | diverge: S1, S2                 |
| Liberada                      | `375:10169` | [R3](F53-capturas/R3-liberada-sucesso.jpg)        | diverge: C9, C11                |
| Erro ao liberar               | `375:10060` | [R4](F53-capturas/R4-erro-liberar.jpg)            | diverge: S1                     |

## 3. Devolvido ao ORLA (código da F53)

| Id  | Tipo      | Divergência                                                                                                                                                                                    | Onde                                                                                                                                                                | Esperado (frame)                                                                                                                                                                                 |
| --- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C1  | estrutura | Alta. O1: lista cortada no meio da tela, 4º cliente pela metade, nota invisível, área em branco. O2v: aviso solto no meio da tela. Causa: corpo e rodapé dividem a altura, ambos com `flex: 1` | `components/ui/screen-footer/screen-footer.styles.ts` (`footer`), `components/garagem/occupy-slot-flow/occupy-slot-flow.styles.ts` (`body`), `occupy-slot-flow.tsx` | lista ocupa a altura até o rodapé; rodapé só do tamanho dos botões; aviso 12 abaixo do último cartão (`375:9493`). `ScreenFooter` é compartilhado: corrigir no fluxo, sem mudar as outras telas  |
| C2  | token     | O2s: mensagem em `typography.stateTitle` (Barlow SemiBold 20, cor primária)                                                                                                                    | `components/garagem/occupy-slot-flow/vehicle-step.tsx` (`emptyTitle`)                                                                                               | texto único em Inter Regular 14, cor secundária (`375:9445`): mensagem, linha em branco, explicação                                                                                              |
| C3  | estrutura | O2s: dois botões logo após o texto e Cancelar sozinho no rodapé                                                                                                                                | `vehicle-step.tsx`, `occupy-slot-flow.tsx`                                                                                                                          | os três juntos no rodapé, intervalo 12: Adicionar veículo, Escolher outro cliente, Cancelar (y 571, 633, 695)                                                                                    |
| C4  | estrutura | Selo "Ocupada", "Disponível" e "Na Vaga 01" preso ao topo do cartão (`alignSelf: 'flex-start'`)                                                                                                | `components/garagem/garage-card/`                                                                                                                                   | centralizado na vertical (y 19,5 em cartão de 62). Envolver o selo numa `View` local; não mudar `status-badge`                                                                                   |
| C5  | estrutura | "Carregando vagas…" centralizado                                                                                                                                                               | `garage-placeholder.styles.ts` (`loadingText`)                                                                                                                      | alinhado à esquerda (`373:9360`)                                                                                                                                                                 |
| C6  | medida    | Esqueleto com 60 de altura: salto de 2 por cartão ao carregar                                                                                                                                  | `garage-placeholder.styles.ts`                                                                                                                                      | 62; barras em y 15 e 35                                                                                                                                                                          |
| C7  | token     | Intervalo 8 (`spacing.sm`) entre cartões de cliente e de veículo                                                                                                                               | listas do fluxo de ocupar                                                                                                                                           | 12                                                                                                                                                                                               |
| C8  | token     | O1: nota em `typography.caption` 12, centralizada (lido no código; C1 a esconde)                                                                                                               | estilo `footnote` do passo de cliente                                                                                                                               | 14, à esquerda (`375:9303`)                                                                                                                                                                      |
| C9  | token     | Avisos de sucesso, conflito e veículo em outra vaga em Inter SemiBold 14 (`typography.label`)                                                                                                  | `components/ui/inline-notice/inline-notice.styles.ts` (`message`)                                                                                                   | Inter Medium 14 (`375:9713`). `InlineNotice` é compartilhado: conferir os outros usos antes                                                                                                      |
| C10 | medida    | Seção Garagem começa cerca de 8 mais perto do cabeçalho                                                                                                                                        | `components/garagem/garage-section/garage-section.styles.ts` (`content`, `spacing.md`)                                                                              | `373:9127` em y 24 na área de conteúdo; o app usa 16                                                                                                                                             |
| C11 | medida    | Menor. Aviso de resultado cerca de 8 acima da barra de abas                                                                                                                                    | tela Início                                                                                                                                                         | 11                                                                                                                                                                                               |
| S4  | ícone     | Cartão de vaga usa Ionicons `car-outline` (dois faróis redondos); o componente do frame tem cabine trapezoidal e barra de para-choque                                                          | `garage-card.tsx`; o mesmo ícone está em `components/ui/vehicle-tile/vehicle-tile.tsx`                                                                              | vetor do componente `10:286`, como já feito na barra de abas (commit `37b31e1`). A F41 (T-03) registra ícones do Figma como referência provisória: se o PO mantiver essa leitura, S4 vira aceite |

## 4. Design system compartilhado (não mudar dentro da F53)

Afetam o app inteiro. Precisam de decisão do ORLA com o design.

| Id  | Divergência                          | App                                       | Figma                                              |
| --- | ------------------------------------ | ----------------------------------------- | -------------------------------------------------- |
| S1  | Diálogo: fonte do título             | Barlow Bold 22 (`typography.dialogTitle`) | Barlow Condensed SemiBold 20 (`375:9527`)          |
| S1  | Diálogo: intervalos e largura        | 14 e 10; máximo 320                       | 12 e 12; 310                                       |
| S2  | Botão secundário desativado (O4, R2) | contorno com opacidade                    | preenchido `#e2deda`, texto `#6e6a66` (`174:3031`) |
| S3  | Iniciais do avatar                   | primeiro e último nome ("JM")             | "JC". Manter: decisão D-14 do projeto              |

## 5. Conteúdo e dados (PO)

| Id  | Frame                   | App                            | Registro na especificação     |
| --- | ----------------------- | ------------------------------ | ----------------------------- |
| D3  | "agora"                 | "há menos de 1 min" (critério) | ajustar o frame               |
| D6  | "2 veículos" no cliente | telefone ou e-mail             | a API não devolve quantidade  |
| D7  | "documento"             | "e-mail"                       | a API não busca por documento |

Demais (D1, D2, D4, D5, D8 a D12): `F53-especificacao-garagem.md`, seção 12.

## 6. O que confere

- Cabeçalho e título, texto do indicador, barra de ocupação (cores e medidas).
- Cartão de vaga de 62 e intervalo 8 na Início, textos e símbolo "P".
- A3 e A4: estrutura, textos, centralização e botão secundário.
- Diálogos: textos e variantes dos botões. Avisos: textos, ícones e cor do contorno.
- Esqueleto na mesma cor (`#f1f5f9`); Cancelar secundário no rodapé.
- O7: o app mostra a Vaga 02 "Livre" e "2 de 3"; o frame mostra ocupada e "3 de 3". É limite da API simulada (devolveu 409 sem ocupar a vaga), não defeito do app. O código chama a recarga; o resultado com a vaga de fato ocupada não foi visto.
- Fora do escopo: "Pagamentos pendentes" (F54) e desenho da barra de abas (F47).

## 7. Acessibilidade

Verificado no app em execução (propriedades dos elementos):

- Nomes acessíveis das vagas conforme a especificação (9.2).
- Cliente: "Roberto Alves, (11) 98888-1234". Veículo: "Chevrolet Onix, placa RBA2C45, disponível" e "Honda Civic, placa ABC1D23, na Vaga 01".
- "Tentar novamente, ocupar a Vaga 02", "Tentar novamente, liberar a Vaga 01", "Adicionar veículo para Marcos Lima", "Voltar".
- Alvos: botões 50, cartões 62 ou mais (mínimo 24).

Verificado só no código:

- Os diálogos de ocupar e liberar pedem o foco no título (`focusTitle`, `confirm-dialog.tsx`).
- O cartão de vaga recebe a referência para o foco voltar a ele (`garage-section.tsx`, `triggerRef`) e desenha anel de foco.

Não verificado:

- Fala real do VoiceOver e do TalkBack, ordem de foco, foco no título do diálogo e anúncios sem mover o foco.
- Teclado externo, Android, larguras 768 e 1280, fonte ampliada.

A tarefa 10 fica parcial até a conferência com leitor de tela em aparelho.
