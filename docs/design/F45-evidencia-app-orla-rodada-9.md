# F45, rodada 9: lint, tipos e testes do app e auditoria estática de rótulo, papel e foco (ORLA)

Data: 2026-11-26. Branch `docs/f45-revisao-sprint-02-rodada-2`, HEAD `6c50311`.
Plataforma de tudo o que está aqui: **macOS (Darwin), Jest (`jest-expo`) e leitura de código**.
Nenhuma execução em simulador, aparelho, leitor de tela ou teclado externo. **Nenhum código de
produto foi alterado nesta rodada.**

## 1. Comandos do README, na árvore desta branch (critério 3)

Rodados com `npm --prefix apps/mobile run <script>`. Não é clone novo: é a árvore da branch, com
`node_modules` já instalado. O código de `apps/mobile` é o mesmo do clone novo da rodada 8.

| Comando | Saída real |
|---|---|
| `npm run lint` | `✖ 15 problems (0 errors, 15 warnings)`; `0 errors and 13 warnings potentially fixable with the --fix option` |
| `npm run typecheck` | `tsc --noEmit`, sem saída de erro |
| `npm run format:check` | `All matched files use Prettier code style!` |
| `npm test` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · `Time: 3.625 s` |

Os 15 avisos: 13 de `@typescript-eslint/array-type` (`ReadonlyArray<T>` em vez de `readonly T[]`, em
`use-client-list.ts`, `use-client-vehicles.ts`, `api-errors.ts`, `clients-types.ts`, `type-guards.ts`,
`vehicles-service.ts`, `vehicles-types.ts`) e 2 de `react-hooks/exhaustive-deps` (`errosDeCampo` em
`client-form-fields.tsx:94` e `vehicle-form-fields.tsx:90`). O README (linha 275) diz "0 violação de
lint": é a contagem de erros; os avisos existem desde a rodada 3. Destino: não é achado de
acessibilidade nem de paridade; fica como higiene para a feature de correção que já mexer nesses
arquivos (F-APP-1 toca os formulários).

**Sem cobertura:** os 34 testes ignorados são `src/qa/f35-real-api.test.tsx` (exige API e MySQL no
ar). Não o rodei: não subi API nem MySQL. Segue limitação, destino **F-APP-5**.

## 2. Capturas 360×740 lado a lado: não feitas

- Não há Android (`adb` ausente) nem simulador ligado. Os simuladores iOS instalados (iPhone 17 Pro,
  17, Air, 16e) não têm 360×740, e subir Expo, API e MySQL para fotografar 7 telas em 4 estados não
  coube nesta rodada.
- O que existe: 22 capturas iOS 402×874 em `docs/design/f45-capturas/app-*.png` e, da ESQUADRO, 37
  frames F26 sem a camada de foco em `docs/design/f45-capturas/figma-f26-sem-foco/`.
- Fica **como lacuna, destino F-APP-4 (2026-12-09)**, que precisa de aparelho.

## 3. Auditoria estática de rótulo, papel e foco

Método: `Grep` em `apps/mobile/src` e `apps/mobile/app`. **O que isso prova:** o código declara
papel, nome e anel. **O que não prova:** o que VoiceOver ou TalkBack realmente anunciam, nem a ordem de
foco no aparelho.

**Todo controle interativo está em componente base.** `<Pressable>` e `<TextInput>` aparecem só em 10
arquivos de `src/components/ui/` (mais um `Pressable` de teste em `menu-layout.test.tsx`). Nenhuma tela
nem componente de feature os usa direto: o nome, o papel e o foco herdam do componente base.

| Componente | Papel | Nome | Anel de foco | Alvo ≥ 48 |
|---|---|---|---|---|
| `Button` | `button` | `accessibilityLabel ?? label` | sim | `TOUCH_SLOP` |
| `CloseButton` | `button` | `label` | sim | `hitSlop` |
| `HeaderIconButton` | `button` | obrigatório (prop) | sim, `onBrand` | `hitSlop` = (48 − 36) / 2 |
| `IconButton` | `button` | obrigatório (prop) | sim | 48 direto |
| `InlineActionButton` | `button` | `accessibilityLabel ?? label` | sim | `TOUCH_SLOP` |
| `ListRow` | `button` | `accessibilityLabel ?? "título, subtítulo"` | sim | `minHeight` 48 |
| `PasswordVisibilityToggle` | `button` | alterna mostrar e ocultar | sim | `hitSlop` |
| `TabBarItem` | `tab` | obrigatório (prop) | sim, `onBrand` | 48 |
| `TextField` | campo | `label` ou `label, detalhe` | sim (borda) | `TOUCH_SLOP` |
| `SearchField` | `search` | `label` | sim (borda) | `CLEAR_SLOP` |
| **`SearchField`, botão Limpar** | `button` | `clearLabel` | **não** | só vertical |
| **`InlineNotice`, botão Fechar** | `button` | `dismissLabel` | **não** | `DISMISS_SLOP` |

As duas linhas em negrito são os achados **A-01 e A-02**, já no card **F-APP-2** (excedente do limite
de 5). Confirmado de novo no código: nada mudou desde a rodada anterior.

Anúncio de estado:
- Carregando: `StateView` com `progressbar`, `accessibilityLabel={loadingLabel}`, `liveRegion polite`,
  `busy`.
