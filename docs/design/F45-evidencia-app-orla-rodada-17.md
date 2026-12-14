# F45 — evidência do app, rodada 17 (ORLA)

Branch `docs/f45-revisao-sprint-02-rodada-2`, em `e15ab4e`. **Nenhum código de produto foi alterado**: o limite de 5
correções pequenas está usado (N-05, N-06, LG-04, N-09, LG-03; D-PO-2), então qualquer correção nova seria
excedente e vira card (critério 18).
Ambiente: macOS (Darwin 27), Node v24.13.1. **Nenhuma verificação em iOS, Android, simulador ou aparelho.**
`xcrun simctl list devices booted` não lista nenhum simulador ligado e não há `adb`.

## 1. Lint, tipos, formato e testes (repetição da rodada 14)

**Limitação:** não consegui o clone novo com `npm ci`. O clone em `scratchpad` foi criado, mas o shell desta sessão
bloqueou todo comando dentro dele (`blockReadsOutsideWorkingDirectories`) e não contornei. O que rodei foi na
pasta de trabalho, com os `node_modules` já instalados. A equivalência com a `origin/main` (`4eb0e13`) é esta:
`git diff HEAD origin/main -- apps/mobile` sai vazio e `git status --short` não tem alteração rastreada. O
clone novo com `npm ci` continua sendo o da rodada 14 (`F45-evidencia-app-orla-rodada-14.md`, seção 1).

| Comando                                  | Resultado nesta rodada                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm --prefix apps/mobile run lint`      | `✖ 15 problems (0 errors, 15 warnings)`, igual à rodada 14 (avisos de `array-type` e `exhaustive-deps`) |
| `npm --prefix apps/mobile run typecheck` | `tsc --noEmit` sem nenhuma linha de erro                                                            |
| `npm --prefix apps/mobile run format:check` | `All matched files use Prettier code style!`                                                     |
| `npm --prefix apps/mobile test`          | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · 3,71 s |

Uma execução do Jest só: não repeti para medir a intermitência (LAC-10, F-APP-10). Os 34 pulados são os de
`src/qa/f35-real-api.test.tsx`, que seguem sem rodar em execução única (F-APP-5, prazo 2026-12-04). A limitação
continua registrada com **3 invocações**, como nos outros documentos.

## 2. Verificação estática do código de produto (sem renderizar)

| Conferência | Comando / leitura | Resultado |
| --- | --- | --- |
| Hex fora dos tokens | Grep `#[0-9a-fA-F]{6}\b` em `apps/mobile/src`, excluindo `*.test.*` | só `src/theme/tokens.ts` |
| Chamada de rede dentro de componente ou tela | Grep `fetch(` e `axios` em `apps/mobile/src`, excluindo testes | só `services/http-client.ts` e `services/auth-service.ts` |
| Alvo do `IconButton` | leitura de `icon-button.styles.ts` | `width` e `height` = `minTouchTarget` = **48**; o ícone tem `iconSize.tab` = 22. A medida de 36 contra 44 do Figma é do glifo visível e **não foi medida no app renderizado** (F-APP-15) |
| R16-01, selo de status | leitura de `status-badge.styles.ts` | `borderWidth.hairline` (1) com a cor do fundo nos tons preenchidos. Em React Native a borda entra no tamanho da caixa, então a leitura **sustenta a hipótese** de 2 px a mais em cada eixo; **sem medida no aparelho a R16-01 continua hipótese** |

Isso não substitui a varredura de espaçamento fora dos tokens (F-APP-11), que não existe como teste.

## 3. O que não foi feito e por quê

- **Critério 7 (leitor de tela, teclado externo, anel do cabeçalho N-05, contraste renderizado):** não feito. Sem
  simulador ligado, sem Android, sem aparelho, e VoiceOver não se opera por linha de comando. Segue **não atendido**
  (F-APP-4, ORLA com aparelho, prazo 2026-12-09). Teste de componente não substitui esse passo.
- **Critério 8 (quatro estados em 360x740, erro com API desligada e "Tentar novamente"):** não feito. API, MySQL e
  Expo não estão no ar, e as 18 capturas do app são iOS 402x874. Nada foi adicionado a `docs/design/f45-capturas`.
- **Critério 9 (paridade lado a lado em 360x740):** não feito, pelo mesmo motivo. Nenhuma divergência nova além de
  DIV-1 a DIV-9, R10-01 a R10-04 e R16-01.
- **`f35-real-api` em uma invocação:** não feito (F-APP-5).
- **Correções:** nenhuma. F-APP-1, F-APP-2, F-APP-3, F-APP-6, F-APP-11 e F-APP-15 são cards e ficam para depois da
  abertura no painel (tarefa 14, da pessoa).

## 4. Para a próxima pessoa com aparelho (F-APP-4)

1. Subir MySQL, a API (`apps/api`) e `npx expo start`; abrir em Android 360x740 (emulador ou aparelho) e iOS.
2. Em cada uma das 7 telas: carregando, erro (API desligada, conferir "Tentar novamente" depois de religar), vazio e
   preenchido; salvar as capturas em `docs/design/f45-capturas` sem CPF, telefone ou email reais (VG-10).
3. VoiceOver ou TalkBack e teclado externo: anotar o que cada controle anuncia, o erro de formulário e o anel de foco
   do cabeçalho (N-05).
4. Medir no app: alvo do botão de ícone, selo de status (R16-01), passo entre campos (DIV-8) e contraste do ícone de
   erro, do spinner, da borda de campo e do foco.
