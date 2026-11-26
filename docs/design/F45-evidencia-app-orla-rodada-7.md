# F45, rodada 7: clone novo, busca de espaçamento e destino das correções (ORLA)

Data: 2026-11-26. Branch `docs/f45-revisao-sprint-02-rodada-2`, HEAD `38cb2d0`.
Plataforma de tudo o que está aqui: **macOS (Darwin), Node 24.13.1, Jest (`jest-expo`)**.
Nenhuma execução em simulador, aparelho, leitor de tela ou teclado externo. Nenhum código de produto
foi alterado nesta rodada.

## 1. Clone novo da `main`, com `npm ci` (critério 3)

Clone em área temporária fora do repositório, `git clone --branch main` do repositório local:
`HEAD` = `00f3236ebd0145af3481af9a7bf0972ca1628e75` (igual a `origin/main`), `git status --short` com 0 linhas
antes e depois. `npm --prefix <clone>/apps/mobile ci` terminou sem erro (o `npm audit` imprimiu avisos de
vulnerabilidade em dependências; não os analisei e não são desta feature).

| Comando (scripts do `apps/mobile/package.json`) | Saída real |
|---|---|
| `npm run lint` | `✖ 15 problems (0 errors, 15 warnings)`; `0 errors and 13 warnings potentially fixable with the --fix option` (todos `@typescript-eslint/array-type`) |
| `npm run typecheck` | `tsc --noEmit`, sem erro |
| `npm run format:check` | `All matched files use Prettier code style!` |
| `npm test` | `Test Suites: 1 skipped, 98 passed, 98 of 99 total` · `Tests: 34 skipped, 891 passed, 925 total` · `Time: 7.846 s` |

Igual à rodada 3 (mesmo commit). Os 15 avisos de lint seguem sem tratamento: corrigir passa de 2 arquivos de
produto, então não é achado pequeno (destino: feature de correção, junto da F-APP-6).

### `f35-real-api` numa única invocação: **não deu**. Limitação registrada

O pedido era rodar a suíte numa invocação, com a suíte criando as próprias fixtures. **Não rodei a suíte
contra a API nesta rodada** e não alterei o arquivo. Motivos, verificados no código
(`apps/mobile/src/qa/f35-real-api.test.tsx`):

- o primeiro bloco (`lista vazia`, linha 185) exige banco sem clientes, e os blocos seguintes exigem três
  clientes de apoio (`idDoClientePorNome` lança `cliente fixture ausente`, linha 133). Os dois estados são
  incompatíveis na mesma execução sem a suíte limpar e semear o banco;
- o bloco de histórico de OS (linha 658) pede uma OS inserida por SQL. Não existe endpoint de OS (F06a
  não saiu), então a suíte teria de falar com o MySQL, o que ela hoje não faz;
- reescrever isso passa de 2 arquivos e de 30 linhas, e o limite de 5 correções já foi usado
  (D-PO-2). É o card **F-APP-5**.

Repetir as 3 invocações da rodada 2 (MySQL 8.4 novo, jar, usuário, semente por SQL) seria possível: a imagem
`mysql:8.4` está no Docker local e `apps/api/target/api.jar` existe. **Escolhi não repetir**, porque
o resultado não mudaria a conclusão (continuariam 3 invocações) e nada em `apps/mobile/src` mudou desde o
`00f3236` (só `jest.config.js` e dois `*IT.java` diferem da `main`). Se o CRIVO quiser a repetição, é ele
quem decide. **A evidência vigente continua a de `F45-evidencia-app-orla-rodada-2.md`,
seção 3: 34 testes passaram em 3 invocações, não em uma.** Essa é a limitação a registrar no relatório.

## 2. Busca de espaçamento fora dos tokens (critério 10, F-APP-11)

Escopo: `apps/mobile/app` e `apps/mobile/src`, sem `*.test.ts(x)` e sem `src/theme/tokens.ts`.

**Busca 1, número literal em propriedade de estilo** (executada na raiz do repositório):

    grep -rEn --include='*.ts' --include='*.tsx' \
      "\b((padding|margin)(Top|Bottom|Left|Right|Horizontal|Vertical)?|gap|rowGap|columnGap|top|bottom|left|right|(min|max)?(Width|Height)|width|height|borderRadius|borderWidth|fontSize|lineHeight|letterSpacing|elevation|zIndex)[[:space:]]*:[[:space:]]*-?[1-9][0-9]*(\.[0-9]+)?[[:space:]]*[,}]?" \
      apps/mobile/app apps/mobile/src | grep -vE '\.test\.(ts|tsx):|/src/theme/tokens\.ts:'

Saída: **1 linha**, `apps/mobile/src/components/ui/close-button/close-button.styles.ts:17:    zIndex: 1,`.
É ordem de empilhamento do anel de foco sobre o botão. Não é espaçamento, e `tokens.ts` não tem token de
camada. Registro como observação, não como achado.

**Busca 2, props numéricas em JSX e aritmética solta com token:**

    grep -rEn --include='*.ts' --include='*.tsx' \
      "(size|width|height|hitSlop|strokeWidth)=\{-?[1-9]|(spacing|size|radius)\.[A-Za-z0-9]+[[:space:]]*[-+*/][[:space:]]*[0-9]|[0-9][[:space:]]*[-+*/][[:space:]]*(spacing|size|radius)\." \
      apps/mobile/app apps/mobile/src | grep -vE '\.test\.(ts|tsx):|/src/theme/tokens\.ts:'

