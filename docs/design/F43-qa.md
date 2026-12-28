# F43: QA do front mobile de Financeiro (CRIVO, 2026-12-28, terceira rodada)

A aprovação final é da pessoa responsável. **Ainda não está aprovada**: 25 critérios passaram, 4 têm parte não verificada (3, 18, 23, 28), nenhum falhou.
A rodada anterior está no histórico do git deste arquivo.

## Como foi verificado

- iPhone 17 (simulador), iOS 26.5, Expo Go.
- API Java e MySQL 8.4 em contêineres locais (22 migrations), dados fictícios, removidos ao fim.
- Testes `real-api`: telas do app em Jest (autenticação e navegação simuladas) chamando a API real por HTTP. Não são E2E em aparelho.
- No simulador, as telas foram abertas por link e por um atalho temporário de código, revertido antes do commit. Nada foi tocado nem rolado à mão.
- Leitor de tela: só nomes, papéis e chamadas de anúncio nos testes. **VoiceOver não roda no simulador.**

## Critérios US-FIN-FRONT

`crivo`, `qa` e `real` são os arquivos `apps/mobile/src/qa/f43-crivo-real-api`, `f43-qa-real-api` e `f43-real-api`.

| # | Critério | Resultado | Evidência | Não verificado |
|---|---|---|---|---|
| 1 | Lista de parcelas | Passou | `real` (lista em aberto); captura `parcelas.png` | |
| 2 | Quatro status | Passou | `qa` (quatro status em texto); captura `parcelas.png` | |
| 3 | Selo Atrasada | Não verificado em parte | Captura: cor primária, ícone e texto "Atrasada"; `parcel-status-badge.test.tsx` | VoiceOver |
| 4 | Filtro ATRASADO | Passou | `real`: `GET /parcelas?status=ATRASADO&page=0&size=20` | |
| 5 | Pagamento integral | Passou | `qa` (toque duplo termina em Paga) | |
| 6 | Parcial e depois integral | Passou | `qa` (Pendente, Parcial, Paga) | |
| 7 | Formas de pagamento | Passou | `qa` (quatro opções, uma marcada); captura `fonte-ampliada-pagamento.png` | |
| 8 | Validação do pagamento | Passou | `qa` (`''`, `0`, `-10`, `abc`, data futura) | Foco no aparelho |
| 9 | 422 acima do saldo | Passou | `real` (mensagem "excede o saldo") | |
| 10 | Envio único | Passou | `qa`: toque duplo gera um POST; resposta perdida grava um pagamento | Toque manual |
| 11 | Lançamentos por período | Passou | `real` e `crivo`; captura `lancamentos.png` | |
| 12 | Filtro por tipo | Passou | `crivo`: filtro no servidor em várias páginas e junto com o período | |
| 13 | Origem do lançamento automático | Passou | `crivo`: parcela de origem, sem editar nem excluir; captura `detalhe-pagamento.png` | |
| 14 | Período invertido | Passou | `real` (mensagem, lista intacta) | |
| 15 | Lançamento manual | Passou | `crivo`: um POST, sem vínculo com OS ou pagamento; 401 não grava; reenvio não duplica | |
| 16 | Validação do lançamento manual | Passou | `crivo`: 4 campos, 5 valores inválidos sem chamada, 12 recusas 400 do servidor | |
| 17 | Estados vazios | Passou | `qa` (período vazio com atalho; em aberto vazio com link para Pagas) | Captura nesta rodada |
| 18 | Carregando | Não verificado em parte | `qa` (anuncia o carregamento); `entries-section.test.tsx` (anuncia na troca de filtro) | VoiceOver |
| 19 | Erro de conexão | Passou | `qa` e `crivo` (API fora: nova tentativa, sem lista antiga); captura `erro-rede.png` | VoiceOver |
| 20 | Erros tipados | Passou | 422 e 401 na API real; 409 em `payment-form.test.tsx` | 409 na API real |
| 21 | Sessão expirada | Passou | `real`, `qa`, `crivo` (401); captura `sessao-expirada.png` | |
| 22 | Aba Financeiro | Passou | Captura: habilitada e rotulada; altura mínima 62 (`size.tabBar`) | |
| 23 | Acessibilidade | Não verificado em parte | Papéis e nomes nos testes; fonte ampliada e máxima no simulador | VoiceOver, teclado externo, foco visível, ordem de foco, Android |
| 24 | Componentes base | Passou | Telas usam `components/ui` | |
| 25 | Camadas ADR-011 | Passou | Lint sem erro; busca de `fetch`, hex e `fontSize` numérico sem achado no Financeiro | |
| 26 | i18n e Intl | Passou | Busca de texto fixo em `components/financeiro` sem achado; `f43-spec.test.mjs` | |
| 27 | Sem armazenar nem logar | Passou | Sem `AsyncStorage`, `SecureStore` ou `console` no Financeiro; `crivo` (console sem descrição); log da API sem descrição, senha, cliente ou JWT | |
| 28 | Paridade com a F29 | Não verificado em parte | Pares abaixo e `F43-comparacao-f29.md` | F29 sem aprovação; itens A sem aceite; FR3 e FR7 não existem no app; Android |
| 29 | Testes de componente | Passou | 208 suítes, 1775 testes | `use-focus-on-mount.ts` sem teste próprio |

