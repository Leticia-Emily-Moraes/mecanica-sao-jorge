# F27 · Mapeamento dos componentes do Figma para os componentes base da F40

- Autora: ORLA (etapa 3 de 4: BUSSOLA → ESQUADRO → ORLA → CRIVO)
- Primeira versão: 2026-11-24. **Refeita em 2026-12-23**, porque o código mudou desde então (F35, F41, ADR-015): `SearchField`, `ReadOnlyField`, `StatusBadge`, `ListRow`, `InlineNotice`, `helperText` e `multiline` do `TextField` e `icon` do `StateView` passaram a existir.
- Pedido do comandante: dizer, para cada componente do Figma, se ele mapeia para um componente base existente da F40 ou exige componente novo, e listar os novos para a F36. **Nada foi implementado.**
- Estado do protótipo: **sem versão nomeada nem aprovação registrada** (`figma.md`). Este documento não libera a F36 (ADR-056).

## 1. Como li e o que não li

- **Código lido** (`apps/mobile/src/components/ui/`): `button`, `text-field`, `search-field`, `read-only-field`, `status-badge`, `list-row`, `inline-alert`, `alert-icon`, `inline-notice`, `state-view`, `error-state`, `confirm-dialog`, `screen-header`, `header-icon-button`, `tab-bar-item`, mais `menu/menu-tab-bar`, `formatters/currency.ts` e `theme/tokens.ts` (só as linhas citadas). Li as props de todos os outros componentes de `ui/`.
- **Protótipo:** li a descrição em `F27-prototipo-catalogo-estoque.md` (seções 0A, 4, 5 e 6). **Não abri o Figma**: esta sessão não tem ferramenta de Figma. Nenhuma comparação abaixo foi feita contra o desenho; onde a decisão depende de como o frame foi desenhado, está marcado **a confirmar no frame**.
- **Instâncias contra aparência:** o pedido da revisão de 22/12 (critério 15) é conferir instâncias do mesmo componente no Figma, não só a aparência. Isso exige o arquivo aberto e **não foi feito aqui**. Os ids de componente citados vêm do documento do ESQUADRO.
- **Não rodei o app, nem simulador, nem aparelho.** Não rodei teste de componente: não mudei código.

## 2. Mapeamento: um a um

Legenda: **Existe** = serve como está. **Variante** = o componente existe e ganha prop. **Novo** = vai para a lista da F36.

### 2.1 Componentes reaproveitados no Figma (6)

| Figma | Componente de código | Veredito | O que muda |
|---|---|---|---|
| Botão `174:3037` | `ui/button` (`primary`, `secondary`, `outlineAccent`, `loading`, `loadingLabel`, `disabled`, `icon`, `triggerRef`) | **Existe** | "Salvando" e "registrando" (S9, P9, M6) são `loading` + `loadingLabel`. **A confirmar no frame:** os "botões compactos" de P10 e a ação "Movimentar estoque" do cartão. O `Button` tem altura fixa (`size.button` = 50); se o compacto for menor, vira `size: 'default' \| 'compact'`, mantendo o alvo de 44 por `hitSlop`. |
| Campo de texto `174:3063` | `ui/text-field` (`errorMessage`, `invalid`, `helperText`, `multiline`, `maxLength`, `keyboardType`, `editable`, `rightAccessory`) | **Variante** | (a) **Obrigatório com `*`:** não há prop; hoje o `*` iria dentro do `label` e o leitor leria "asterisco". Pede `required` (mostra `*` e expõe o estado). (b) **Ícone no erro:** o Figma usa ícone e texto (US-PROTO-CAT-09); o código mostra só texto e borda. (c) Texto de apoio (P10, M4): **já resolvido** por `helperText`. (d) `placeholderError` (`209:2039`) só importa se o fundo do campo em erro mudar; no código o placeholder é um só. **Não crio token sem a pessoa aprovar.** (e) Máscara de moeda e horas: não é do componente (seção 4). |
| Banner de erro `174:3064` | `ui/inline-alert` + `ui/alert-icon` | **Existe, com divergência de ícone** | O código desenha **círculo com "!"** (`alert-icon.tsx`); o banner da F27 e da F28 no Figma é **triângulo**, e F26 e F41 usam círculo. O código espelha F26 e F41. **A pessoa escolhe o ícone** (critério 15); o código muda junto com o Figma, em `AlertIcon`, num só lugar. |
| Banner de sucesso | `ui/inline-notice` (faixa verde 44, ícone, texto, fechar, anúncio ao leitor) | **Existe** | Cobre S13, S18, P19, P20, M7. **A confirmar no frame:** a cor. O código usa `color.feedback.success` (`moss`); o Figma usa a primitiva `spring green/34` sem token semântico (F27 §6). Se divergirem, o ajuste é de token, nos dois lados juntos. |
| Busca `20:1532` | `ui/search-field` (`value`, `onChangeText`, `onSubmit`, `onClear`, `placeholder`, `label`, `clearLabel`, `maxLength`) | **Existe** | Já tem lupa, limpar e nome acessível. A conferência de 24/11 dizia "novo"; estava errada para o código de hoje. Debounce e consulta ficam em hook. |
| Navegação inferior | `ui/tab-bar-item` + `menu/menu-tab-bar` | **Existe** (item), **ligação pendente** (barra) | Catálogo é o 3º item, como no Figma, mas hoje `available: false` com chave `menu.tabbar.catalogo.indisponivel`. A F36 liga o item, passa `selectedKey` e troca a chave por `.acessivel`. Não é componente novo. |
| Cabeçalhos `20:1592` e `20:1516` | `ui/screen-header` (`title`, `back`, `user`, `action`) + `ui/header-icon-button` | **Existe, com divergência a medir** | `title`, `back`, `user` e `action` cobrem lista e formulário. O botão de cabeçalho tem `size.iconButton = 36` no código; o Figma foi levado a 44 × 44 (`20:1516`, `20:1592`), **sem aprovação da pessoa**. Se a pessoa aprovar 44, muda o token e o `HeaderIconButton` junto. **Não medi o `hitSlop` de hoje.** |