- Erro de tela: `ErrorState` com `alert`, `liveRegion assertive`, título como `header` e botão
  "Tentar novamente" (`Button` primário). Confirma o critério 8: o erro tem ação de tentar novamente.
- Vazio em seção: `EmptyCard` com `accessible` e rótulo `título. mensagem`.
- Erro de campo: `TextField` com `alert` e `liveRegion polite` (A-03 e N-08 seguem em **F-APP-4**:
  só se fecha em aparelho).
- Ícones decorativos, avatar e ilustração: ocultos do leitor (`accessibilityElementsHidden` e
  `importantForAccessibility`).

## 4. Componentização, tokens e i18n

Cada busca teve resultado verificado; a de cor tem controle positivo (os arquivos de token e de teste
aparecem).

| Verificação | Resultado |
|---|---|
| Cor hexadecimal ou `rgb()` em `app/` e `src/` | 89 ocorrências em 12 arquivos: `theme/tokens.ts` (26) e testes (63). **Nenhuma em componente nem tela de produto** |
| Chamada de API em `app/` | 0 (`fetch(`, `apiRequest`, `httpClient`, import de `services/`) |
| Chamada de API em `components/` e `screens/` | 0 em código de produto; os 3 resultados são `login-screen.test.tsx` (mock) |
| Texto fixo em JSX de `components/` e `screens/` | 0 linhas de texto solto; as 8 linhas devolvidas eram nomes em listas de `import` e uma constante importada (`TOUCH_SLOP`), em 3 arquivos |
| Espaçamento fixo | 0 (rodada 7, com controle positivo); 1 `zIndex`, observação |

Limite do método: a busca de texto fixo é por padrão de linha, não por AST. Texto numa expressão
`{'...'}` ou em prop `label="..."` não seria pego por ela. O teste `strings.test.ts` e o lint de
fronteira cobrem parte, mas não afirmo cobertura total.

## 5. R10-01 a R10-04 do ESQUADRO contra o código

Só leitura de código; nada foi renderizado.

| Id | O que o ESQUADRO achou no Figma | O que o código faz | Leitura |
|---|---|---|---|
| R10-01 | Borda do Endereço `#E2DEDA` (1,34:1) em E1, E2, E3, X2 | `text-field.styles.ts:42` usa `color.border.default` = `stone` `#8C8780` (`tokens.ts:25,83`, 3,56:1 sobre branco) em todo campo, inclusive Endereço | O app está melhor que o Figma. **Não mexer no app**; o PO decide se corrige o Figma |
| R10-02 | Aviso de finalidade só em C1 e C2 | `client-form-fields.test.tsx:76-82` prova que o aviso aparece em **criar**, em qualquer estado, e some em editar | Divergência é do Figma (C3 a C6 sem o aviso). Quem decide é o PO com o VIGIA |
| R10-03 | N3 sem erro em "Marca *" | `use-vehicle-form.ts:58-59` valida a marca vazia e gera o erro | O app mostra o erro; o frame N3 está incompleto. Decisão do PO |
| R10-04 | Voltar e Editar medem 44 | `size.iconButton` é **36** (`tokens.ts:197`); `header-icon-button.styles.ts:16` soma `hitSlop` de 6 por lado e chega a 48 | Alvo de toque de 48 por `hitSlop` no código, **não testado em aparelho** (F-APP-4). Há uma **diferença de medida visível não registrada antes**: 36 no app contra 44 no Figma. Só importa se o botão tem fundo ou anel visível (o anel de foco do N-05 usa essa caixa). Não medi no app renderizado. Entra na decisão do PO sobre R10-04 |

Nenhum dos quatro é achado de produto novo. Nenhum entra no limite de correções. O destino é a
decisão do PO até 2026-11-28, já registrada pelo ESQUADRO.

## 6. Correções pequenas: nenhuma nesta rodada

O limite de 5 já foi usado (N-05 `919d39a`, N-06 `eed2d2b`, LG-04 `d5a04b2`, N-09 `26acea2`, LG-03
`301cdf4`). O excedente (A-01, A-02, A-04, A-08, A-10, N-01, N-03, N-04, DIV-6) segue nos cards
F-APP-1, F-APP-2, F-APP-3 e F-APP-6. Não escrevi código de produto.

## 7. O que não verifiquei

- VoiceOver, TalkBack, teclado externo, anel de foco real e ordem de foco.
- Contraste medido no app renderizado (ícone de erro, spinner, borda de campo, foco). Os números do
  ESQUADRO são do Figma, não do app.
- Capturas 360×740 e qualquer coisa em Android.
- `f35-real-api.test.tsx` contra API real.
- Aprovação da F26: não há registro do PO.

## 8. Pendências por dono

| Pendência | Dono | Prazo |
|---|---|---|
| Aprovar a F26 e decidir DIV, N, PA e R10-01 a R10-04 | PO | 2026-11-28 |
| Aparelho com VoiceOver ou TalkBack, teclado externo e capturas 360×740 (F-APP-4) | pessoa com aparelho, ORLA | 2026-12-09 |
| `f35-real-api` com API e MySQL no ar (F-APP-5) | ORLA | 2026-12-04 |
| Abrir os 26 cards no painel | pessoa | 2026-11-30 |
