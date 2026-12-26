# F23 · Detalhe do lançamento: conferência F29 × card × app

Autoria: ESQUADRO, 2026-12-24.

## Limites desta conferência

- **Não há captura do app.** A tela da F23 não foi implementada (ORLA bloqueada). Nada aqui é comparação visual app × Figma; ela continua pendente.
- **O F29 não está aprovado** (`origin/main:docs/design/F29-prototipo-financeiro.md`: "AGUARDANDO APROVAÇÃO").
- A comparação é: frames do F29 × card F23 × contrato do ESPRESSO × componentes e tokens de `origin/main`.
- O Figma não foi alterado: as mudanças dependem das decisões D1 a D5 abaixo.
- Não usei `get_design_context` (a skill exigida não estava acessível). Li com `get_metadata`, `get_screenshot` e `get_variable_defs`. Tipografia e espaçamento internos do cartão são deduzidos das medidas.

## Frames lidos (arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132`)

| Frame | Nó | Estado |
|---|---|---|
| FD1 | `358:9758` | preenchido, automático |
| FD2 | `358:9825` | preenchido, manual |
| FD3 | `358:9881` | carregando |
| FD4 | `358:9926` | erro |
| FD5 | `358:9984` | não encontrado (vazio desta tela) |
| Anotação | `358:10200` | acessibilidade e textos |

Medidas (360 de largura): cabeçalho 56 (`358:9764`); margem 16; cartão 328 × 65 (`358:9799`), respiro 12 + borda 1, rótulo em y 13 (altura 16), valor em y 35 (altura 17); 8 entre cartões; botão 328 × 50 (`358:9823`); indicador 40 × 40, 12 acima do texto.

## Divergências

| # | Tipo | F29 | Card, contrato ou app | Proposta |
|---|---|---|---|---|
| 1 | Dado | Cartões "Pagamento" e "Parcela" (`358:9814`, `358:9817`) | A API só traz `pagamentoId` e `ordemServicoId` | Retirar os dois cartões (D1) |
| 2 | Estrutura | FD2 mostra "Origem: Manual" (`358:9878`) | Critério 2: manual não mostra bloco de origem | Retirar o cartão no manual |
| 3 | Texto | Descrição "Pagamento da parcela 1 de 3 da OS #0212" | Lançamento automático vem com `descricao` nula | "Sem descrição", em cinza (D2) |
| 4 | Texto | "Abrir OS #0212" | Critério 3: nome "Abrir ordem de serviço 12"; texto visível tem de estar no nome (WCAG 2.5.3) | Mesmo texto nos dois: "Abrir ordem de serviço 12" |
| 5 | Ordem | Tipo, Valor, Data, Descrição | Critério 9: valor, descrição, data, link | Tipo, Valor, Descrição, Data |
| 6 | Estado | FD5 tem "Tentar novamente" e "Voltar para a lista" | Critério 5: "Voltar"; `NotFoundState` tem uma ação só. A revisão da F29 pediu "Tentar novamente" | Uma ação, "Voltar" (D3) |
| 7 | Texto | FD5: título "Lançamento não encontrado", mensagem "Não encontramos este lançamento. Volte para a lista e escolha outro." | Critério 5 pede "Lançamento não encontrado" | Manter título e mensagem |
| 8 | Texto | "Tentar novamente" | Critério 8: "Tentar de novo"; o app usa "Tentar novamente" | Manter o padrão do app (D4) |
| 9 | Ícone | FD4: Wi-Fi cortado | `ErrorState` usa `cloud-offline-outline` (nuvem cortada) | Usar o do componente e ajustar o frame |
| 10 | Layout | FD4: ação principal no meio (288), secundária na base (328) | `ErrorState` ancora as duas na base | Usar o componente e ajustar o frame |
| 11 | Ícone | FD5: documento | Padrão do `NotFoundState` é a lupa | Passar `icon="document-text-outline"` |
| 12 | Medida | Voltar visível 44 × 44 | `HeaderIconButton` 36 visível, toque 48 | Manter o componente |
| 13 | Componente | Tipo em texto, "Entrada (+)", sem selo | Tarefa 10 pede `EntryTypeBadge` com texto e ícone | Não criar: o texto já não depende de cor (D5) |
| 14 | Componente | Cartão com rótulo acima do valor | `InfoCard` é lado a lado; `ReadOnlyField` não tem cartão | Variante `layout="stacked"` no `InfoCard`, sem componente novo |
| 15 | Chaves | `financeiro.detalhe.*` | Critério 10: `finance.detail.*` | Seguir o critério; diverge do padrão em português do repositório |
| 16 | Foco | Falha e não encontrado: foco vai para a mensagem | `ErrorState` só anuncia; `NotFoundState` não anuncia nem move foco | Implementar na tela ou nos componentes, com teste |
| 17 | Estado | Link desabilitado não desenhado | Tarefa 12 | Desenhar ou dispensar: com a rota da F55 na branch, o link fica ativo |