### 2.2 Componentes que a F27 criou no Figma (7)

| Figma | Componente de código | Veredito | Proposta para a F36 |
|---|---|---|---|
| Badge de catálogo `191:4124` ("Estoque baixo", "Ativo", "Inativo", com ícone) | `ui/status-badge` (`label`, `tone: inProgress \| success \| neutral`; sem ícone; texto claro sobre fundo cheio) | **Variante** | **Estender o `StatusBadge`**, não criar `Badge`: `tone` ganha `lowStock`, `active`, `inactive`, e entra `icon?`. Os três novos são selos claros (texto e ícone primary ou petro sobre fundo claro), então pedem estilo próprio por tom. Ícone sempre junto do texto (US-PROTO-CAT-03 e 12). **Contraste do texto sobre o fundo de cada selo: medir ao implementar; não medi.** O ícone do Inativo (pausa) é sugestão do ESQUADRO e **a pessoa decide**. |
| Card de serviço `192:4154` | `ui/list-row` (avatar, 2 linhas, seta) | **Novo** | `catalogo/service-card`: nome, valor (`R$ 1.234,50`), tempo (`1,5 hora`), badge. O `ListRow` tem só título e subtítulo e nenhum espaço para badge. |
| Card de peça `192:4185` | `ui/list-row` | **Novo** | `catalogo/part-card`: código, saldo, mínimo, preço, badge de estoque baixo e a ação "Movimentar estoque". **Regra do handoff:** a ação é irmã do corpo pressionável, nunca botão dentro de botão: dois controles, dois pontos de foco. |
| Base dos dois cartões | `ui/list-row` (anel de foco + `Pressable`) | **Novo, pequeno** | `ui/list-card`: contêiner com slot (`children`), borda, sombra e anel de foco por `useFocusRing`. `ServiceCard` e `PartCard` compõem sobre ele. Não generalizar o `ListRow` agora: ele tem dois consumidores estáveis (cliente e veículo). |
| Seletor segmentado `193:4158` | nenhum | **Novo** | `ui/segmented-control`. Dois usos com papéis de acessibilidade diferentes: aba Serviços/Peças (`tab`, `selected`) e Tipo da movimentação (`radio`, `checked`). Uma peça visual, prop `kind`. Estado selecionado por peso e texto, além da cor. Alvo de 44 (o Figma ajustou o espaçamento). |
| Alternância Ativo-Inativo `198:4357` | nenhum (`Switch` do RN existe e não é usado no app) | **Novo** | `ui/toggle-row` sobre `Pressable` com `accessibilityRole="switch"` e `checked`, texto "Ativo/Inativo" visível. O toque **não muda o valor**: abre o diálogo (S12) e o valor muda depois de confirmar. **Decisão da pessoa:** `Switch` nativo ou próprio. Recomendo o próprio, porque o `Switch` renderiza diferente em iOS e Android e a regra de paridade pede idêntico. Só serviço usa (S10, S11); **peça não tem interruptor** (o PUT ignora `ativo`). |
| Diálogo de confirmação `198:4358` | `ui/confirm-dialog` (`title`, `message`, `cancelLabel`, `confirmLabel`, `closeLabel`, `stacked`) | **Existe** | "Inativar" e "Voltar" cabem nas props de hoje. No Figma, o `198:4358` deve ser instância do mesmo componente que o diálogo da F26; **conferir no arquivo**. |
| Linha de movimentação `202:5048` | `ui/info-card` (rótulo e valor) | **Novo** | `catalogo/movement-row`: tipo, quantidade com sinal, motivo, data; um item só para o leitor ("Entrada, mais 10 unidades, motivo, data"). O sinal `+` ou `−` vai no texto. Dentro de `FlatList` (já usada em `clientes/client-list`). |

