# F47 · Tab bar de 5 itens

Data: 2026-12-24. Autor: ESQUADRO. Arquivo Figma: [`FPdB8RymAnN81pbKfizdzE`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=276-4987), frame `276:4987`, barra `277:5053`. Só leitura: nada foi criado nem alterado no Figma.

**Gate do ADR-056:** a aprovação da barra `277:5053` pela pessoa não está registrada em nenhum documento que consultei. A implementação depende desse registro em `docs/design/figma.md`.

**Substituição:** a ordem Início, Ordens, Clientes, Catálogo, Financeiro substitui a barra de 4 itens dos componentes da F34/F41 (`20:1102` e `20:1340`). Eles receberam o item Início em 2026-12-25, sem mudança de cor (ver `F47-paridade-tab-bar.md`).

## 1. O que li no arquivo

Frame `276:4987` "Início — Menu principal", 362 × 819, página `20:2132`, posição 9350 × 2700. Barra `277:5053` "Navegação inferior": x 1, y 756, 360 × 62, auto layout horizontal, gap 0, padding 0, preenchimento `#1E3A3F` (`color/cyan/18`). Cinco células de 72 × 62, auto layout vertical, gap 4, centralizadas.

| Ordem | Célula | Ícone (22 × 22, traço 1,833) | Rótulo (11 px) | Largura do rótulo |
|---|---|---|---|---|
| 1 | `277:5054` | casa com porta, `277:5056` | `277:5058` "Início", Inter Semi Bold, `#FFFFFF` | 29 |
| 2 | `277:5059` | documento, `277:5060` | `277:5063` "Ordens", Inter Medium, `#B7B2AC` | 39 |
| 3 | `277:5064` | duas pessoas, `277:5065` | `277:5070` "Clientes", idem | 43 |
| 4 | `277:5071` | cubo, `277:5072` | `277:5075` "Catálogo", idem | 48 |
| 5 | `277:5076` | cartão, `277:5077` | `277:5080` "Financeiro", idem | 55 |

Destaque do selecionado `277:5055`: 40 × 22, x 16 e y 11,5 na célula (atrás do ícone), raio 10, branco a 12% (`color/white/ 12%`).

O frame **não desenha**: item indisponível (Financeiro aparece com opacidade total), foco, pressionado, destaque em outra aba além de Início, largura diferente de 360 nem fonte ampliada.

## 2. Fluxo

1. Login ou sessão válida abre `/inicio`, com Início selecionado.
2. Toque em Início, Ordens, Clientes ou Catálogo leva a `/inicio`, `/ordens-servico`, `/clientes`, `/catalogo`. O histórico fica no máximo em Início e aba atual: `push` a partir do Início, `replace` entre as outras abas e `dismissTo` de volta ao Início.
3. Toque na aba atual não empilha tela.
4. Financeiro não navega e não muda a seleção.
5. A barra aparece só nessas quatro rotas. Formulários, detalhes e Perfil ficam sem barra.
6. Sem sessão, deep link vai para `/login`, sem barra nem conteúdo.

Hierarquia: cabeçalho, conteúdo da tela, barra ancorada na base. Na barra, o selecionado é o único item branco, em Semi Bold e com destaque.

## 3. Tokens

| Uso | Token no código | Valor |
|---|---|---|
| Fundo da barra | `color.surface.brand` | `#1E3A3F` |
| Ícone e rótulo selecionados | `color.text.onBrand` | `#FFFFFF` |
| Ícone e rótulo não selecionados | `color.text.onBrandMuted` | `#B7B2AC` |
| Fundo do destaque | `color.surface.onBrandControl` | branco a 12% |
| Raio do destaque | novo `radius.tabHighlight` | 10 |
| Tamanho do destaque | novo `size.tabHighlight` | 40 × 22 |
| Rótulo | `tabLabel` (500); selecionado 600 | Inter 11 |
| Ícone | `iconSize.tab` | 22 |
| Ícone ao rótulo | `spacing.xs` | 4 |
| Altura mínima da barra | `size.tabBar` | 62 |
| Indisponível | `opacity.unavailable` | 0,5 |

Os dois tokens novos existem porque nenhum atual descreve o destaque (`radius.tabFocus` tem o mesmo valor, mas é do foco). `MenuTabBar` e `TabBarItem` resolvem a barra; o único componente novo é o `TabIcon` (11.1).

Ícones: os vetores do frame, não o Ionicons (revisão humana de 25/12, ver 11.1).

## 4. Estados do item

