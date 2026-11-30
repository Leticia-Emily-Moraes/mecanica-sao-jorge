# F45 — evidência do app, rodada 12 (ORLA)

Branch `docs/f45-revisao-sprint-02-rodada-2`, base `6622c7c`. Sem alteração em código de produto nesta rodada.
Ambiente: macOS (Darwin 27), Node do ambiente, Jest com `react-test-renderer`. **Nenhuma verificação em
iOS, Android, simulador ou aparelho**; tudo abaixo é de ferramenta de linha de comando.

## 1. Lint, tipos, formato e testes (saída real)

Comandos do README do app (`apps/mobile/README.md`, seção de scripts), rodados com `npm --prefix apps/mobile`.
Árvore de trabalho, não clone novo: `node_modules` já existia, então **não houve `npm ci` nesta rodada**
(o clone novo com `npm ci` está na rodada 7).

| Comando                                     | Resultado                                                                                                                                                                                                                                          |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm --prefix apps/mobile run lint`         | `✖ 15 problems (0 errors, 15 warnings)`. Vi só o final da saída (últimas 25 linhas); os avisos que apareceram são todos `@typescript-eslint/array-type` (`ReadonlyArray<T>`), "13 warnings potentially fixable with --fix". Não listei os outros 2 |
| `npm --prefix apps/mobile run typecheck`    | `tsc --noEmit` sem nenhuma linha de erro                                                                                                                                                                                                           |
| `npm --prefix apps/mobile run format:check` | `All matched files use Prettier code style!`                                                                                                                                                                                                       |
| `npm --prefix apps/mobile test`             | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · 8,2 s                                                                                                                                           |

Os 34 ignorados são a suíte `f35-real-api` (precisa da API real; segue em invocações separadas, F-APP-5).
A saída do Jest traz avisos de `act(...)` vindos de `@expo/vector-icons` (`Icon.setState`); são ruído já
conhecido, não falha. Resultado igual ao da rodada 7 (891 passaram, 34 ignorados).

Sem cobertura: leitor de tela, teclado externo, capturas 360×740, Android, contraste medido no app
renderizado (F-APP-4, prazo 2026-12-09).

## 2. Por que não corrigi as divergências reais da rodada 11 nesta branch

A instrução da rodada pede para corrigir as divergências reais (N-01, N-03, N-04, DIV-6, DIV-8 e o aviso
de sucesso). Não alterei código de produto, por estas razões, todas verificáveis nos documentos:

1. **O limite de 5 correções pequenas da F45 já foi usado** (N-05, N-06, LG-04, N-09, LG-03), com vermelho e
   verde reproduzidos. O critério US-REV-02-18 manda o excedente para feature de correção, e o
   US-REV-02-17 diz que achado não pequeno não altera código de produto na F45.
2. **Nenhuma das seis é pequena** pela definição do card. N-01, N-03 e N-04 (F-APP-1) mexem em
   `text-field.tsx`, `text-field.styles.ts`, no tipo de props (prop `required` nova), em `strings.ts` (chaves
   novas) e nos chamadores do `TextField` em Clientes e Veículos: passa de 2 arquivos de produto.
3. **Há decisão em aberto** que eu teria de adivinhar: N-01 aceita "token novo `fieldError` **ou** subir o
   `caption` para 13" (decisão de design), e o passo de 80 da DIV-8 é hipótese não validada pelo ESQUADRO.
4. As seis já têm card no catálogo (`F45-catalogo-de-cards-de-correcao.md`): F-APP-1, F-APP-3, F-APP-15 e o
   card do aviso (D-R11-5), todos com dono ORLA e a definir pelo PRUMO.

## 3. Plano de implementação para quem abrir os cards (ORLA)

Cada card sai em branch própria a partir da `main`, `fix(mobile)` em commit pequeno, com teste de componente
que falha antes e passa depois.

| Card                       | Mudança                                                                                                                                                                                                                                                                                             | Arquivos esperados                                                                                          | Teste de regressão                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| F-APP-1 (N-03, N-04)       | `TextField` ganha `required`. Asterisco em `Text` próprio, `color.text.error`, `accessibilityElementsHidden` e `importantForAccessibility="no"`. Nome acessível `"{rótulo}, obrigatório"` e, com erro, `"{rótulo}, obrigatório, erro: {mensagem}"`, por chaves i18n; os rótulos deixam de levar `*` | `text-field.tsx`, `text-field.styles.ts`, `strings.ts`, `client-form-fields.tsx`, `vehicle-form-fields.tsx` | `text-field.test.tsx`: nome acessível com e sem erro; asterisco oculto do leitor |
| F-APP-1 (N-01)             | Ícone de alerta 14 pt (traço `color.text.error`) e texto 13 pt na mensagem de erro. **Depende da decisão** token `fieldError` × `caption` 13                                                                                                                                                        | `text-field.tsx`, `text-field.styles.ts`, `theme/tokens`                                                    | `text-field.test.tsx`: ícone presente só com erro                                |
| F-APP-3 (DIV-6 / PA-03)    | Histórico vazio do veículo centralizado (`textAlign` e `alignItems` centro)                                                                                                                                                                                                                         | componente do histórico vazio e seu `styles`                                                                | teste do componente: estilo centralizado                                         |
| F-APP-15 (DIV-8)           | Passo entre campos 80 em vez de 84 (hipótese `marginBottom: spacing.s12`). **Validar contra o botão (y 621 e y 675) antes**                                                                                                                                                                         | `text-field.styles.ts`                                                                                      | teste de estilo do contêiner                                                     |
| Aviso de sucesso (D-R11-5) | `fontFamily.bodyMedium` 14 no texto e gap `spacing.s10`                                                                                                                                                                                                                                             | `inline-notice` (`.tsx` e `.styles.ts`)                                                                     | `inline-notice.test.tsx`: estilo do texto e do gap                               |

Ordem sugerida: F-APP-1 primeiro, porque o `required` e o ícone de erro mexem no mesmo arquivo e a DIV-8
também toca `text-field.styles.ts` (conflito se forem em paralelo).

## 4. Pendências que continuam com pessoa ou aparelho

- Aprovação da F26 e N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5, DIV-9, R10-01 a R10-04: PO.
- Decisão N-01 (token novo ou `caption` 13): ESQUADRO com o PO.
- Leitor de tela, teclado externo e capturas 360×740: aparelho (F-APP-4).
- Registro do PO sobre a F35, destino de `.f45-clone/` e `.qa-wt/` e o trailer do `03e7646`: pessoa.
