# F45 rodada 7 — Lista de divergências para a ORLA (frame, tela, token esperado)

- Autor: ESQUADRO (etapa 5 de 7). Data: 2026-11-26.
- Arquivo Figma lido (somente leitura): `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção F26 `106:2097`. Sessão `fbf9dc0f-6a5c-4616-9287-55de82e03977`. **Nenhum nó foi criado, movido ou alterado.**
- Base: `F45-paridade-tabela-tela-estado-rodada-6.md` (tabela tela × estado, 13 pares) e `F45-conferencia-paridade-wcag-sprint-02.md` (N-01 a N-09). Esta rodada **não repete** a comparação visual: ela relê o Figma ao vivo, confere o que mudou no código e converte cada divergência em instrução que a ORLA aplica sem adivinhar.
- Regra do comandante mantida: diferença só de plataforma (barra de status, ilha dinâmica, spinner nativo do iOS, fonte do sistema, margem de 24 pt da exportação) não conta.

## 1. O que verifiquei nesta rodada, e o que não

**Verificado:**

| Item | Como | Resultado |
|---|---|---|
| Figma ainda é o da rodada 6 no L5 | `get_metadata` de `109:2453` | Mesma estrutura: ícone `109:2459` (32 × 32, dentro de 72 × 72 `109:2458`), título `109:2462`, mensagem `109:2464`, "Tentar novamente" `109:2466` (288 × 50, y 433 no frame), "Voltar" `117:2670` (288 × 50, y 493), tab bar `109:2468` (y 679). Os botões terminam em y 543, a 136 pt da tab bar: **ficam colados ao texto, não no rodapé** (confirma DIV-3) |
| Variáveis do C1 | `get_variable_defs` de `106:2277` | Asterisco e botão: `color/red/47` = `#B5453D` (Crail). Rótulo e placeholder: `color/grey/42` / `color/text/placeholder` = `#6E6A66` (Flint). Borda de campo: `color/border/default` = `#8C8780`. Espaço rótulo → campo: `item spacing/6`. Caixa de endereço: `height/76`. Corpo `#F7F5F2` (Pampas) |
| Rótulo obrigatório ainda é texto único com "*" | Busca em `apps/mobile/src` | `client-form-fields.test.tsx:32` e `vehicle-form-fields.test.tsx:37-38` ainda procuram "Nome completo *", "Placa *", "Marca *": N-03 e N-04 **não foram corrigidos** (esperado: o limite de 5 correções pequenas foi usado e o destino é o F-APP-1) |
| `TextField` | Leitura de `text-field.tsx` e `text-field.styles.ts` | Erro de campo já tem `accessibilityRole="alert"` e região viva `polite`; o nome acessível é `"{rótulo}, {detalhe}"` (sem "obrigatório" nem "erro:"). `container.marginBottom = spacing.md` (16) |
| `ErrorState` | Leitura de `error-state.tsx` | `accessibilityRole="alert"` + `liveRegion="assertive"`; ícone `cloud-offline-outline` (DIV-2); ações ancoradas num bloco próprio (`styles.actions`), longe do texto (DIV-3) |
| Rota de captura temporária | `ls apps/mobile/app` | Só `_layout.tsx`, `(menu)`, `index.tsx`, `login.tsx`, `perfil.tsx`; `zz-capture-login.tsx` não existe. `git status --short apps` vazio |
| Contraste de itens não textuais | Cálculo WCAG sobre os valores de `tokens.ts` (script fora do repositório, `python3 -I`) | Tabela 2. **É cálculo sobre token, não medição no app renderizado** |

**Não verificado (e por quê):**

- **Aprovação da F26 no Figma.** `get_comments` pediu permissão que esta sessão não tem; a chamada não rodou. A F26 segue **"aguardando aprovação"** e **Não verificada**. Não li nenhum registro de aprovação.
- **Leitor de tela (VoiceOver/TalkBack), teclado externo, fonte ampliada e capturas 360 × 740.** Sem aparelho, `adb`, `idb` ou AVD. A tarefa 7 continua aberta (F-APP-4, 2026-12-09). Nenhum anúncio de leitor de tela foi ouvido por mim; o que a seção 4 diz sobre "o que deve ser anunciado" é **especificação**, não observação.
- **Capturas novas do app.** Nenhuma nesta rodada; valem as 22 de `docs/design/f45-capturas/` (iOS 402 × 874).