| Estado | Visual | Comportamento | Leitor de tela |
|---|---|---|---|
| Padrão | tide, Medium | navega | nome, aba |
| Selecionado | branco, Semi Bold, destaque | não empilha | nome, aba, selecionada |
| Indisponível (Financeiro) | tide a 50%, sem destaque | desabilitado | "Financeiro, indisponível nesta versão", aba, desativada |
| Foco | anel branco de 2, raio 10 (referência T1 `84:786`) | teclado | sem mudança |

O destaque vale para a aba selecionada, qualquer que seja. O frame só mostra Início; estender às outras é decisão minha.

Indisponível: mantenho os 50% já aprovados em T2 (`83:844`), embora o frame desenhe o Financeiro cheio. A F46 pode redesenhar esse estado.

## 5. Rótulo e anúncio

| Chave | Texto |
|---|---|
| `menu.tabbar.inicio.rotulo` (nova) | Início |
| `menu.tabbar.inicio.acessivel` (nova) | Início |
| `menu.tabbar.ordens.acessivel` | Ordens |
| `menu.tabbar.clientes.acessivel` | Clientes |
| `menu.tabbar.catalogo.acessivel` | Catálogo |
| `menu.tabbar.financeiro.indisponivel` | Financeiro, indisponível nesta versão |

A barra é `tablist` e cada item é `tab`. O estado vem de `accessibilityState` (`selected`, `disabled`); não escrever "selecionada" no rótulo, para não repetir. Ícone e destaque são decorativos. A posição ("1 de 5") depende da plataforma e não é prometida.

Ordem de foco: depois do conteúdo, da esquerda para a direita; em duas linhas, linha a linha. Não verifiquei se o teclado pula o item desativado.

## 6. Contraste (calculado)

| Par | Razão | Mínimo |
|---|---|---|
| Branco sobre `#1E3A3F` | 12,12 | 4,5 |
| `#B7B2AC` sobre `#1E3A3F` | 5,76 | 4,5 |
| Branco sobre o destaque (`#395256`) | 8,35 | 3 (ícone) |
| Destaque sobre `#1E3A3F` | 1,45 | não sustenta a seleção sozinho |
| Branco contra tide | 2,10 | não sustenta a seleção sozinho |
| Tide a 50% sobre `#1E3A3F` | 2,58 | isento (controle inativo) |

A seleção não depende só de cor (WCAG 1.4.1): há o destaque em forma, o peso 600 e o estado anunciado.

## 7. Responsivo

- 360: cinco células de 72, como o frame.
- 768 e 1280: barra centralizada com no máximo 480 (`layout.tabBarMaxWidth`), fundo petróleo na largura toda.
- 320: célula de 64. Os recuos atuais (2 da célula, 2 da borda e 2 do padding do anel, por lado) deixam 52, menos que os 55 de "Financeiro". Reduzir para só a borda de 2 por lado, o que deixa 60. Esta conta vem do código e do Figma, não de um aparelho.
- Fonte 200%: os rótulos somam cerca de 428 (estimativa: larguras do Figma em dobro) e não cabem em 320. Regra, com `useWindowDimensions`:
  - `fontScale × 55 + 4 <= min(largura, 480) / 5`: uma linha, células iguais.
  - senão: quebra (`flexWrap: 'wrap'`, `flexGrow: 1`, `flexBasis: 'auto'`, `minWidth: 64`). Em 320 a 200%, a expectativa é Início, Ordens e Clientes na primeira linha, Catálogo e Financeiro na segunda.
- `height: 62` passa a `minHeight: 62`. O `Pressable` passa de `flex: 1` para `flexGrow: 1`. Há um comentário em `menu-tab-bar.styles.ts` sobre o Yoga cortar a barra sem altura explícita: conferir no aparelho.
- Sem `maxFontSizeMultiplier` e sem reticências em nenhum rótulo.
- Alvo de toque: 64 × 62 em 320, acima de 44 × 44.

## 8. Carregando, vazio, erro e sucesso

A barra é estática e não tem esses estados próprios.

| Situação | Barra | Conteúdo |
|---|---|---|
| Carregando a sessão | não aparece | `MenuLayout` não renderiza |
| Carregando a lista | visível e usável | `StateView` loading, anunciado |
| Vazio | visível | Ordens e Catálogo: vazios atuais. Início: "Em breve" (`89:971`) até F53/F54 |
| Erro de API | visível e usável | `StateView` error com "Tentar novamente", `alert` e anúncio (Ordens e Catálogo, conferido no código) |
| Sucesso | visível | lista ou aviso atual |

