# F47 · Paridade da tab bar: app × Figma (2026-12-25, ESQUADRO)

Referência: barra `277:5053` do frame `276:4987`, arquivo `FPdB8RymAnN81pbKfizdzE`.
App: iPhone 17 Pro (simulador, 402 × 874 pt, @3x), Metro na porta 8082 a partir deste projeto.
A barra `277:5053` ainda **não tem aprovação registrada** (ver `figma.md`, F47).

## Capturas lado a lado

| Estado | App | Figma `277:5053` |
|---|---|---|
| Ativo (Início) | ![app ativo](F47-capturas/paridade/app-ativo.png) | ![figma ativo](F47-capturas/paridade/figma-ativo.png) |
| Inativo (Ordens) | ![app inativo](F47-capturas/paridade/app-inativo.png) | ![figma inativo](F47-capturas/paridade/figma-inativo.png) |
| Indisponível (Financeiro) | ![app indisponível](F47-capturas/paridade/app-indisponivel.png) | ![figma indisponível](F47-capturas/paridade/figma-indisponivel.png) |

Barra inteira:

Figma
![barra figma](F47-capturas/paridade/figma-barra-277-5053.png)

App, Início, Ordens, Clientes e Catálogo ativos
![app início](F47-capturas/paridade/app-barra-inicio.png)
![app ordens](F47-capturas/paridade/app-barra-ordens.png)
![app clientes](F47-capturas/paridade/app-barra-clientes.png)
![app catálogo](F47-capturas/paridade/app-barra-catalogo.png)

Variantes do item no Figma (`376:10993`: padrão, selecionado, foco, indisponível)
![variantes](F47-capturas/paridade/figma-estados-376-10993.png)

## Conferido e igual

- Ordem: Início, Ordens, Clientes, Catálogo, Financeiro.
- Altura 62 pt; destaque de cerca de 40 × 22 pt.
- Item ativo branco com destaque e rótulo em peso maior; inativos em `#B7B2AC`.
- Medidas do app são estimadas pela captura: topo do destaque ≈ 11 pt (Figma 11,5) e centro do rótulo ≈ 43,7 pt (Figma 44,5).

## Divergências

| # | Item | App | Figma | Situação |
|---|---|---|---|---|
| D1 | Indisponível | `#B7B2AC` a 50% (2,58:1, isento por estar desabilitado) | `277:5053`: opacidade cheia. `376:10986`: cheia com risco. `83:844`: 50% | Três tratamentos no arquivo. Falta a pessoa decidir. Recomendo 50%, como no app; sem o risco, a diferença visual depende só de tom e o leitor de tela anuncia o indisponível |
| D2 | Cor do item selecionado | Branco (12,12:1) | `277:5053` e `376:10970`: branco. `20:1102`, `20:1340`: coral `#EE8279` (4,68:1). `20:1544`, `20:1850`: `#B5453D` (2,24:1, reprova AA) | Falta a pessoa decidir entre branco e o coral da D-17 |
| D3 | Destaque em outras abas | Em qualquer aba ativa | `277:5053` só desenha no Início; `376:10970` prevê no item selecionado; barras antigas não têm | Falta confirmar na aprovação |
| D4 | Ícones | Ionicons (`home-outline`, `document-text-outline`, `people-outline`, `cube-outline`, `card-outline`) | Vetores próprios (casa sem chaminé; pessoas e cartão com outro desenho) | Aberta (P-10) |
| D5 | Peso do traço dos ícones | Aparenta ser mais fino (não medido no vetor) | 1,833 | Aberta, junto com D4 |

Não são divergência: célula de 80,4 pt no app contra 72 no frame (largura do aparelho) e a área segura abaixo da barra.

Não comparado: foco de teclado, leitor de tela, pressionado, 320 pt e fonte em 200% (ver `F47-qa.md`).

## Depois da revisão humana de 2026-12-25 (ESQUADRO, só leitura)

| Figma F46-A1 `373:9124` | Figma `276:4987`, barra `277:5053` (gate) |
|---|---|
| ![F46-A1](F47-capturas/paridade/figma-frame-f46-a1-373-9124.png) | ![frame](F47-capturas/paridade/figma-frame-276-4987.png) |

- D6 confirmada em tela: `373:9207` usa destaque branco cheio com ícone escuro; `277:5053`, branco a 12%. Decisão em `figma.md`.
- D4 e D5: vetores de `277:5053` salvos em `F47-capturas/vetores/`; troca especificada na seção 11.1 da especificação.
- O1 (destaque no topo): correção na seção 11.4.
- Não comparei os SVGs de `376:10993` com os de `277:5053`; só a imagem.
- O item Início inserido na passagem anterior em `20:1102`, `20:1340`, `20:1544` e `20:1850` mexeu em componentes da F34, apesar do pedido de não alterar as entregas da F33 e F34. Não desfiz; a pessoa decide.

## Revisão de 2026-12-25 (ESQUADRO, segunda passagem)

**Não houve captura nova do app.** O simulador com este projeto estava no Login, e subir API e Metro próprios para entrar não foi autorizado na sessão. As capturas do app acima são as de `03245d8`. Desde então, `git diff 03245d8 HEAD -- apps/mobile` só mostra três arquivos de teste e a remoção de um texto sem uso em `strings.ts`; nenhum componente, estilo ou token da barra mudou. O Figma foi relido nesta passagem (sessão `ccfcb1ed-4be3-4ea7-99e1-e9d0fc12511e`, só leitura).