## 2. Contraste dos itens não textuais (WCAG 1.4.11, mínimo 3:1; texto 1.4.3, 4,5:1)

Cálculo sobre os tokens que o código usa. Fecha a dúvida de "ícone, spinner, borda e foco" **no nível do token**; a medição no renderizado continua pendente no roteiro do aparelho.

| Elemento | Primeiro plano / fundo (token) | Razão | Mínimo | Resultado |
|---|---|---|---|---|
| Ícone de estado (erro, vazio) | `color.icon.state` `#33575D` / `color.surface.neutral` `#EDE9E4` | 6,53:1 | 3 | passa |
| Spinner de carregando | `color.text.primary` `#1E3A3F` / `color.surface.background` `#F7F5F2` | 11,14:1 | 3 | passa |
| Borda de campo em repouso | `color.border.default` `#8C8780` / branco | 3,56:1 | 3 | passa |
| Borda de campo em repouso | idem / Pampas | 3,28:1 | 3 | passa (folga de 0,28) |
| Borda de foco e de erro do campo | `color.border.focusField` `#B5453D` / branco | 5,41:1 | 3 | passa |
| Anel de foco (controles fora da barra) | `color.focus.ring` `#1E3A3F` / branco e Pampas | 12,12:1 e 11,14:1 | 3 | passa |
| Anel de foco na tab bar | `color.focus.ringOnBrand` branco / petro | 12,12:1 | 3 | passa |
| Texto de erro de campo | `color.text.error` `#B5453D` / Pampas | 4,97:1 | 4,5 | passa (folga pequena) |
| Asterisco vermelho do Figma | `#B5453D` / Pampas | 4,97:1 | 4,5 | passa, mas veja N-04 |

Observação sobre o erro de campo: a razão do texto sobre Pampas é 4,97:1. Qualquer tom mais claro de primary derruba abaixo de 4,5. Não troque a cor do token sem recalcular.

## 3. Lista para a ORLA

Cada linha diz **onde está no Figma**, **o que o código faz hoje** e **o que fazer, com o token**. Severidade e tamanho seguem a definição de achado pequeno. Todas as linhas "pequeno" já têm destino em card, porque o limite de 5 correções desta feature foi usado: **a ORLA corrige no card, não nesta branch**.

### 3.1 Pode implementar já (sem decisão pendente)

| Id | Tela e estado | Frame F26 (nó) | Elemento | Esperado (token) | Hoje no app | Sev. | Tamanho | Card |
|---|---|---|---|---|---|---|---|---|
| N-04 / DIV-7 | Criar cliente, editar cliente, criar veículo, editar veículo (C1, E1, N1, M1) | C1 `106:2277`; E1 `106:2300` (asterisco `106:2309`); N1 `106:2334`; M1 `106:2368` | Asterisco do rótulo obrigatório | Asterisco em `color.text.error` (`#B5453D`, `color/red/47`); resto do rótulo em `color.text.secondary` (`#6E6A66`); desenhado à parte e **escondido do leitor** (`accessibilityElementsHidden` / `importantForAccessibility="no"`) | "Nome completo *" numa string só, tudo cinza (chaves de rótulo em `strings.ts`) | Baixa | pequeno | F-APP-1 |
| N-03 | Os mesmos 4 formulários | Anotação C3 `112:2638` | Nome acessível do campo obrigatório | Sem erro: "{rótulo}, obrigatório". Com erro: "{rótulo}, obrigatório, erro: {mensagem}". Chaves novas `comum.campo.obrigatorio` e `comum.campo.erro`; prop `required` no `TextField` | `"{rótulo}, {detalhe}"`: lê "Nome completo *, Informe o nome do cliente." O que o leitor faz com o "*" **não foi testado** | Média | pequeno | F-APP-1 |
| N-01 | Formulários com erro de campo | C3 a C6, N3 a N5 | Ícone antes da mensagem de erro | Ícone de alerta de 14 pt antes do texto, `color.text.error`; texto a 13 pt (`typography.caption` ou token novo `fieldError`) | Só texto e borda de 2 pt | Média | pequeno | F-APP-1 |
| DIV-6 / PA-03 | Detalhe do veículo, histórico vazio (V2) | V2 `109:3030`; cartão vazio `109:3100` | Alinhamento do título e da mensagem do cartão | Título e mensagem **centralizados** (`textAlign: 'center'`), mensagem em `color.text.secondary` | Alinhados à esquerda | Baixa | pequeno | F-APP-3 ou F-APP-15 (a ORLA decide qual; não duplicar) |
| DIV-8 | Os 4 formulários | C1 `106:2277` | Passo entre campos | **80 pt** (rótulo + `item spacing/6` + campo de 46 + espaço inferior) | **84 pt** medidos (container `marginBottom: spacing.md` = 16). **Hipótese, não medida no código:** `spacing.s12` (12) no `container` dá 80. Antes de trocar, conferir `form-actions.tsx`, cujo comentário assume 6 pt de espaço inferior por campo | Baixa | pequeno | F-APP-15. Só vale se o PO quiser pixel a pixel |
| DIV-1 | Toda tela com tab bar | T2 `83:844` (F41); L1 `106:2098` | Abas indisponíveis | Opacidade 0,5 (`opacity.unavailable`), rótulo acessível "indisponível" | Igual ao T2 (já correto) | Baixa | — | Nenhuma correção de código. O F40 já diz 0,5 (commit `ebfa1df`). Falta o PO anotar no F26 |

