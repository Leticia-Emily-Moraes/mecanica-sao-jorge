# F47 — QA da aba Início na tab bar

Data: 25/12/2026. iPhone 17 Pro (iOS 26.5, Expo Go), API e MySQL descartáveis, dados fictícios. Os toques foram disparados pelo inspetor do Metro (`onPress`), não por toque físico.

## Veredito

Não liberar ainda: falta a aprovação do nó 277:5053 (A1) e há um rótulo cortado (A2).

## Correções (ORLA, 25/12/2026)

O veredito e a tabela abaixo descrevem o estado anterior a estas correções; a reavaliação é do CRIVO.

| Achado | Situação | Verificação |
| --- | --- | --- |
| A1 aprovação | **Aberto**, depende da pessoa | — |
| A2 rótulo cortado | Corrigido: a barra é remontada quando a fonte muda | iPhone 17 Pro (iOS 26.5): reproduzido antes, "Início" inteiro depois (captura 09) |
| A3 token vencido | Corrigido para `exp` vencido ao abrir o app | iPhone 17 Pro: token vencido fictício abre o Login com aviso (captura 10); teste nas 4 rotas |
| A4 histórico | Corrigido: no máximo Início e aba atual | iPhone 17 Pro, `onPress` pelo inspetor; teste. Voltar do Android não executado |
| A5 convenções | Lint e `CHANGELOG.md` corrigidos; commits em inglês mantidos (não reescrevo histórico) | Lint: 20 avisos, nenhum nos arquivos da F47 |

Continua aberto:

- Token rejeitado pela API com `exp` válido (revogado, usuário inativo, assinatura) ainda mostra o Início até a primeira chamada responder 401. Não há rota de conferência de sessão na API.
- Sessão que vence com o app já aberto só é percebida na próxima chamada ou abertura.
- Fora da barra: com a fonte trocada em execução, o texto do estado vazio do Início continua cortado (captura 09). O conteúdo do Início não foi alterado.

![Fonte trocada, corrigido](F47-capturas/09-fonte-trocada-corrigido.png) ![Sessão vencida](F47-capturas/10-sessao-vencida-login.png)

Depois das correções: `test` (sem `real-api`) 155 suítes e 1318 testes passando; `typecheck` sem erros; `lint` 0 erros e 20 avisos; `format:check` sem pendências.

## Critérios

| US-INI-NAV | Resultado | Evidência |
| --- | --- | --- |
| 01 entrada | Passou | Login e reabertura caem no Início, 5 abas na ordem, só Início selecionado; captura 01 e teste |
| 02 Clientes → Início | Passou | App e teste |
| 03 Financeiro indisponível | Parcial | Não navega e não muda a seleção; rótulo "indisponível nesta versão" e estado desativado. Anúncio não ouvido no VoiceOver |
| 04 telas internas | Passou | Nova OS, OS, novo cliente, cliente, veículo, novo serviço, nova peça e Perfil sem barra; captura 06. Histórico de estoque coberto só por teste |
| 05 sem token válido | Parcial | Sem token: vai ao login (teste). Token vencido: abre o Início com a barra (A3) |
| 06 leitor de tela e teclado | Parcial | Nome, papel `tab`, seleção e anel de foco nos testes. VoiceOver, TalkBack e teclado não executados |
| 07 320pt e fonte 200% | Parcial | Largura 320 simulada, fonte `accessibility-large` (~214%): 5 rótulos inteiros em abertura fria, alvos de ao menos 60x58pt; captura 07. Falha ao trocar a fonte com o app aberto (A2) |
| 08 toque na aba atual | Passou | Histórico não cresce; teste |
| 09 voltar após login | Passou (iOS) | `canGoBack=false` e teste. Android não executado |
| 10 textos por i18n | Passou | Rótulos e anúncios saem de `t()` |
| 11 Início → Ordens | Passou | Captura 02 e teste |
| 12 Início → Catálogo | Passou | Captura 04 e teste |
| 13 API fora | Parcial | Erro com "Tentar novamente" e barra usável; captura 05. Anúncio verificado só por espião do Jest |

## Achados

### A1 — Alta (processo): aprovação do nó 277:5053 pendente

1. Abrir `docs/design/figma.md`, tabela de aprovação da F47.
2. Esperado: aprovação registrada antes da implementação (ADR-056).
3. Obtido: "Pendente". A pessoa aprovadora precisa decidir também: branco no lugar do coral (D-17), Financeiro a 50% de opacidade e destaque em qualquer aba selecionada.