Tela inteira:

| Figma `276:4987` | App (`03245d8` ou anterior) |
|---|---|
| ![frame](F47-capturas/paridade/figma-frame-276-4987.png) | ![início](F47-capturas/01-inicio.png) |

O conteúdo acima da barra (Garagem e Pagamentos pendentes) é da F53 e da F54 e está fora da F47.

Para o ORLA:

| # | Tipo | Achado | Ação |
|---|---|---|---|
| D4a | Ícone | Início: o app (`home-outline`) tem chaminé; `277:5056` não | Usar o vetor do frame |
| D4b | Ícone | Ordens: o app (`document-text-outline`) tem o canto dobrado; `277:5060` é um retângulo de cantos arredondados com linhas | Usar o vetor do frame |
| D4c | Ícone | Clientes e Financeiro têm desenho diferente; Catálogo é o mais próximo | Usar os vetores do frame |
| D6 | Estado | `376:10970` (selecionado) desenha a pílula **branca cheia com ícone escuro**; `277:5055` e o app usam branco a 12% com ícone branco. O registro anterior não anotou isso | Não mudar antes da decisão da pessoa. Recomendo 12%, que é o frame do gate |
| O1 | Layout | Em duas linhas (320 com fonte ampliada, captura `07`), o destaque de Início encosta no topo da barra | Dar recuo vertical (`spacing.xs`) só no modo de duas linhas, com teste. O Figma não desenha esse modo, então não conta como divergência |

Texto: os cinco rótulos conferem com o frame. Tokens: fundo, branco, `#B7B2AC`, 11 pt em 500/600 e destaque 40 × 22 com raio 10 conferem no código com o frame.

Estados: a barra não tem carregando, vazio nem erro próprios. Selecionado (ver D6), indisponível (D1) e foco dependem de decisão ou de conferência em aparelho.

Segue sem conferência: VoiceOver, TalkBack, teclado externo, anel de foco no app, Android e aparelho de 320 pt.

## Depois da troca dos ícones (ORLA, 2026-12-25)

D4, D4a, D4b, D4c e D5: o app passou a desenhar os vetores de `277:5053`, com traço 1,833. O1: recuo vertical aplicado no modo de duas linhas. Capturas `11` a `14` em `F47-capturas/` (iPhone 17 Pro, iOS 26.5, simulador), comparadas a olho, sem sobreposição. D1, D2, D3 e D6 seguem com a pessoa.

## Lado a lado com os vetores do frame (ESQUADRO, após a revisão das 20:06)

| Figma `276:4987` | App, iPhone 17 Pro, simulador (captura `11`) |
|---|---|
| ![frame](F47-capturas/paridade/figma-frame-276-4987.png) | ![início](F47-capturas/11-inicio-vetores.png) |

- O frame foi exportado de novo e é idêntico, byte a byte, ao PNG do repositório.
- Na barra, a olho: ordem, rótulos, ícones, destaque e seleção conferem. Diverge o Financeiro esmaecido (D1, pendente de decisão).
- O conteúdo acima da barra é da F53 e da F54.
- A captura do app é a do ORLA; não fiz captura nova. As capturas "App" das seções anteriores mostram os ícones antigos.
- Leitor de tela, teclado, aparelho de 320 pt e Android seguem sem conferência: a tarefa 9 continua aberta.

## Atualização do Figma

Item **Início** inserido na primeira posição, sem mudar cor ou peso das demais células.

| Nó | O quê | Célula nova |
|---|---|---|
| `20:1102` | Componente de alta fidelidade | `383:841` |
| `20:1340` | Idem | `383:1262` |
| `20:1544` | Idem | `383:1281` |
| `20:1850` | Idem | `383:1300` |
| `20:409` | Componente de wireframe | `383:1315` |
| `20:650` | Idem | `383:1318` |
| `20:941` | Idem | `383:1321` |
| `1:350` | Frame solto de wireframe | `383:1324` |

Ajustes decorrentes:
- `89:1003` e `83:845`: célula Início a 50%, como as outras quatro.
- `83:869`: "os 4 itens" virou "os 5 itens".
- `251:1076`: largura de 358 para 346, a do frame `251:1075` (o Financeiro ficava cortado).
- `251:1099`: anel de foco reposicionado sobre Ordens (x 70, largura 67).

Conferência: busca nas páginas do arquivo por barras com Clientes, Catálogo e Financeiro encontrou 110 com cinco itens e Início primeiro, e nenhuma fora disso. Capturas vistas de `20:1102`, `20:1340`, `20:1544`, `20:1850`, `20:409`, `1:350`, `83:844`, `89:976` e `251:1075`; as demais foram conferidas só pela estrutura.

Pendências no arquivo:
- Nomes das camadas dos componentes ainda listam quatro itens.
- Wireframes ainda dizem "OS" onde o app diz "Ordens".
- O ícone de casa das células novas é cópia do frame `277:5056`, não um componente.
- Não há versão nomeada anterior à mudança: `save_file_version` não foi autorizado. Resta o histórico automático do Figma.