### 3.2 Aguarda decisão do PO (não implementar antes)

| Id | Tela e estado | Frame F26 (nó) | Elemento | Figma | App | Sev. | Decisão pedida |
|---|---|---|---|---|---|---|---|
| DIV-3 / PA-05 | Lista (L5), detalhe cliente (D3), detalhe veículo (V4): erro | L5 `109:2453`; botões `109:2466` e `117:2670`; D3 `109:2574`; V4 `109:2723` | Posição de "Tentar novamente" e "Voltar" | Colados ao texto: retry y 433 e Voltar y 493 no frame, 10 pt de intervalo | Ancorados na base do corpo (`ErrorState`, `styles.actions`) | Média | Rodapé (como o app, polegar alcança) ou junto do texto (como o F26)? Recomendo **rodapé** em tela alta e atualizar o F26: o botão perto do polegar vale mais que a proximidade do texto, e o texto já é anunciado como alerta. É recomendação de design, não fato |
| DIV-2 / PA-07 | L5, D3, V4 | `109:2459` (ícone, 32 × 32) | Ícone do erro | `wifi-off` | `cloud-offline-outline` (`error-state.tsx:41`) | Baixa | Qual dos dois vira o oficial. Qualquer um passa em contraste (tabela 2); o texto do estado já explica |
| DIV-5 / PA-08 | D1, V2 | D1 `106:2159`; V2 `109:3030` | Ícone de editar no cabeçalho | Lápis | `create-outline` (quadrado com lápis) | Baixa | Idem: o F26 adota o do app ou o app adota o do F26 |
| DIV-4 | D1, lista de veículos do cliente | D1 `106:2159` | Título e subtítulo do card de veículo | "RTK4M81 · Honda Civic" / "2018 · Preto" | Só a placa / "Fiat Uno" (marca e modelo) | Média, de conteúdo | `VeiculoResumo` não traz ano e cor. PO e ESPRESSO decidem: API passa a trazer ano e cor (muda contrato, vira feature) ou o F26 passa a placa + marca/modelo. Sem decisão, o app fica como está |
| DIV-9 | Criar veículo (N1) e editar veículo (M1) | N1 `106:2334`; M1 `106:2368`; espaçador `106:2329` | Posição do botão principal | Ancorado no pé do corpo, com 16 pt (`spacing.md`) até o fim | Logo abaixo do último campo | Média | Mesma lógica de DIV-3: decidir um padrão de ações para formulário e erro |
| N-02, N-07, PA-04, PA-06 | Faixa de erro de formulário; frames propostos; rodapé; X do diálogo | `135:*` (página `20:2131`), X2 `119:976` | Decisões de design já listadas | — | — | — | Já com a pessoa até 2026-11-28 (H-3). Sem mudança nesta rodada |

## 4. Auditoria WCAG 2.2 AA: o que deve ser anunciado (especificação para o roteiro de aparelho)

Isto é o **esperado**. Quem percorrer as telas com VoiceOver ou TalkBack confere linha a linha e anota o que ouviu de fato.