## 9. Orientação para ORLA

Já pronto no código: Ordens e Catálogo navegam, e `mostrarTabBar` já inclui as quatro rotas. A frase do briefing "só Clientes navega" está desatualizada.

| Arquivo (`apps/mobile/src`) | Mudança |
|---|---|
| `navigation/menu-tab-key.ts` | incluir `inicio` |
| `hooks/use-menu-tabs.ts` | `/inicio` em `tabDoCaminho` e `selectTab` |
| `components/menu/menu-tab-bar/` | item Início em primeiro; `minHeight` e quebra |
| `components/ui/tab-bar-item/` | destaque, branco no selecionado, recuos, comentários ("sem pílula", rótulo com estado) |
| `theme/tokens.ts` | dois tokens novos; remover `color.text.tabSelected` se ficar sem uso |
| `i18n/strings.ts` | chaves `menu.tabbar.inicio.*` |

Testes que fixam 4 itens ou o coral: `menu-shell.test.tsx`, `menu-tab-bar.test.tsx` (contagem, rótulos, altura), `menu-routing.test.tsx`, `menu-layout.test.tsx`, `tab-bar-item.test.tsx`, `tokens.test.ts`, `use-menu-tabs.test.ts`.

## 10. Divergências e pendências

1. **Cor do selecionado:** o frame usa branco; a D-17 da F41 aprovou coral `#EE8279` (4,68). Sigo o frame. A pessoa confirma junto com a aprovação da barra.
2. **Financeiro:** cheio no frame, 50% nesta especificação.
3. **Retenção (dúvida 1):** `docs/security/lgpd-registro-dados-pessoais.md` registra proposta, não aprovada (P1, D2): cliente e veículo por 5 anos após o último evento, ou 12 meses sem OS; OS e valores por 5 anos. Base proposta: art. 7º, V (mais II no fiscal). A F47 não coleta nem grava dado.
4. **Aparelho:** larguras de texto, quebra, foco e leitor de tela não foram testados.
5. **Skills do Figma:** não há `get_figma_skill` nesta sessão; li o arquivo sem carregá-las.

## 11. Retorno da revisão humana (25/12, 17:20)

Esta seção prevalece sobre as anteriores. Releitura do Figma só leitura, sessão `15eb53bc-c5eb-4181-8370-1bf83c9fdaae`: `276:4987`, `277:5053`, `373:9124`, `373:9207`, `376:10993`. Os comentários do arquivo não foram lidos (permissão negada).

**Achado:** o nome de `276:4987` hoje é "Início — Menu principal (origem; para o app use F46-A1)". Em F46-A1 (`373:9124`, seção "aguardando aprovação"), a barra `373:9207` usa o componente `376:10993` e o selecionado é **branco cheio com ícone escuro**. Em `277:5053`, é branco a 12% com ícone branco. Mantenho os 12% (frame do gate) até a pessoa decidir. Captura: `F47-capturas/paridade/figma-frame-f46-a1-373-9124.png`.

### 11.1 Ícones

Vetores exportados de `277:5053` em `F47-capturas/vetores/` (`inicio`, `ordens`, `clientes`, `catalogo`, `financeiro`): 22 × 22, sem preenchimento, traço 1,83333, ponta e junção redondas.

- Cor do traço vem do token do estado; a cor fixa do arquivo exportado não vai para o código. Descartar também `preserveAspectRatio`, `overflow` e `style`.
- Instalar com `npx expo install react-native-svg` (deixa o SDK 54 escolher a versão; não conferi qual).
- Componente novo `TabIcon` (`tab`, `color`, `size`), em `components/ui/tab-icon/`. Justificativa: nenhum componente existente desenha esses vetores. A alternativa sem dependência (PNG em 1x, 2x e 3x com `tintColor`) cria 15 binários; recomendo o SVG.
- `TabBarItem.icon` deixa de ser nome do Ionicons e passa a ser a chave da aba.
- Ícone decorativo, fora da árvore de acessibilidade. Indisponível segue a 50%.
- Testes: cada aba desenha o seu vetor; cor por estado.

### 11.2 Token recusado na retomada (critério 5)

Hoje `inicializar` (`hooks/use-auth.tsx`) só confere o vencimento local; um token recusado abre o Início.