## Achados

### QA-12 (Baixa): título cortado ao mudar o tamanho do texto com o app aberto

1. Abrir Financeiro.
2. Sem fechar o app: `xcrun simctl ui <udid> content_size accessibility-large`.
3. Reabrir a tela Financeiro.

Esperado: título inteiro. Obtido: "Financeiro" cortado na metade (`fonte-troca-com-app-aberto.png`). Fechando e abrindo o app, o título aparece inteiro. O campo de valor do pagamento e os de período também só ampliam o exemplo depois de reabrir.
Causa não determinada. Não testado em aparelho nem em telas fora do Financeiro.

<img src="F43-capturas-qa/rodada-3/fonte-troca-com-app-aberto.png" width="260">

### QA-13 (Baixa): contraste do exemplo abaixo de AA em campo vazio com erro

Vem de antes da F43 (D22 da F42). Os formulários do Financeiro usam `detailedError`, que aplica o fundo de erro.

1. Abrir Novo lançamento.
2. Tocar em "Salvar lançamento" com os campos vazios.
3. Medir o texto de exemplo sobre o fundo de erro.

Esperado: 4,5:1 ou mais. Obtido: 4,46:1. Evidência: `theme/tokens.test.ts:52` (`it.failing`) e leitura de `text-field.tsx:109`; não capturado na tela.

### Situação dos achados anteriores

| Achado | Situação |
|---|---|
| QA-02 lançamento manual, QA-03 filtro por tipo | Corrigidos, verificados na API real |
| QA-07 lista antiga na troca de filtro | Corrigido, verificado com a API fora |
| QA-08 cortes com fonte grande | Não reproduzido; os chips rolam na horizontal |
| QA-09 palavras quebradas | Não reproduzido em parcelas, lançamentos, pagamento e novo lançamento |
| QA-10 título truncado | Não reproduzido com o app reaberto; ver QA-12 |
| QA-11 vazio inicial sem anúncio | Coberto por teste; VoiceOver não verificado |

Com a fonte máxima, a barra de abas passa a duas linhas, com os cinco rótulos legíveis.

<img src="F43-capturas-qa/rodada-3/fonte-maxima-parcelas.png" width="260"> <img src="F43-capturas-qa/rodada-3/fonte-maxima-novo-lancamento.png" width="260"> <img src="F43-capturas-qa/rodada-3/fonte-ampliada-pagamento.png" width="260">

No pagamento com fonte ampliada, data e botão de registrar ficam abaixo da dobra, dentro da rolagem (lido no código, não rolado).

## App ao lado do frame

Demais estados: `F43-comparacao-f29.md`.

| Frame F29 | App nesta rodada | Diferenças vistas |
|---|---|---|
| <img src="f43-capturas/fp1.png" width="260"> | <img src="F43-capturas-qa/rodada-3/parcelas.png" width="260"> | Cinco filtros contra dois; contador sem "em aberto"; selo sem caixa alta; aba ativa branca, não coral |
| <img src="f43-capturas/fl1.png" width="260"> | <img src="F43-capturas-qa/rodada-3/lancamentos.png" width="260"> | Filtro por tipo sem frame; cartão maior |
| <img src="f43-capturas/fd1.png" width="260"> | <img src="F43-capturas-qa/rodada-3/detalhe-pagamento.png" width="260"> | Botão "Abrir ordem de serviço 0001" contra "Abrir OS #0212"; espaço maior entre cartões |
| <img src="f43-capturas/fl4.png" width="260"> | <img src="F43-capturas-qa/rodada-3/erro-rede.png" width="260"> | Ícone diferente; filtro por tipo sem frame |

## Execução

| Comando (na raiz do projeto) | Saída |
|---|---|
| `apps/api/mvnw -f apps/api/pom.xml -B verify` | `Tests run: 1128, Failures: 0, Errors: 0, Skipped: 0` (integração), `BUILD SUCCESS` |
| `npm --prefix apps/mobile test -- --testPathIgnorePatterns=real-api --silent` | `Test Suites: 208 passed`, `Tests: 1775 passed`; aviso de worker que não encerrou |
| `f43-real-api`, `f43-qa-real-api`, `f43-crivo-real-api` | 8/8, 17/17, 28/28 |
| `npm --prefix apps/mobile run typecheck` | sem erro |
| `npm --prefix apps/mobile run lint` | 0 erros, 50 avisos |
| `npm --prefix apps/mobile run format:check` | `All matched files use Prettier code style!` |
| `node --test docs/design/f43-spec.test.mjs docs/design/f43-divergencias.test.mjs docs/design/f43-comparacao.test.mjs` | `tests 20, pass 20, fail 0` |

Os testes `real-api` só rodam com um `qa-f43.local.json` (ignorado pelo git) e a carga de dados descrita no topo de cada arquivo; o CI não os executa.

## Riscos e pendências

- F29 sem aprovação; decisões D1 a D3 e o destino do F54 são da pessoa.
- LGPD: base legal e retenção de `financeiro.descricao` estão como "assumido, confirmar"; o texto livre pode citar pessoas e não há rotina de apagamento.
- A especificação ainda diz que o F54 não está na branch.
- Sem cobertura: VoiceOver, teclado externo, Android, aparelho físico, toque manual.