| Tela | Controle | Papel | Nome acessível esperado | Estado anunciado |
|---|---|---|---|---|
| Lista (L1) | Busca | campo de busca | "Buscar por nome, telefone ou documento" | **A confirmar em aparelho:** se o número de resultados é anunciado ao digitar. Não li o código da busca para isso |
| Lista | "Limpar busca" | botão | "Limpar busca" | alvo 48 pt e anel de foco: F-APP-2 |
| Lista | Linha de cliente | botão | Nome, depois telefone | — |
| Lista, detalhe, formulários | Aba | tab | "{nome}, aba {n} de 4" + "selecionada" ou "indisponível" | `selected` / `disabled` (já em `tab-bar-item.tsx:44-48`) |
| Lista (L4) | Carregando | — | "Carregando clientes" | Região viva `polite` (F-APP-6 cobre o nome em carregamento) |
| Erro (L5, D3, V4) | Bloco de erro | alerta | Título + mensagem, anunciados sozinhos ao aparecer | `alert` + `assertive` (conferido em `error-state.tsx`). **A confirmar em aparelho:** para onde vai o foco do leitor depois do anúncio |
| Erro | "Tentar novamente" / "Voltar" | botão | Rótulo do botão | — |
| Detalhe | Editar | botão | "Editar cliente {nome}" / "Editar veículo {placa}" | — |
| Detalhe do cliente | CPF | texto | Rótulo próprio que **não soletra** os asteriscos (já existe: `clientes.detalhe.cpf.rotuloAcessivel`) | — |
| Formulário | Campo obrigatório | campo de texto | "{rótulo}, obrigatório" | N-03 |
| Formulário | Campo com erro | campo de texto | "{rótulo}, obrigatório, erro: {mensagem}" | Mensagem anunciada ao aparecer (`alert`, `polite`); foco vai ao primeiro campo inválido (já no código) |
| Formulário | Salvar | botão | "Salvar", e durante o envio "Salvando", desabilitado | `busy` |
| Diálogo de descarte | Diálogo | diálogo | Título + mensagem; foco inicial no botão seguro ("Continuar editando") | N-08 / F-APP-4 |

Alvo de toque: o mínimo é 24 × 24 (WCAG 2.5.8); o projeto adota 44 pt (`minTouchTarget`). O `TextField` completa a área de 46 de altura com `hitSlop` (`TOUCH_SLOP`). **Não medi o toque em aparelho.**

Não depende só de cor: erro de campo tem borda + texto (+ ícone depois de N-01); obrigatório tem asterisco + (hoje) texto "(opcional)" nos demais; status de OS tem texto no selo; aba indisponível tem rótulo "indisponível". **Verificado por leitura de código e dos frames, não por uso.**

## 5. Cobertura dos quatro estados (resumo; tabela completa na rodada 6, seção 2)

- Sem divergência além da DIV-1: **D2** (detalhe do cliente carregando) e **V3** (detalhe do veículo carregando).
- Com divergência: L1, L2, L4, L5, D1, D3, V2, V4, C1, N1, M1, E1 (E1 sem par versionado: VG-10).
- **Sem frame F26 (lacuna de design, D-PO-4):** carregando e erro da leitura de editar cliente e de editar veículo; preenchido em criar cliente e criar veículo. O app tem esses estados e o F26 não: a paridade desses 6 não é medível. Quem desenha: depois da aprovação da F26.
- **Sem captura do app:** salvando (C2, N2), erros de campo (C3 a C7, N3 a N5), D6, V1 e diálogos de descarte X1 a X4. Precisam do simulador da ORLA e do aparelho (F-APP-4).

## 6. Pedidos à ORLA

1. Ao abrir o F-APP-1, aplicar a linha N-04/N-03/N-01 da seção 3.1 **como um componente só** (`TextField` com `required`); atualizar os testes que hoje procuram "Nome completo *".
2. Antes de abrir o F-APP-15, conferir se DIV-6 já está dentro do F-APP-3, para não abrir dois cards para a mesma correção.
3. Rodar o DIV-8 só depois de abrir `form-actions.tsx` e confirmar a hipótese de `spacing.s12`; **não** troque o token às cegas.
4. Não implementar DIV-2 a DIV-5 e DIV-9 antes da decisão do PO (seção 3.2).
5. Ao recapturar o E1 (VG-10), usar CPF de dígito inválido e capturar em 360 × 740, ou anotar o tamanho usado.