### A2 — Média: "Início" cortado ao trocar a fonte com o app aberto

1. Abrir o app no Início com fonte padrão.
2. Sem fechar o app, mudar o texto do iOS para `accessibility-large`.
3. Esperado: rótulo "Início" inteiro. Obtido: só "Iní", cortado (captura 08).

Fechar e reabrir corrige. O título "Em breve", fora da barra, corta do mesmo jeito; a causa provável é o React Native não remedir o texto (suposição).

### A3 — Média: token vencido ainda mostra Início e a barra

1. Deixar no aparelho um token que a API rejeita.
2. Abrir o app.
3. Esperado (US-INI-NAV-05): login. Obtido: Início com a barra; o login só aparece ao abrir uma aba que chama a API (401).

A restauração da sessão só confere se há token (comportamento da F30, anterior à F47).

### A4 — Baixa: trocar de aba acumula histórico

1. Tocar Ordens, Clientes, Início, Catálogo.
2. Obtido: histórico `inicio, ordens-servico, clientes, inicio, catalogo`. No Android o voltar deve percorrer as abas (não testado). Nenhum critério cobre.

### A5 — Baixa: convenções

Aviso de lint em `apps/mobile/src/hooks/use-menu-tabs.ts:20`; commits `1ed7910` e `b1f9480` em inglês; `CHANGELOG.md` sem a F47.

## Paridade com o Figma

**Lado a lado não produzido**: não há PNG do frame 276:4987 no repositório nem ferramenta do Figma nesta etapa. A comparação foi só contra os números de `F47-especificacao-tab-bar-5-itens.md`: ordem, rótulos, destaque e seleção em branco conferem a olho; o Financeiro esmaecido diverge do frame por decisão da especificação.

2026-12-25 (ESQUADRO): o lado a lado foi produzido e está em `F47-paridade-tab-bar.md`.

## Reavaliação do CRIVO (25/12/2026, após as correções)

Substitui o veredito e a tabela de critérios acima. Só Jest e leitura das capturas existentes: não rodei simulador, API nem `real-api`.

**Veredito: não liberar.** A aprovação do nó 277:5053 segue pendente e faltam as verificações manuais.

| US-INI-NAV | Resultado |
| --- | --- |
| 01, 02, 04, 08, 09, 10, 11, 12 | Passou (Jest) |
| 03, 06, 13 | Parcial: leitor de tela e teclado não operados |
| 05 | Parcial: token com `exp` válido e recusado pela API mostra o Início até o primeiro 401 |
| 07 | Parcial: sem prova em 320pt |

Achados desta rodada:

- **Baixa, evidência:** a captura 07, descrita como 320 simulado, mostra a barra ocupando os 402pt do iPhone 17 Pro. Não serve de prova para 320pt.
- **Baixa:** dois `onPress` em Ordens antes de a tela redesenhar empilham duas telas (o voltar fica em `/ordens-servico`). Reproduzido só em teste sintético, não em aparelho.
  1. No Início, disparar dois toques em Ordens dentro do mesmo `act`.
  2. Voltar uma vez. Esperado: `/inicio`. Obtido: `/ordens-servico`.
- **Baixa:** na captura 07 o destaque do Início encosta no topo da barra em duas linhas.
- **Média, paridade:** os ícones diferem dos vetores do frame (ex.: casa com chaminé). Pela regra do projeto, é divergência.

```
npm --prefix apps/mobile test -- --silent --testPathIgnorePatterns=/node_modules/ --testPathIgnorePatterns=real-api
Test Suites: 155 passed, 155 total
Tests:       1334 passed, 1334 total

npm --prefix apps/mobile test -- menu-routing --verbose --silent
Tests:       43 passed, 43 total

npm --prefix apps/mobile run typecheck      (sem erros)
npm --prefix apps/mobile run lint           0 errors, 20 warnings
npm --prefix apps/mobile run format:check   All matched files use Prettier code style!
```

## Capturas

| Frame 276:4987 | App |
| --- | --- |
| Indisponível | ![Início](F47-capturas/01-inicio.png) |
| Indisponível | ![Ordens](F47-capturas/02-ordens.png) |
| Indisponível | ![Clientes](F47-capturas/03-clientes.png) |
| Indisponível | ![Catálogo](F47-capturas/04-catalogo.png) |

