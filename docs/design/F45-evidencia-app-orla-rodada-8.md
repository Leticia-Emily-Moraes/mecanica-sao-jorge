# F45, rodada 8: clone novo e destino da lista de divergências da rodada 7 do ESQUADRO (ORLA)

Data: 2026-11-26. Branch `docs/f45-revisao-sprint-02-rodada-2`, HEAD `948ee1a`.
Plataforma de tudo o que está aqui: **macOS (Darwin), Node 24.13.1, Jest (`jest-expo`)**.
Nenhuma execução em simulador, aparelho, leitor de tela ou teclado externo. **Nenhum código de produto
foi alterado nesta rodada.**

## 1. Clone novo da `main`, com `npm ci` (critério 3)

Clone fora do repositório (`git clone --branch main` do repositório local): `HEAD` = `00f3236`
(igual a `origin/main`), `git status --short` com 0 linhas. `npm ci` terminou sem erro
(`added 1084 packages`).

| Comando (em `apps/mobile`) | Saída real |
|---|---|
| `npm run lint` | `✖ 15 problems (0 errors, 15 warnings)`; `0 errors and 13 warnings potentially fixable with the --fix option` (todos `@typescript-eslint/array-type`) |
| `npm run typecheck` | `tsc --noEmit`, sem saída de erro |
| `npm run format:check` | `All matched files use Prettier code style!` |
| `npm test` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · `Time: 10.459 s` |

Idêntico às rodadas 3 e 7 (mesmo commit da `main`). Os 34 testes ignorados são o
`src/qa/f35-real-api.test.tsx`, que exige a API real; **não o rodei nesta rodada** (limitação já
registrada na rodada 7, destino F-APP-5). A `main` não tem o `testTimeout: 30000` do
`jest.config.js` que existe nesta branch (LAC-10); nesta máquina, sem CPU disputada, os testes
passaram sem ele.

## 2. Correções pequenas: nenhuma nesta rodada

O comandante pediu corrigir as divergências pequenas de paridade, acessibilidade e componentização
do ESQUADRO. **Não corrigi nenhuma**, por duas razões verificadas:

1. **O limite de 5 correções pequenas da revisão já foi usado** (N-05, N-06, LG-04, N-09, LG-03;
   `F45-correcoes-pequenas-app-sprint-02.md`, commits `919d39a`, `eed2d2b`, `d5a04b2`, `26acea2`,
   `301cdf4`, todos na `main`). O critério US-REV-02-18 manda o excedente para feature de correção, e
   o ESQUADRO registrou na seção 3 da lista da rodada 7 que "a ORLA corrige no card, não nesta branch".
2. A correção de N-03/N-04/N-01 (`TextField` com `required`, `strings.ts`, quatro formulários e os
   testes que procuram "Nome completo *") passa de 2 arquivos de produto: não é pequena.

Como não há correção, **não há captura nova para anexar** (a captura mostraria o app sem mudança).
Valem as 22 de `docs/design/f45-capturas/` (iOS 402 × 874). Se o PO subir o limite, a ordem que eu
seguiria, cada uma em commit `fix(...)` próprio com teste que falha antes: N-03/N-04/N-01 como um
componente só (F-APP-1), depois DIV-6 (F-APP-3).

## 3. Destino de cada linha da seção 3 do ESQUADRO

| Id | Estado | Destino |
|---|---|---|
| N-04 / DIV-7, N-03, N-01 | Implementável sem decisão | **F-APP-1**, um `TextField` com `required`; atualizar `client-form-fields.test.tsx:32` e `vehicle-form-fields.test.tsx:37-38` |
| DIV-6 / PA-03 | Implementável sem decisão | **F-APP-3**. Conferir antes se já cobre, para não abrir F-APP-15 em duplicata |
| DIV-8 | Hipótese `spacing.s12`, não medida | **F-APP-15**, só depois de abrir `form-actions.tsx` e medir; só vale se o PO quiser pixel a pixel |
| DIV-1 | Sem código; T2 e F40 já em 0,5 | Anotar no F26 (PO) |
| DIV-2 a DIV-5, DIV-9, N-02, N-07, PA-04, PA-06 | Aguardam o PO (2026-11-28) | Não implementar antes da decisão |

Ao recapturar o E1 (VG-10), usar CPF de dígito inválido.

## 4. O que não verifiquei

- VoiceOver, TalkBack, teclado externo e anel de foco real (N-05); sem `adb` nem `idb`. Há simuladores
  iOS (iPhone 17 Pro e outros, iOS 26.1), mas não subi Expo, API e MySQL nesta rodada.
- Capturas 360 × 740, qualquer coisa em Android e contraste medido no app renderizado.
- A aprovação da F26 e qualquer comparação nova com o Figma (sem ferramenta do Figma).
- O `f35-real-api.test.tsx` contra a API real.