### 2.3 Estados e itens de tela

| Item | Código hoje | Veredito | Observação |
|---|---|---|---|
| Vazio (S2, P2, P13) e busca sem resultado (S5, P5) | `ui/state-view` `state="empty"` com `icon`, `title`, `message` e ação; `ui/empty-card` | **Existe** | O ícone por prop já existe. Busca sem resultado é o mesmo componente com outro texto e a ação "limpar busca". |
| Carregando (S3, P3, P14, S14, P16) | `state-view` `state="loading"` (spinner, anuncia ao leitor) | **Existe, a confirmar no frame** | Se os frames mostram esqueleto de lista em vez de spinner, não há `ListSkeleton`: seria novo. Não vi o desenho. |
| Erro de carregamento (S4, P4, P15) | `ui/error-state` (`retryLabel`, `secondaryLabel`) | **Existe** | "Tentar novamente / Voltar" casa com `retryLabel` e `secondaryLabel`. |
| Erro no topo do formulário (400, 409, conexão) | `ui/inline-alert` | **Existe** | Só `message`. O banner não apaga o que a pessoa digitou: regra do hook, não do componente. |
| "Estoque atual" em P10 | `ui/read-only-field` (`label`, `value`) | **Existe** | A conferência anterior dizia que não existia. **A confirmar no frame** se o desenho é campo desabilitado ou par rótulo-valor. |
| Contêiner, rodapé e ações de formulário | `ui/screen-container`, `ui/screen-footer`, `ui/form-actions`, `ui/detail-scroll`, `ui/section-title` | **Existe** | Sem mudança. |

## 3. Resumo

| Veredito | Itens |
|---|---|
| **Existe, sem mudança** | `Button`, `SearchField`, `InlineAlert`, `InlineNotice`, `ConfirmDialog`, `ScreenHeader`, `ErrorState`, `StateView` (vazio e carregando), `ReadOnlyField`, `ScreenContainer`, `TabBarItem` |
| **Variante (4)** | `TextField` (`required`, ícone no erro), `StatusBadge` (tons `lowStock`, `active`, `inactive` e `icon`), `Button` (`size: compact`, só se o frame confirmar), `HeaderIconButton` e token `iconButton` (só se a pessoa aprovar 44) |
| **Componente novo, lista da F36 (6)** | `ui/list-card`, `catalogo/service-card`, `catalogo/part-card`, `ui/segmented-control`, `ui/toggle-row`, `catalogo/movement-row`; `ListSkeleton` só se o frame for esqueleto |
| **Não é componente** | Ligar o Catálogo no `MenuTabBar`; formatadores e chaves de texto (seção 4) |

Cada componente novo ou alterado sai com teste de componente, como pede o briefing.

## 4. O que não é componente, mas a F36 precisa

- **pt-BR:** `formatters/currency.ts` já formata moeda com `Intl.NumberFormat('pt-BR')`. **Não existe formatador de horas** (`1,5 hora`) nem leitura do que a pessoa digita (`1.234,50` e `1,5` para número). **Não verifiquei** se o Hermes traz `pt-BR` completo em iOS e Android; confirmar em simulador e aparelho antes de depender dele. Sem isso, não afirmo nada sobre o Hermes.
- **Chaves de texto:** `i18n/strings.ts` só tem `menu.tabbar.*` para catálogo. As `catalogo.<componente>.<texto>` do ESQUADRO (seção 0A do doc do protótipo) não existem; a ORLA segue os nomes do código da F16 onde o ADR-055 diverge.
- **Camada de serviço e hooks** de serviços, peças e movimentação: nada existe além de `http-client` e `auth-service`. Gravar local primeiro e fila idempotente para movimentação de estoque são decisão de arquitetura fora desta conferência.
- **Contrato da F16** (vale para os erros dos formulários): motivo obrigatório; ajuste por contagem final; 400 `ESTOQUE_INSUFICIENTE` no campo `quantidade`; 409 `GRAVACAO_SIMULTANEA` só para lock; PUT de peça ignora `ativo`. Li em documento, **não testei contra a API**.

## 5. Pendências que bloqueiam a decisão final

1. **Abrir o Figma** (ESQUADRO ou a pessoa): confirmar botão compacto, spinner ou esqueleto, "Estoque atual" (campo ou linha), ícone no erro do campo, e que os 7 componentes estão como **instâncias** nas telas.
2. A pessoa decide: ícone do banner de erro (triângulo ou círculo), ícone do selo Inativo, `placeholderError` (`209:2039`), botão 44 × 44, `Switch` ou `ToggleRow`.
3. A F36 só começa com a versão nomeada e o registro de aprovação (ADR-056); este mapeamento não os substitui.