Estados: ![Erro em Ordens](F47-capturas/05-erro-ordens.png) ![Tela interna sem barra](F47-capturas/06-interna-os-detalhe.png) ![320 simulado](F47-capturas/07-320-simulado-fonte-ampliada.png) ![Rótulo cortado](F47-capturas/08-defeito-rotulo-cortado.png)

## Comandos e saída

```
npm --prefix apps/mobile test -- --silent --testPathIgnorePatterns=/node_modules/ --testPathIgnorePatterns=real-api
Test Suites: 154 passed, 154 total
Tests:       1302 passed, 1302 total

npm --prefix apps/mobile test -- menu-routing --verbose --silent
Test Suites: 1 passed, 1 total
Tests:       25 passed, 25 total

npm --prefix apps/mobile run typecheck
tsc --noEmit   (sem erros)

npm --prefix apps/mobile run lint
✖ 21 problems (0 errors, 21 warnings)

npm --prefix apps/mobile run format:check
All matched files use Prettier code style!
```

## Sem cobertura

Testes `real-api`, Android, aparelho físico, aparelho real de 320pt, VoiceOver, TalkBack, teclado externo e E2E automatizado em aparelho (o repositório não tem).

## Dado pessoal

A F47 não coleta dado novo e o diff não adiciona log. O prazo de retenção de cliente, veículo e OS segue como proposta não aprovada em `docs/security/lgpd-registro-dados-pessoais.md`.

## Correções da revisão humana (ORLA, 25/12/2026, após as 17:20)

A reavaliação é do CRIVO. Verificação no iPhone 17 Pro (402pt, iOS 26.5, simulador, Expo Go), com toques disparados pelo inspetor do Metro (`onPress`). Nada em Android ou aparelho físico.

| Item da revisão | Situação | Verificação |
| --- | --- | --- |
| Aprovação da `277:5053` | **Aberto**, depende da pessoa | `figma.md` segue Pendente |
| Critério 5, token recusado (401) | Corrigido: a abertura confere a sessão em `GET /servicos?size=1` e só o 401 a encerra | Jest nas 4 rotas; sem rede, 500 e tempo esgotado mantêm a sessão. Simulador: usuário desativado, reabertura por deep link em `/clientes` abre o Login com aviso (captura 16) |
| Toque duplo na aba | Corrigido: a barra ignora o segundo toque até a rota mudar | Só Jest (mesma aba e duas abas) |
| Ícones | Trocados pelos vetores do frame (`react-native-svg`) | Capturas 11 a 14 |
| Destaque no topo em duas linhas | Corrigido: recuo de `spacing.xs` | Jest e captura 15 |
| Critério 7, 320 e fonte 200% | **Parcial** | Captura 15: 402pt, fonte `accessibility-large`, abertura fria, 5 rótulos inteiros. **320pt não provado** |
| Critérios 3, 6 e 13, leitor de tela e teclado | **Aberto** | Não executados: o VoiceOver não roda no simulador e não há Android nem aparelho |

Capturas: ![Início](F47-capturas/11-inicio-vetores.png) ![Ordens](F47-capturas/12-ordens-vetores.png) ![Clientes](F47-capturas/13-clientes-vetores.png) ![Catálogo](F47-capturas/14-catalogo-vetores.png) ![Fonte ampliada](F47-capturas/15-inicio-fonte-214.png) ![Token recusado](F47-capturas/16-retomada-token-recusado.png)

A sessão que vence ou é revogada com o app aberto só é percebida na próxima chamada. Com rede lenta, a abertura fica em carregando por até 5 s.

Depois destas correções: `test` (sem `real-api`) 157 suítes e 1361 testes passando; `typecheck` sem erros; `lint` 0 erros e 20 avisos; `format:check` sem pendências.

## Roteiro em aparelho (pedido na revisão humana de 25/12)

Preparado por ESQUADRO. **Nada abaixo foi executado.** Preencher aparelho e sistema junto com cada resultado.

| Crit. | Meio | Passos | Esperado | Aparelho | Sistema | Resultado |
|---|---|---|---|---|---|---|
| 3 | VoiceOver | focar Financeiro e ativar | "Financeiro, indisponível nesta versão", desativado; não navega; seleção igual | | | Não executado |
| 3 | TalkBack | idem | idem | | | Não executado |
| 6 | VoiceOver | percorrer os 5 itens | nome, aba, selecionada só na atual | | | Não executado |
| 6 | TalkBack | idem | idem | | | Não executado |
| 6 | Teclado externo | Tab ou setas pelos 5 itens, Enter | foco visível; seleção visível sem depender de cor; sem armadilha | | | Não executado |
| 7 | 320 de largura, fonte 200% | abrir as 4 telas | 5 rótulos sem corte, alvos de ao menos 44 × 44, destaque fora do topo | | | Não executado |
| 13 | VoiceOver | desligar a API, abrir Ordens e Catálogo | erro falado; "Tentar novamente" alcançável; barra usável | | | Não executado |
| 13 | TalkBack | idem | idem | | | Não executado |

