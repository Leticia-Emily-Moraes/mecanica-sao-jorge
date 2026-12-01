# F45 — evidência do app, rodada 14 (ORLA)

Branch `docs/f45-revisao-sprint-02-rodada-2`, em `d38d595`. Sem alteração em código de produto nesta rodada.
Ambiente: macOS (Darwin 27), Node v24.13.1, JDK Temurin 21.0.10. **Nenhuma verificação em iOS, Android,
simulador ou aparelho**; tudo abaixo é de ferramenta de linha de comando.

## 1. Lint, tipos, formato e testes num clone novo, com `npm ci`

Atende o comentário do critério 3 da revisão humana. Procedimento:

1. `git clone --no-local` da branch para o scratchpad da sessão, depois `git checkout --detach 4eb0e13`
   (`origin/main`, a mesma da rodada 6 do ESPRESSO e da rodada 4 da VIGIA). Não fiz `git fetch`: `4eb0e13` é o
   que `git rev-parse origin/main` devolveu na sessão.
2. `npm ci --prefix apps/mobile` no clone: `added 1084 packages, and audited 1085 packages in 22s`
   (`16 vulnerabilities (11 moderate, 5 high)`, não analisadas aqui).
3. Comandos do README do app, um a um, nesse clone:

| Comando                                     | Resultado                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run lint --prefix apps/mobile`         | `✖ 15 problems (0 errors, 15 warnings)`; 13 do tipo `@typescript-eslint/array-type`, 2 `react-hooks/exhaustive-deps` |
| `npm run typecheck --prefix apps/mobile`    | `tsc --noEmit` sem nenhuma linha de erro                                                               |
| `npm run format:check --prefix apps/mobile` | `All matched files use Prettier code style!`                                                           |
| `npm test --prefix apps/mobile`             | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · 8,0 s |

Os avisos de lint, agora listados por inteiro (a rodada 12 não listou os 2 de `exhaustive-deps`):

- `exhaustive-deps` (2): `client-form-fields.tsx:94` e `vehicle-form-fields.tsx:90`, `useEffect` com dependência
  ausente.
- `array-type` (13): `use-client-list.ts` (22, 61, 62, 63), `use-client-vehicles.ts` (13, 14), `api-errors.ts`
  (50, 53), `clients-types.ts:22`, `type-guards.ts:22`, `vehicles-service.ts:18`, `vehicles-types.ts` (32, 94).
  Pedem `readonly T[]` no lugar de `ReadonlyArray<T>`; o ESLint indica correção automática para 13.

Isso **não é achado novo da F45 que eu tenha corrigido**: são avisos, não erros, e o `--fix` mexe em 7 arquivos
de produto (os dos 13 avisos de `array-type`), então não cabe na definição de achado pequeno. Registro para o PO decidir o destino (candidato:
juntar ao card F-APP-1 ou a um card de higiene de lint). Os 2 `exhaustive-deps` pedem análise de
comportamento antes de qualquer mudança (uma dependência a mais pode refazer o efeito em loop) e não toquei.

Os avisos de `act(...)` de `@expo/vector-icons` (`Icon.setState`) continuam no stdout do Jest. É ruído já
conhecido, não falha.

## 2. `f35-real-api` em uma única invocação: continua não dando

Não rodei a suíte nesta rodada (não subi API nem MySQL). A limitação segue a da rodada 7, seção 1, e a causa
está no próprio arquivo, `apps/mobile/src/qa/f35-real-api.test.tsx` da `main`:

- o primeiro bloco exige o banco **sem clientes** (`lista vazia`), e os blocos seguintes dependem de clientes
  que só existem por SQL manual (`Cliente Sem Contato`, `Cliente Sem Cpf`) ou por testes anteriores do mesmo
  arquivo (`Teodoro Lemos`, `Teodoro Lemos Junior`);
- o último bloco (`histórico de OS com linhas reais`) exige `Cliente Com Os` com veículo e OS inseridos por SQL,
  porque a API ainda não cria OS (F18) e não preenche o histórico (ARQ-25);
- por isso o fluxo real são duas invocações, uma com o banco vazio e outra depois de inserir as fixtures.

Corrigir isso é o card **F-APP-5** (a suíte cria as próprias fixtures pela API e roda em execução única; dono
ORLA, prazo proposto 2026-12-04). Reescrever a suíte de 34 testes e a ordem entre eles toca mais de 2 arquivos
e depende de F18/ARQ-25 para o bloco do histórico de OS, então não é achado pequeno, e o limite de 5 correções
da F45 já foi usado. **A limitação está registrada como pedido pelo comentário do critério 3.**

## 3. Divergências de paridade, acessibilidade e i18n: nada a corrigir nesta branch

A instrução da rodada manda corrigir as divergências pequenas apontadas pelo ESQUADRO. Conferi as da rodada 13
e as da rodada 11 contra a definição de achado pequeno, e nenhuma cabe:

| Divergência                             | Card              | Por que não entra nesta branch                                                                          |
| --------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------- |
| N-01 (mensagem de erro 13 pt e ícone)   | F-APP-1           | Decisão de design aberta (token `fieldError` ou `caption` 13, segundo o ESQUADRO); `caption` 13 mudaria outros usos |
| N-03, N-04 (asterisco e nome acessível) | F-APP-1           | Prop `required` nova, `strings.ts` e dois formulários: mais de 2 arquivos de produto (rodada 12, seção 3) |
| DIV-6 (histórico vazio centralizado)    | F-APP-3           | Card próprio; o limite de 5 correções pequenas já foi usado                                              |
| DIV-8 (passo entre campos 84 × 80)      | F-APP-15          | Hipótese do ESQUADRO ainda sem validação contra o botão                                                  |
| Aviso de sucesso (14 pt, gap `s10`)     | card do D-R11-5   | Card próprio; o limite de 5 correções pequenas já foi usado                                              |
| N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5, DIV-9 | PO         | Listadas pelo ESQUADRO como decisão do PO, não como correção de código                                   |

Não alterei nenhum arquivo em `apps/`. O plano de implementação por card está na rodada 12, seção 3, e vale sem
mudança: começar pelo F-APP-1 (mesmo `text-field.styles.ts` do F-APP-15), com teste de componente que falha
antes e passa depois.

## 4. O que a instrução pede e eu não consegui entregar

- **Capturas do app após a correção:** não há correção e não há aparelho nem simulador na sessão. Nenhuma
  captura 360×740 foi gerada. Fica no F-APP-4 (prazo proposto 2026-12-09).
- **Leitor de tela, teclado externo, anel de foco do cabeçalho (N-05), contraste medido no app renderizado:**
  mesma razão. O que foi medido antes foi sobre tokens e capturas, não sobre o app rodando.
- **Clone com a branch da F45:** o clone é da `main` (`4eb0e13`). A branch da F45 tem só documentos e não
  altera `apps/`, mas ainda não tem 81 commits da `main` (handoff do CARTOGRAFO); a conferência vale para o
  código da `main`, não para o `apps/` desta branch.

## 5. Pendências com dono

| Pendência                                                                          | Dono        | Prazo proposto |
| ---------------------------------------------------------------------------------- | ----------- | -------------- |
| Aprovar a F26 ou aceitar fechar sem ela; N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5  | PO          | 2026-12-02     |
| Registrar a F35 (Concluída com o PR ou ressalva explícita)                         | PO          | 2026-12-02     |
| Abrir F-APP-1, F-APP-3, F-APP-15 e o card do aviso; decidir o destino dos 15 avisos de lint | PO | 2026-12-02     |
| F-APP-5 (suíte real-API com as próprias fixtures)                                  | ORLA        | 2026-12-04     |
| F-APP-4 (leitor de tela, teclado, capturas 360×740, contraste no app)              | ORLA, com aparelho | 2026-12-09 |
| Repetir `verify` e a varredura de CPF em `docs/` depois do merge da `main`         | CRIVO       | após o merge   |