1. Com sessão não vencida, manter `carregando` e chamar `GET /api/v1/servicos?size=1` (não traz dado pessoal).
2. 401: apagar a sessão e ir a `naoAutenticado` com `sessaoExpirada`. Login, sem Início nem barra.
3. Sem rede, tempo esgotado ou 5xx: manter a sessão; a tela mostra o erro.
4. Tempo limite na chamada (sugestão: 5 s), para a abertura não travar.

Testes: 401 por deep link em `/inicio`, `/ordens-servico`, `/clientes` e `/catalogo`; falha de rede e 500 mantêm a sessão. Não há rota de conferência de sessão na API; criar uma seria escopo do backend.

### 11.3 Toque duplo

`selectTab` compara com o `pathname`, que ainda é o antigo no segundo toque. Proposta: marca síncrona (`useRef`) de navegação em andamento, que ignora **qualquer** toque de aba até o `pathname` mudar (dois toques em abas diferentes também empilhariam duas telas).

Testes: dois toques na mesma `act`, na mesma aba e em abas diferentes, deixam uma tela só e o voltar leva ao Início; depois de voltar, a aba responde de novo.

### 11.4 Destaque no topo em duas linhas (critério 7)

`paddingVertical: spacing.xs` só em `cellWrapped`, para o destaque ficar a pelo menos 4 do topo. Teste de estilo.

Largura real de 320 (sugestão não testada): emulador Android com `adb shell wm size 640x1280`, `adb shell wm density 320` e `adb shell settings put system font_scale 2.0`; desfazer com `wm size reset`, `wm density reset` e `font_scale 1.0`.

### 11.5 Anúncio de erro (critério 13)

Só aparelho comprova: roteiro em `F47-qa.md`. Se o anúncio for engolido na troca de tela no iOS, hipótese a testar: `AccessibilityInfo.announceForAccessibilityWithOptions` com `queue: true`.

### 11.6 Tarefas 5 e 7

Conferidas, concluídas no código. Tarefa 5: `mostrarTabBar` só nas quatro rotas, com teste das telas internas. Tarefa 7: a busca não achou teste que ainda fixe 4 itens, falta de navegação ou nada selecionado. Sobra o comentário "4 itens" em `screens/home/home-screen.tsx:12`, para o ORLA corrigir.

## 12. Retorno da revisão humana (25/12, 20:06)

### 12.1 Papel de aba no iOS (achado Q1, critério 6)

O React Native 0.81.5 (Fabric) descarta `tab` e `tablist` no iOS, mas converte `tabbar` em `UIAccessibilityTraitTabBar` (`accessibilityPropsConversions.h:99`, `RCTConversions.h:127`). O iOS não tem traço público de "aba": a marca vai no contêiner.

| Opção | Mudança | Prós | Contras |
|---|---|---|---|
| A (testar primeiro) | contêiner: `accessibilityRole={Platform.OS === 'ios' ? 'tabbar' : 'tablist'}` | nativo; o VoiceOver passa a dizer "aba" e a posição; uma linha | **hipótese não testada** |
| B (se A falhar) | só no iOS, rótulo "{nome}, aba" por chave i18n (`menu.tabbar.sufixoAba`) | previsível, sem dependência | o papel vira texto; sem posição |
| C (não recomendo) | barra nativa do sistema | traços completos | reescreve a navegação e perde a paridade visual |

Regras para a implementação:

- Android não muda: `tablist` no contêiner e `tab` no item.
- O contêiner não recebe `accessible`, para os itens seguirem focáveis um a um.
- Teste de componente: o papel do contêiner em cada plataforma. O Jest não prova o anúncio.
- Aceite só com VoiceOver em aparelho: nome, "aba", "selecionada" só na atual, Financeiro "indisponível nesta versão" e desativado, sem "aba" repetida.
- Se A passar no traço e falhar no anúncio, usar B e registrar em `F47-qa.md`. Nunca A e B juntas.

### 12.2 `react-native-svg` e Expo SDK 54

Compatível: `expo/bundledNativeModules.json` fixa `15.12.1`, a versão instalada.

### 12.3 Retenção

O prazo de cliente, veículo e OS segue como proposta não aprovada em `docs/security/lgpd-registro-dados-pessoais.md`. Nada foi registrado como aprovado.

### 12.4 Padrão de commit (tarefa 13)

Divergência registrada, sem reescrever o histórico: a branch tem commits em português sem prefixo Conventional Commits (por exemplo, `eea06ea`) e outros no padrão (`88dba57`, `56858b1`). Os commits novos seguem Conventional Commits, em inglês, sem trailer de coautor.