A redação de "aba", "selecionada" e "desativado" varia entre os leitores. **No iOS, a palavra "aba" não deve ser ouvida** (achado Q1 abaixo).

## Reavaliação do CRIVO no simulador (25/12/2026, após a revisão humana)

Substitui o veredito e a tabela de critérios anteriores. iPhone 17 (402pt, iOS 26.5, simulador, Expo Go), API e MySQL descartáveis, dados fictícios. Toques disparados pelo inspetor do Metro (`onPress`), não por toque físico. Nada em Android, aparelho físico, VoiceOver, TalkBack ou teclado externo.

**Veredito: não liberar.** O critério 06 falha no iOS, a aprovação da `277:5053` segue pendente e faltam as verificações manuais.

| US-INI-NAV | Resultado | Evidência |
| --- | --- | --- |
| 01 entrada | Passou | Login cai no Início, 5 abas na ordem, só Início selecionado |
| 02 Clientes → Início | Passou | App |
| 03 Financeiro indisponível | Parcial | Rótulo "indisponível nesta versão", traço nativo de desativado (`0x100`), seleção igual. Anúncio não ouvido |
| 04 telas internas | Passou | Perfil, Nova OS, OS, novo cliente, cliente, veículo, novo serviço e nova peça sem barra |
| 05 sem token válido | Passou | Usuário desativado: deep link a frio em `/inicio`, `/ordens-servico` e `/catalogo` abre o Login sem barra. API fora mantém a sessão. Contrato 4/4 |
| 06 leitor de tela e teclado | **Falhou (iOS)** | Q1. Teclado não operado |
| 07 320pt e fonte 200% | Parcial | Barra limitada a 320 numa tela de 402pt, fonte ~214%: 5 rótulos inteiros, alvos de ao menos 54,7 de altura e 84 de largura, destaque afastado do topo (captura 17). Sem aparelho de 320pt |
| 08 toque na aba atual | Passou | Toque duplo em Ordens e em Clientes deixa só `inicio` e a aba |
| 09 voltar após login | Passou (iOS) | Histórico sem a tela de login |
| 10 textos por i18n | Passou | Rótulos e anúncios saem de `t()` |
| 11 Início → Ordens | Passou | App |
| 12 Início → Catálogo | Passou | App |
| 13 API fora | Parcial | Erro com "Tentar novamente" em Ordens, Catálogo (captura 18) e Clientes; barra usável; repetição recarrega Ordens. Anúncio não ouvido |

![320 simulado](F47-capturas/17-320-simulado-fonte-214.png) ![Erro no Catálogo](F47-capturas/18-erro-catalogo.png)

### Q1 — Alta: no iOS as abas não têm papel de aba

1. Abrir o app no simulador, numa tela com a barra.
2. Anexar o `lldb` ao Expo Go e listar `accessibilityLabel` e `accessibilityTraits` das views acessíveis.
3. Esperado (US-INI-NAV-06): cada item informa nome e papel de aba.
4. Obtido: Início, Clientes e Catálogo com `traits=0x0`; Ordens (selecionada) `0x8`; Financeiro `0x100`; todos com `value=(null)`. Os botões da mesma tela ("Nova OS", "Perfil") têm `0x1`.

Causa lida no React Native 0.81.5 (New Architecture): `accessibilityPropsConversions.h` só converte `tabbar`, e `RCTViewComponentView.mm` só acrescenta texto para `checkbox` e `radio`. `accessibilityRole="tab"` é descartado no iOS; no Android o código define a descrição de papel (`ReactAccessibilityDelegate.java`, não executado). Os testes em Jest passam porque conferem só a propriedade. A `main` já usava o mesmo papel. A correção precisa ser validada no VoiceOver.

### Outros achados

- **Baixa, fora da barra:** fonte trocada com o app aberto corta o texto do estado vazio do Início.
- **Baixa, F42:** dois `it.failing` de `f42-qa-real-api.test.tsx` agora passam, e a suíte com API acusa 2 falhas. Não alterados.
- **Baixa, observação:** deep link a frio em `/clientes` abre sem o Início no histórico; o voltar do Android não foi testado.