Coincidem: título "Lançamento", rótulos "Tipo", "Valor", "Data", "Descrição" e "Ordem de serviço", `chevron-back`, "Carregando lançamento…" (o critério 8 é atendido com as reticências), tela sem barra de abas (`mostrarTabBar`) e nenhum botão de editar ou excluir.

## Tokens

Os valores lidos existem em `theme/tokens.ts`; nenhum token novo.

| Uso | Figma | Token |
|---|---|---|
| Cabeçalho, textos | `#1E3A3F` | `color.surface.brand`, `color.text.primary` |
| Fundo | `#F7F5F2` | `color.surface.background` |
| Cartão | branco, borda `#E2DEDA`, raio 8 | `color.surface.default`, `color.border.divider`, `radius.sm` |
| Rótulo | Inter 400 13, `#6E6A66` | `typography.subtitle`, `color.text.secondary` |
| Valor | Inter 500 14 | `typography.rowValue` |
| Botão | `#B5453D`, altura 50 | `color.action.primaryBackground`, `size.button` |
| Círculo de estado | `#EDE9E4` e `#33575D`, 72 | `color.surface.neutral`, `color.icon.state`, `size.stateIcon` |
| Espaços | 16, 12, 8, 6 | `spacing.md`, `s12`, `sm`, `s6` |

Contraste calculado: rótulo 5,36; valor 12,12; texto sobre o fundo 4,93; botão 5,41; ícone 6,53. A borda do cartão (1,23) é decorativa.

## Especificação proposta (vale se D1 a D5 forem aceitas)

**Fluxo:** lançamentos → detalhe → "Abrir ordem de serviço 12" → detalhe da OS → voltar → detalhe. A lista é da F31; até existir, a tela só é alcançada pela rota.

**Hierarquia:** cabeçalho; Tipo; Valor; Descrição; Data; só no automático: Origem ("Pagamento da OS"), Ordem de serviço ("OS #0012", por `formatOrderNumber`) e o botão.

**Estados:**

| Estado | Componente | Comportamento |
|---|---|---|
| Carregando | `StateView state="loading"` | anúncio educado "Carregando lançamento…" |
| Sucesso | `InfoCard` + `Button` | manual sem bloco de origem |
| Vazio (404, ou id inválido/400) | `NotFoundState` | "Voltar" |
| Erro (rede, 5xx) | `ErrorState` | "Tentar novamente" refaz a busca; "Voltar" |
| 401 | fluxo de sessão existente | vai para o login, sem mostrar dado |

**Responsivo:** 360 como base; em 768 e 1280, coluna central de `layout.contentMaxWidth` (560). Conteúdo rola e os cartões crescem com fonte ampliada. O F29 só desenha 360.

**Acessibilidade:**
- Foco por teclado: Voltar → botão da OS. Textos estáticos não recebem Tab; o leitor de tela os percorre na ordem visual.
- Cada cartão é lido como um par: "Tipo: Entrada"; "Valor: mais R$ 1.500,50"; "Data: 05/11/2026"; "Descrição: Sem descrição".
- O sinal visível é "+" ou "−"; no rótulo acessível vai por extenso, "mais" ou "menos".
- Toque de 48 no mínimo. Sem imagem informativa; ícones de estado ficam ocultos ao leitor.

**Textos (`finance.detail.*`):** `title` Lançamento · `type` Tipo · `type.in` Entrada · `type.out` Saída · `value` Valor · `description` Descrição · `description.empty` Sem descrição · `date` Data · `origin` Origem · `origin.payment` Pagamento da OS · `order` Ordem de serviço · `order.number` OS #{numero} · `openOrder` Abrir ordem de serviço {id} · `loading` Carregando lançamento… · `error.title` Não foi possível carregar · `error.message` Verifique a internet da oficina e tente de novo. · `error.retry` Tentar novamente · `notFound.title` Lançamento não encontrado · `notFound.message` Não encontramos este lançamento. Volte para a lista e escolha outro. · `back` Voltar

Valor e data por `Intl`; a data sem hora não pode mudar de dia por fuso.

## Decisões pendentes (pessoa)

| # | Pergunta | Recomendação |
|---|---|---|
| D1 | Tirar pagamento e parcela, ou ampliar o contrato? | Tirar |
| D2 | O que mostrar com descrição nula? | "Sem descrição" |
| D3 | Não encontrado com "Tentar novamente"? Contraria a revisão da F29 se sair | Só "Voltar": repetir um 404 não resolve |
| D4 | "Tentar de novo" ou "Tentar novamente"? | "Tentar novamente", ajustando o critério 8 |
| D5 | Dispensar o `EntryTypeBadge` da tarefa 10? | Dispensar |

Depois das decisões e da aprovação do F29: ajustar FD1, FD2, FD4 e FD5 no Figma (registrando o motivo), implementar, e comparar capturas do app com os frames.