Saída: **3 linhas**, todas composição de token com divisão por 2 ou soma de token, sem valor solto:
`brand-header.styles.ts:9` (`spacing.s14 + spacing.md`), `state-illustration.styles.ts:10`
(`size.stateIcon / 2`) e `password-visibility-toggle.styles.ts:14` (`(minTouchTarget - visual.iconSize - 2 * spacing.xs) / 2`).
Não contam como valor fixo fora dos tokens.

**Controle positivo.** Plantei `zz-plantado.styles.ts` com `padding: 13, marginTop: 7, gap: 5, borderRadius: 6, width: 200`
em `src/components/clientes/` do clone temporário e rodei a Busca 1 sobre ele: a linha plantada apareceu
(`zz-plantado.styles.ts:4`) junto da linha do `zIndex`. Apaguei o arquivo e o clone voltou a `git status`
com 0 linhas. O controle prova que a expressão pega literal em objeto de estilo; **não prova** que pega
valor montado em variável ou vindo de função.

Limites: a busca não vê número dentro de template string, valor em porcentagem (`'100%'`, que não é
espaçamento fixo) nem estilo montado por função. Resultado para o critério 10: **0 valor de espaçamento fora
dos tokens**, com 1 observação (`zIndex`). Isso cobre o aceite do card F-APP-11, que pode ser fechado sem código.

## 3. O que eu não corrigi, e por quê

A instrução do comandante pedia corrigir divergências pequenas de paridade, acessibilidade, componentização
e i18n. **Não corrigi nenhuma nesta rodada**, e o motivo é regra, não falta de tempo:

- as 5 correções pequenas já existem (N-05 `919d39a`, N-06 `eed2d2b`, LG-04 `d5a04b2`, N-09 `26acea2`, LG-03
  `301cdf4`). O critério US-REV-02-18 manda o excedente virar feature de correção, e o PO manteve o limite
  em D-PO-2 (`F45-registro-do-po-e-cards-de-correcao.md`). Subir o limite agora, depois de usá-lo, é decisão do PO;
- as divergências DIV-1 a DIV-9 da ESQUADRO dependem de decisão: DIV-3 e DIV-9 (rodapé ou colado ao conteúdo),
  DIV-4 (ano e cor no resumo de veículo exigem campo novo na API), DIV-2 e DIV-5 (qual ícone vale),
  DIV-1 (o F26 e o T2 aprovado divergem). DIV-6 a DIV-8 são Baixas e cabem em card próprio.

| Divergência | Pequena? | Destino |
|---|---|---|
| DIV-6 (alinhamento do histórico vazio) | Em tese sim, mas excede o limite | Provável sobreposição com PA-03 (F-APP-3, texto centralizado no cartão sem OS); **não conferi** se são o mesmo ponto. Se não forem, card novo |
| DIV-7 (asterisco sem cor) | Descrição coincide com N-04 (asterisco na cor do Figma); não conferi linha a linha | F-APP-1 |
| DIV-8 (passo entre campos de 84 contra 80 pt) | Excede o limite; tocar espaçamento exige confirmar o Figma | Sem card hoje: BUSSOLA abre ou anexa ao F-APP-3 |
| DIV-1, DIV-2, DIV-3, DIV-4, DIV-5, DIV-9 | Não: decisão de design ou de contrato | PO decide (H-3, 2026-11-28); depois F-APP-9 |
| Os 15 avisos de lint (`array-type`) | Não: muitos arquivos | F-APP-6 |

Como não alterei produto, **não gerei captura nova de tela corrigida** (a conferência dessa parte do
pedido é vazia) e não repeti a prova de vermelho e verde: ela está em
`docs/product/F45-espresso-rodada-5-vermelho-e-verde.md` (N-06, LG-04, N-09, LG-03) e na rodada 2 (N-05).

## 4. O que continua sem verificar

- **VoiceOver, TalkBack, teclado externo e anel de foco (N-05).** Há um iPhone 17 simulado (iOS 27.0) ligado
  nesta máquina, mas não tenho como operar o VoiceOver nem teclado externo por linha de comando, e `adb`
  e `idb` não existem aqui. A tarefa 7 depende de aparelho (F-APP-4, 2026-12-09).
- **Capturas 360 x 740 e Android.** Só existem capturas iOS 402 x 874 da ESQUADRO.
- **Contraste no app renderizado.** Só o que a ESQUADRO mediu em captura iOS (rodada 6).
- **VG-10 (captura E1 com CPF de dígito válido).** Trocar a imagem exige recapturar com a API e o app
  rodando. Não recapturei. Ressalva mantida: ORLA, F-APP-8, 2026-12-04.
- **`f35-real-api` em execução única.** Seção 1.
- **Suíte do backend.** Não rodei `mvn clean verify` (fora da minha etapa; nenhum código de API mudou).

## 5. Higiene

`.f45-clone/` e `.qa-wt/` seguem não rastreados: a decisão é da pessoa (D-PO-9). Também existe um diretório
vazio `x/` na raiz, sem arquivo, que o git não vê; não o apaguei por não ser meu. O clone temporário desta
rodada ficou fora do repositório e não entra em commit.