### Comandos e saída

Antes do teste de contrato novo:

```
npm --prefix apps/mobile test -- --silent --testPathIgnorePatterns=/node_modules/ --testPathIgnorePatterns=real-api
Test Suites: 157 passed, 157 total
Tests:       1361 passed, 1361 total
```

Com a API real:

```
F35    34/34 (33 com massa; "lista vazia" em banco vazio)
F36    34/34 serviços e 34/34 telas
F42    telas 8/8; critérios 14 passed, 2 "failed" (it.failing que passam)
F55    13/13
npm --prefix apps/mobile test -- f47-contrato-sessao --verbose
Tests:       4 passed, 4 total
```

Depois do teste novo: `typecheck` sem erros, `lint` 0 erros e 20 avisos, `format:check` sem pendências. O teste de contrato só roda com `QA_F47_API`, `QA_F47_EMAIL`, `QA_F47_SENHA` e `QA_F47_TOKEN_INATIVO`; sem eles é pulado.

## Revisão humana das 20:06 (ORLA, 25/12/2026)

Verificação só no iPhone 17 (simulador, 402 × 874 pt, iOS 26.5, Expo Go, Metro 8082). Não havia aparelho físico (`devicectl` listou só simulados) nem `adb` ou `emulator` no PATH.

### Papel de aba no iOS (achado Q1)

A opção A sozinha não bastou: o contêiner recebia o traço `tabbar` (`0x8000`), mas com `subviews=0`, porque o Fabric montava os itens como irmãos dele. Com `collapsable={false}`, a leitura por `lldb` deu:

| Elemento | Traços | Tamanho (pt) |
|---|---|---|
| Contêiner (`element=0`, `subviews=10`) | `0x8000` barra de abas | 402 × 62 |
| Início (atual) | `0x8` selecionado | 76,3 × 58 |
| Ordens, Clientes, Catálogo | `0x0` | ao menos 76,3 × 58 |
| Financeiro, indisponível nesta versão | `0x100` desativado | 76,3 × 58 |

Isso prova a estrutura nativa, **não o que o VoiceOver fala**. Se em aparelho ele não disser "aba", vale a opção B (especificação 12.1).

### Pontos da revisão

| Ponto | Aparelho e sistema | Resultado |
|---|---|---|
| 3, Financeiro com VoiceOver e TalkBack | nenhum | **Não executado**. Traço de desativado conferido no simulador |
| 6, VoiceOver, TalkBack e teclado externo | nenhum | **Não executado**. Estrutura nativa do iOS corrigida (acima) |
| 7, 320 pt com fonte em 200% | nenhum | **Não executado**. Nenhum simulador listado tem 320 pt |
| 9, voltar no Android e deep link a frio em `/clientes` | nenhum Android | **Não executado**. Jest: a frio em `/clientes` com sessão, não há Login no histórico |
| 13, anúncio do erro com a API fora | nenhum | **Não executado**. No simulador, a API não respondeu e Ordens, Clientes e Catálogo mostraram o erro com "Tentar novamente" e a barra (capturas 20 a 22). Não toquei no botão |

Sobre o achado B3: aberto a frio em `/clientes`, o Início não está no histórico; no Android o voltar deve sair do app (suposição, não executado).

### Capturas

![Início](F47-capturas/19-inicio-tabbar-ios.png) ![Ordens](F47-capturas/20-ordens-tabbar-ios.png) ![Clientes](F47-capturas/21-clientes-tabbar-ios.png) ![Catálogo](F47-capturas/22-catalogo-tabbar-ios.png)

### Comandos e saída

```
npm --prefix apps/mobile test -- --silent --testPathIgnorePatterns=/node_modules/ --testPathIgnorePatterns=real-api
Test Suites: 157 passed, 157 total
Tests:       1364 passed, 1364 total

npm --prefix apps/mobile run typecheck      (sem erros)
npm --prefix apps/mobile run lint           0 errors, 20 warnings
npm --prefix apps/mobile run format:check   All matched files use Prettier code style!
```

Sem cobertura: testes `real-api` (não rodados nesta passagem), Android, aparelho físico, 320 pt, leitores de tela e teclado externo.

### Padrão de commit

Os commits desta passagem são frases no imperativo, em português, sem prefixo, corpo ou coautoria (padrão da casa). Diverge do Conventional Commits do guia e da tarefa 13. O histórico não foi reescrito.

### Fora do escopo, para decisão

