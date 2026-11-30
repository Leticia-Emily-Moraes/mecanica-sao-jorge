# F45 — ESPRESSO, rodada 5: vermelho e verde das correções pequenas (critério 16)

Data: 2026-11-26. Branch `docs/f45-revisao-sprint-02-rodada-2` em `6c08ffe`. Pedido da revisão humana: reexecutar o
vermelho e o verde de N-06, LG-04, N-09 e LG-03, como já tinha sido feito na N-05.

## Método e limitação

Depois dos commits `fix(mobile)`, os componentes foram movidos para pastas próprias e os estilos saíram para
`*.styles.ts`. Por isso o arquivo do commit pai não encaixa mais no código atual. Em vez disso, **desfiz a correção à
mão no arquivo atual**, rodei o teste de regressão (vermelho), restaurei o arquivo com `git checkout HEAD -- <arquivo>`
e rodei de novo (verde). Script: `mutate.py` (no scratchpad da sessão, não versionado).

Limitação: no N-06 o vermelho usa `left: 8` e `right: 8` no lugar de `DISMISS_SLOP_SIDE`. Isso reproduz o efeito
(área de toque horizontal menor que 48), não o texto exato do código antigo (`spacing.sm`).

Comando de cada caso: `npx jest <arquivo de teste>` em `apps/mobile`. Ao final, `git status --short -- apps` só lista
`apps/mobile/app/zz-capture-login.tsx` (não rastreado, anterior a esta rodada).

## Resultado

| Achado | Commit | Desfeito no produto | Vermelho | Verde |
|---|---|---|---|---|
| N-06 | `eed2d2b` | `inline-notice.styles.ts`: `hitSlop` lateral fixo em 8 | 1 falhou: `should give the dismiss button a 48 x 48 touch area around its icon (F45 N-06)`; 6 passaram, 7 no total | 7 de 7 passaram |
| LG-04 | `d5a04b2` | `search-field.tsx`: removido `autoComplete="off"` | 1 falhou: `should turn off keyboard suggestions so searched names are not remembered (F45 LG-04)`; 9 passaram, 10 no total | 10 de 10 passaram |
| N-09 | `26acea2` | `vehicle-form-fields.styles.ts`: `fontFamily.bodySemiBold` trocado por `fontWeight: '600'` | 1 falhou: `should set the owner name weight by font family token, not by fontWeight (F45 N-09)`; 16 passaram, 17 no total | 17 de 17 passaram |
| LG-03 | `301cdf4` | `client-form-fields.tsx`: removidos `autoComplete="off"`, `textContentType="none"` e `importantForAutofill="no"` | 5 falharam (nome, telefone, e-mail, CPF e endereço, todos `... (F45 LG-03)`); 16 passaram, 21 no total | 21 de 21 passaram |

Com a N-05 (rodada anterior), as 5 correções pequenas têm vermelho e verde reproduzidos.

## Backend

Nenhum código de produto da API mudou desde a rodada 4. Entre `00f3236` e `6c08ffe` só mudaram dois testes de
integração (`ClienteDetalheIT`, `VeiculoIT`). **Não reexecutei `mvn clean verify` nesta rodada**: vale o resultado da
rodada 4 (410 testes, 0 falha, `BUILD SUCCESS`) para o produto; os dois ITs novos entram na próxima execução.

## Não feito, por depender de pessoa ou de aparelho

- Tarefas 6 e 7 (LGPD com decisão do PO, leitor de tela e teclado externo em aparelho).
- Tarefa 14 (cards de correção no painel): não tenho acesso ao painel.
- Destino de `.f45-clone/`, `.qa-wt/` e do trailer do `03e7646`; registro do PO sobre F35 e F26.
- `apps/mobile/app/zz-capture-login.tsx` (ARQ-31) continua na árvore, não rastreado. Ele faz login com credencial fixa e
  redireciona sem validar o destino. Quem o criou (ESQUADRO) deve apagá-lo antes de qualquer `git add`.
- R4-01 a R4-04 seguem como na rodada 4: nenhum é pequeno, nenhum foi corrigido.
