# F42: QA da lista e criação de OS (CRIVO, 2026-12-24)

Veredito: **não aprovar ainda**. Os fluxos funcionam contra a API real, mas as divergências
de paridade do ESQUADRO não foram corrigidas e há três falhas de acessibilidade.

## Release

**A F42 não vai para a release sem a feature de detalhe da OS.** Sem feature flag. A PR da F42
precisa dizer isso e apontar a PR do detalhe, que ainda não existe.

## Ambiente

API de `origin/main` (`cdfe2f2`; a branch da F42 não tem o `POST /ordens-servico`) em contêiner
JDK 21, MySQL 8.4 descartável, dados fictícios. Telas renderizadas no Jest, sem dispositivo.
`git merge-tree` contra `origin/main`: sem conflito.

## Critérios

| US-OS-FRONT | Resultado | Evidência |
|---|---|---|
| 01 | Passou | API real; CPF, telefone, e-mail e endereço ausentes da resposta e da tela |
| 02 | Passou | `status=CANCELADA`, só canceladas; chip com `checked` |
| 03 | Passou | quatro teclas, uma chamada |
| 04 | Passou | `page=1`, sem id repetido, com OS criada entre as páginas |
| 05 | Passou | estado vazio com "Abrir primeira OS" |
| 06 | Passou | anúncio "Carregando ordens de serviço…" |
| 07 | Falhou | erro e nova tentativa funcionam; no iOS o erro não é anunciado |
| 08 | Passou | POST, ABERTA, `dismissTo`, lista montada atualiza no foco, anúncio |
| 09 | Passou | veículos só do cliente (API real); limpeza na troca por teste do hook |
| 10 | Parcial | mensagens e nada enviado; foco em seletor só move o leitor de tela |
| 11 | Passou | 422 e 404 da API, texto digitado mantido |
| 12 | Passou | dois toques, um POST |
| 27 | Passou | `services/api-errors.ts`; 409 é `ErroDeValidacaoError` com `status` 409 |
| 28 | Passou | 401 real encerra a sessão; apagar token e redirecionar por testes de unidade |
| 29 | Passou | testes da tab bar; barra de 62 pt |
| 30 | Falhou | anúncio no iOS e foco visível nas opções do seletor |
| 31 | Passou | componentes base da F40; um cartão e um selo |
| 32 | Passou | busca sem hex, `fontSize` numérico ou `fetch` |
| 33 | Passou | chaves `os.*`, `Intl` pt-BR |
| 34 | Passou | console vazio de dado pessoal; log da API com 0 ocorrências |
| 35 | Falhou | D1 a D22 sem correção |

## Achados

### Alta

**A1. Erro não é anunciado no iOS (07, 10, 11, 30).**
1. Ligue o VoiceOver.
2. Abra Ordens com a API fora do ar, ou toque em "Abrir OS" com o formulário vazio.
- Esperado: o erro é falado.
- Obtido: só o "Carregando…" foi anunciado por código. `ErrorState` e `InlineAlert` dependem de
  `accessibilityLiveRegion`, que é do Android. VoiceOver não foi ouvido.

**A2. Barra de status invisível nos seletores (D3, 35).**
1. No iPhone, abra Nova OS e toque em Cliente.
- Esperado: hora e bateria legíveis. Obtido: branco sobre `#F7F5F2`, 1,09:1.

**A3. Paridade não resolvida (35).** Nenhum commit de código depois da conferência do ESQUADRO
(`d2b6968`). D1 e D15 aguardam decisão; os demais aguardam a ORLA.

### Média

**M1. Campo Cliente fica destacado depois de escolhido (D2).**
1. Toque em "Abrir OS" com o formulário vazio. 2. Escolha um cliente.
- Esperado: borda de 1 px. Obtido: 2 px.

**M2. Opção do seletor sem anel de foco (30).**
1. Com teclado externo, abra o seletor de cliente e percorra com Tab.
- Esperado: foco visível. Obtido: o estilo não muda ao receber foco (`picker-sheet.tsx:69`).

**M3. Repetir depois de demora pode duplicar a OS.** O POST não é idempotente e o `fetch` não
tem tempo limite. Por leitura de código; não reproduzido.

### Baixa

**B1.** "Cadastrar veículo" sai da aba e o formulário se perde (relatado pela ORLA, não testado).

## Processo

A F28 segue sem aprovação registrada (`F28-prototipo-os.md`, seção 11), contra a premissa 1.

## Comandos

Com `apps/mobile/src/qa/qa-f42.local.json` e banco vazio antes de cada arquivo:

```
npm test -- src/qa/f42-screens --verbose   -> 8 passed, 8 total
npm test -- src/qa/f42-qa --verbose        -> 16 passed, 16 total (4 são it.failing: A1 x2, M1, M2)
npm test -- --testPathIgnorePatterns=real-api --testPathIgnorePatterns=node_modules
                                           -> 131 suites, 1119 passed
npm run lint                               -> 0 errors, 21 warnings
npm run typecheck                          -> sem erros
```

## Não coberto

Android, VoiceOver, TalkBack, teclado físico, novas capturas no simulador (valem as do ESQUADRO,
o código não mudou), teclado aberto sobre os botões em N12, suítes reais da F35 e F36.