`segmented-control.tsx` usa `tablist` e `tab` (seções do Catálogo): pela mesma causa, o papel deve se perder no iOS. Não conferido nem alterado.

## Reavaliação final do CRIVO (25/12/2026, após a barra nativa no iOS)

**Veredito: não aprovar ainda.** A aprovação da barra 277:5053 segue pendente e nada foi validado em aparelho.

Ambiente: iPhone 17 (simulador, 402 pt, iOS 26.5, Expo Go, Metro 8085), API local na 8097 com token de 2 minutos e dados fictícios. Os toques foram disparados pelo inspetor do Metro (chamada do `onPress`), não por dedo nem por leitor de tela.

### Critérios

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| 1 | Início com 5 itens após login ou retomada | Passou | Simulador e Jest |
| 2 | De Clientes para Início | Passou | Histórico `[inicio]`, só Início selecionado |
| 3 | Financeiro indisponível | Parcial | Sem `onPress`, seleção não muda; anúncio não ouvido |
| 4 | Telas internas sem barra | Passou | Nova OS, detalhe de OS, cliente novo e existente, serviço novo, peça nova e Perfil sem barra |
| 5 | Sem token válido vai ao Login | Parcial | Passa na abertura e sem token; falha com o app aberto (C1) |
| 6 | Leitor de tela e teclado | Parcial | Traços nativos lidos pela ORLA; VoiceOver, TalkBack e teclado não executados |
| 7 | 320 pt e fonte 200% | Parcial | Só simulação; sem largura real de 320 pt |
| 8 | Tocar na aba atual | Passou | Histórico inalterado |
| 9 | Voltar após o login | Parcial | Sem Login no histórico (iOS e Jest); Android não executado |
| 10 | Textos por chave de i18n | Passou | Código e Jest |
| 11 | Início para Ordens | Passou | Lista de OS, só Ordens selecionada |
| 12 | Início para Catálogo | Passou | Catálogo F36, só Catálogo selecionado |
| 13 | API fora do ar | Parcial | Erro, "Tentar novamente" e barra em Ordens e Catálogo; anúncio não ouvido |

No 13, o botão "Tentar novamente" foi acionado só no Catálogo; Ordens recarregou ao ser reaberta. A recarga pelo botão em Ordens está coberta em Jest.

### C1 — Baixa: token vencido com o app aberto ainda abre o Início

1. Entrar no app e esperar o token vencer, sem fechar.
2. Abrir o deep link `/inicio`.

Esperado: Login, sem barra. Obtido: Início com a barra (estado `autenticado`, token vencido havia 116 s). Ao tocar em Ordens, a API responde 401 e o app vai ao Login. Nenhum dado é exibido, porque o Início ainda é o "Em breve". A checagem de validade roda só na inicialização (`hooks/use-auth.tsx`).

### Comandos e saída

```
npm --prefix apps/mobile test -- --silent --testPathIgnorePatterns=/node_modules/ --testPathIgnorePatterns=real-api
Test Suites: 157 passed, 157 total
Tests:       1364 passed, 1364 total

npm --prefix apps/mobile test -- menu-routing menu-tab-bar tab-bar-item use-menu-tabs use-auth session-check token-expiry --verbose --silent --testPathIgnorePatterns=real-api
8 suítes, 156 testes passaram

npm --prefix apps/mobile run typecheck      (sem erros)
npm --prefix apps/mobile run lint           0 errors, 20 warnings, nenhum em arquivo da F47
npm --prefix apps/mobile run format:check   sem pendências
```

Contra a API real, uma suíte por vez e com banco limpo: `qa/f36-real-api` 34/34, `qa/f36-screens` 34/34, `qa/f42-screens` 8/8 e `qa/f42-qa` 16/16. Em banco compartilhado e sujo, `f36` e `f42` falham por acúmulo de dados.

Paridade com o frame 276:4987: ordem, rótulos, ícones e destaque conferem; a diferença visível é o Financeiro esmaecido (D1).

Sem cobertura: aparelho físico, Android, 320 pt, leitores de tela, teclado externo e as suítes `f35`, `f55` e `f47-contrato-sessao` (exigem variáveis de ambiente não usadas nesta passagem).

### Capturas

![Ordens com a API parada](F47-capturas/23-crivo-api-parada-ordens.png) ![Catálogo com a API parada](F47-capturas/24-crivo-api-parada-catalogo.png) ![Deep link sem sessão](F47-capturas/25-crivo-link-sem-sessao.png)
