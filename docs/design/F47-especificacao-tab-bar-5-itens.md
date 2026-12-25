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

Os dois tokens novos existem porque nenhum atual descreve o destaque (`radius.tabFocus` tem o mesmo valor, mas é do foco). Não há componente novo: `MenuTabBar` e `TabBarItem` resolvem.

Ícones (Ionicons, já usado): `home-outline` (novo), `document-text-outline`, `people-outline`, `cube-outline`, `card-outline`. O desenho do Ionicons não é idêntico ao vetor do Figma (pendência P-10 da F41).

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
