# F43 · Financeiro no app: especificação das telas

Autoria: ESQUADRO, 2026-12-26. Base: branch `feat/f43-front-mobile-de-financeiro`, commit `21e6020`. Conferida contra o código implementado em `3a3bb10` (mesmo dia); o que mudou está na seção 0.1.

## 0. Situação de partida

- O F29 não está aprovado no repositório: `F29-prototipo-financeiro.md` diz "AGUARDANDO APROVAÇÃO" e `F29-qa.md` diz "não aprovar". O pedido da F43 o trata como aprovado. Falta o registro da aprovação (ADR-007); a tarefa 1 fica aberta.
- `POST /api/v1/financeiro` não existe nesta branch: só há os DTOs `LancamentoManualRequest` e `LancamentoResponse`. O lançamento manual (critério 15, tarefa 12) não pode ser ligado à API.
- A API não filtra lançamentos por tipo (critério 12).
- O F54 não está nesta branch nem na `main` (`origin/feat/f54-inicio-secao-pagamentos-pendentes`, `fd04c2c`). Superado: o código do F54 já está na branch; o destino dele segue por decidir.

### 0.1 Conferência com a implementação (`3a3bb10`)

- Feito no app: aba Financeiro, Parcelas, Registrar pagamento, Lançamentos por período, detalhe, os quatro tokens e tons de selo.
- Não feito: rota `lancamentos/novo`, botão "Novo lançamento", textos `fin.manual.*` e `fin.lancamentos.registrado` (V4); filtro por tipo e seus textos (V3).
- Comparação visual: só os estados preenchidos de FR1 e FL1 contra `F43-capturas-app/`, além de FP1. Os demais estados não foram comparados lado a lado, e Android não foi verificado. A paridade (critério 28) segue aberta.
- A seção 4 em diante continua sendo o alvo; onde o app difere, vale a tabela da seção 9 (V19 a V24).

### 0.2 Comparação com o F29 (`63fd3c3`)

A lista atual de divergências, tela a tela, está em `F43-divergencias-f29.md` e prevalece sobre 0.1. Mudou desde então: a barra de abas com cinco itens já está na branch (V13 superada) e o `POST`, o filtro `tipo` e a parcela no detalhe seguem bloqueados no contrato. A revisão humana pede ícone de marcação na forma de pagamento (complementa V22).

### 0.3 Ajustes da revisão humana (`fc1b52f`)

Implementados: ícone na forma escolhida; reenvio que relê a parcela e tempo limite de 20 s no envio; `ConflitoError` para 409; título e origem do lançamento automático; "Atrasada" também no Início. Onde as seções abaixo falam em "Sem descrição" ou em 409 como falha genérica, vale esta seção e as tabelas de textos.

### 0.4 Ampliação de escopo no backend (revisão humana de 27/12)

Exceção à premissa 2 da F43 (a feature cobria só telas), pedida pela revisão humana. Onde as seções 0 a 0.3 e a tabela da seção 9 (V3, V4, V10) dizem que a API não tem, vale esta seção.

| Item | Contrato | Critério |
|---|---|---|
| Lançamento manual | `POST /api/v1/financeiro`, sem pagamento nem OS, seguindo a F23 e a F32; `Idempotency-Key` opcional; migration V21 | 15, 16 |
| Filtro por tipo | `GET /api/v1/financeiro?tipo=ENTRADA\|SAIDA`, aplicado antes de paginar | 12 |
| Parcela de origem | o lançamento automático traz `parcela { numero, total }` na origem | 13 |
| Reenvio de pagamento | `Idempotency-Key` opcional em `POST /api/v1/parcelas/{id}/pagamentos`; migration V22 | 19 |

Seguem fora: edição, estorno e `GET /parcelas/{id}`. A base legal e a retenção de `financeiro.descricao` continuam "assumido, confirmar".

### 0.5 Comparação em captura (`6110f14`)

Substitui o estado da comparação visual descrito em 0.1. Os estados do app foram capturados no simulador iPhone 17 (iOS 26.5) e postos ao lado dos frames em `F43-comparacao-f29.md`; FR3 e FR7 não existem no app. As divergências mantidas aguardam aceite e o F29 segue sem aprovação registrada, então o critério 28 continua aberto. Android não foi verificado.

### 0.6 Frames ajustados e contraste do campo com erro (2026-12-28)

O F29 foi ajustado para os critérios 3, 4, 5, 7, 9, 12 e 14 e para o limite de 255 da descrição (`figma.md`); onde a tabela da seção 9 compara com o frame antigo, vale `F43-divergencias-atual.md`. O exemplo em campo com erro passa a usar `color/text/placeholderError` `#66625E` (5,0:1); o `#6E6A66` continua fora do erro. Aplicado no app em `TextField` e `SelectField`.

### 0.7 Tamanho do texto trocado com o app aberto (QA-12)

`ScreenHeader` e `TextField` remontam o texto quando `fontScale` muda, como a barra de abas. O valor digitado é mantido (controlado); o foco do campo, se houver, se perde na troca. Visto no simulador iPhone 17e, iOS 26.5, no título do Início: antes `F43-capturas-app/qa12-antes.png`, depois `F43-capturas-app/qa12-depois.png` (o alerta do iOS na frente é do atalho que abriu o app). O título do Financeiro usa o mesmo componente e não foi aberto; o campo de texto só tem teste automatizado.

## 1. O que foi lido

- Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção `356:7911`: 32 frames, 5 anotações e o componente de status `356:7931`. Somente leitura, nada alterado.
- API, telas, componentes, tokens e textos do app nesta branch; F54 por `git show`.
- Não visto: modo Present do protótipo, `get_design_context` (a instrução exigida não estava acessível), aparelho, leitor de tela, frames em 768 e 1280 (não existem).

## 2. Fluxo

1. Aba Financeiro abre em Parcelas, filtro "Em aberto".
2. Parcelas > "Registrar pagamento" > Registrar pagamento > volta para Parcelas com "Pagamento registrado." e a lista recarregada.
3. Aba interna Lançamentos > período > item > Lançamento > "Abrir ordem de serviço" (só automático).
4. Lançamentos > "Novo lançamento" > Novo lançamento > volta para Lançamentos com "Lançamento registrado.".

Rotas propostas (Expo Router, são a implementação dos frames, não telas novas):

| Rota | Tela | Barra de abas |
|---|---|---|
| `app/(menu)/financeiro/index.tsx` | Parcelas e Lançamentos | sim |
| `app/(menu)/financeiro/parcelas/[parcelaId]/pagamento.tsx` | Registrar pagamento | não |
| `app/(menu)/financeiro/lancamentos/[lancamentoId].tsx` | Lançamento | não |
| `app/(menu)/financeiro/lancamentos/novo.tsx` | Novo lançamento | não |

Parâmetro de rota leva só o número. Não há `GET /parcelas/{id}`: a parcela escolhida fica em um contexto em memória no `_layout` de `financeiro`; sem ela (app recarregado, link direto), volta para a lista.

## 3. Comum às telas

### 3.1 Estrutura e responsivo

- Cabeçalho `ScreenHeader` 56 de altura: raiz `20:1079` com "Financeiro" e botão de perfil; internas `174:3018` com voltar.
- Conteúdo com margem 16 (`spacing.md`) e intervalo 12 (`spacing.s12`); no detalhe, 8 (`spacing.sm`).
- 360: uma coluna. 768 e 1280: coluna central de `layout.contentMaxWidth` (560) via `ScreenContainer`. O F29 propõe 600; vale o 560 do app.
- Sem largura fixa e sem `numberOfLines` em valor, nome ou mensagem. A 200% de fonte: "De" e "Até" empilham, segmentos e botões crescem em altura, telas rolam.
- O `Button` usa `minHeight` e cresce com a fonte. O `TextField` mantém altura fixa na linha do campo: conferir com fonte grande.

### 3.2 Cores

| Uso | Figma | Token em `tokens.ts` |
|---|---|---|
| Cabeçalho e segmento selecionado | `#1E3A3F` | `color.surface.brand` |
| Texto principal | `#1E3A3F` | `color.text.primary` |
| Texto de apoio | `#6E6A66` | `color.text.secondary` |
| Fundo | `#F7F5F2` | `color.surface.background` |
| Cartão | branco | `color.surface.default` |
| Borda do cartão | `#E2DEDA` | `color.border.divider` |
| Borda de campo e chip | `#8C8780` | `color.border.default` |
| Botão principal | `#B5453D` | `color.action.primaryBackground` |
| Texto no botão principal | branco | `color.text.onPrimaryAction` |
| Erro de campo | `#B5453D` | `color.text.error`, `color.border.error` |
| Faixa de erro | `#F6E7E5`, `#923631` | `color.surface.errorTint`, `color.text.errorOnBanner` |
| Aviso de sucesso | verde | `color.feedback.success` |
| Anel de foco | | `color.focus.ring` |

Selo de status: estender `StatusBadge` com tons próprios, sem componente novo. Usar `tone="osCanceled"` para parcela atrasada ligaria a parcela ao status da OS.

| Status da API | Texto | Tom | Token | Primitivo existente | Ícone Ionicons | Branco sobre a cor |
|---|---|---|---|---|---|---|
| `ATRASADO` | Atrasada | `parcelOverdue` | `color.status.overdue` | `primary600` `#B5453D` | `warning-outline` | 5,41 |
| `PARCIAL` | Parcial | `parcelPartial` | `color.status.partial` | `bronze` `#8A6A2F` | `contrast-outline` | 5,02 |
| `PENDENTE` | Pendente | `parcelPending` | `color.status.pending` | `flint` `#6E6A66` | `time-outline` | 5,36 |
| `PAGO` | Paga | `parcelPaid` | `color.status.paid` | `fern` `#4D7A58` | `checkmark-outline` | 4,95 |

O comentário de `fern` em `tokens.ts` diz 4,93; o cálculo dá 4,95. Ambos passam AA.

O selo mostra o texto como está na tabela, sem caixa alta (o F29 desenha em caixa alta, o critério 3 pede "Atrasada"). Status desconhecido é erro de resposta, nunca um selo genérico.

### 3.3 Tipografia e medidas

| Uso | Token |
|---|---|
| Título do cabeçalho | `typography.appBarTitle` |
| Título do cartão ("OS #0212 · Parcela 2 de 3") e descrição do item | `typography.rowValue` |
| Apoio (cliente, vencimento, origem) | `typography.caption` |
| Valor do lançamento | `typography.label` |
| Valor previsto | `typography.button` |
| Rótulo de campo | `typography.fieldLabel` |
| Selo | `typography.badge` |
| Chip | `typography.chip`, `typography.chipSelected` |
| Raio do cartão | `radius.sm` |
| Altura de campo e botão | `size.field` (46), `size.button` (50) |
| Toque mínimo | `minTouchTarget` (48, acima dos 44 do critério 22) |

### 3.4 Formatos

- Dinheiro: `formatarMoeda`. No lançamento, sinal montado pelo app a partir de `tipo` (a API manda o valor sempre positivo): "+ R$ 40,00" e "− R$ 86,90" (U+2212). No rótulo falado, "mais" e "menos". `signDisplay` do `Intl` daria hífen e sem espaço, diferente do frame.
- Dia: `formatarDia` (UTC). Digitação: `mascararDia` e `diaDigitadoParaIso`; "hoje": `hojeNaOficina`. Todos em `formatters/order-date.ts`.
- Valor digitado: `lerDecimal` (aceita vírgula). OS: `formatarNumeroDaOs`.
- Contagem: chaves no singular e no plural, como `inicio.pagamentos.quantidade` no F54.

### 3.5 Erros tipados e sessão

| Resposta | Classe do app | Tratamento |
|---|---|---|
| Sem rede, 5xx, corpo fora do contrato | `FalhaDeConexaoError` | `ErrorState` na carga; `InlineAlert` com "Tentar novamente" no envio; dados mantidos |
| 400 `VALIDACAO_CAMPO` | `ErroDeValidacaoError` | mensagem no campo de `erros[].campo` |
| 409 `GRAVACAO_SIMULTANEA` | `ConflitoError` | faixa `fin.pagamento.conflito` e "Tentar novamente" |
| 422 `PAGAMENTO_EXCEDE_SALDO` | `RegraDeNegocioError` | mensagem da API junto ao campo de valor |
| 422 `PARCELA_QUITADA` | `RegraDeNegocioError` | estado FR2, sem repetir |
| 404 | `RecursoNaoEncontradoError` | `NotFoundState`, só voltar |
| 401 | fluxo de `use-authenticated-request` | apaga o token, login com aviso de sessão expirada, nenhum dado na tela |

### 3.6 Barra de abas (critério 22)

Em `menu-tab-bar.tsx`, `financeiro` passa a `available: true` e usa só `menu.tabbar.financeiro.rotulo`. `use-menu-tabs.ts` ganha `/financeiro` em `tabDoCaminho`, `mostrarTabBar` e `selectTab`. Ícone atual: `card-outline`. Isso está implementado. A barra desta branch tem 4 itens; o F29 desenha 5 (com Início), que chegam com o F47 na branch do F54. A F43 não cria o item Início.

## 4. Parcelas

### Frames

| Frame | Estado | Nó | Captura |
|---|---|---|---|
| FP1 | preenchido | [356:7932](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | <img src="f43-capturas/fp1.png" width="180" alt="FP1, lista de parcelas em aberto com quatro cartões"> |
| FP2 | pagas | [356:8136](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8136) | <img src="f43-capturas/fp2.png" width="180" alt="FP2, lista de parcelas pagas"> |
| FP3 | vazio | [356:8351](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8351) | <img src="f43-capturas/fp3.png" width="180" alt="FP3, nenhuma parcela em aberto"> |
| FP4 | carregando | [356:8512](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8512) | <img src="f43-capturas/fp4.png" width="180" alt="FP4, carregando parcelas"> |
| FP5 | erro | [356:8667](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8667) | <img src="f43-capturas/fp5.png" width="180" alt="FP5, falha ao carregar com tentar novamente"> |
| FP6 | sucesso | [356:8833](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8833) | <img src="f43-capturas/fp6.png" width="180" alt="FP6, aviso de pagamento registrado"> |

### Hierarquia e medidas

Cabeçalho; abas Parcelas/Lançamentos (328 × 50, `193:4158`); chips de status; contagem; cartões (`184:3829`, padding 12, intervalo 8; 328 × 182 com botão, 328 × 124 sem); barra de abas.

Cartão: número da OS e parcela com o selo à direita; cliente e vencimento; "Valor previsto" e valor; "Pago · Saldo"; botão secundário "Registrar pagamento" (ausente quando `PAGO`).

### Filtro de status

Chips em linha rolável: "Em aberto" (sem `status`), "Atrasadas", "Pendentes", "Parciais", "Pagas". O F29 tem só o primeiro e o último; os três do meio atendem aos critérios 3 e 4 e dependem de aprovação (V2).

### API

`GET /api/v1/parcelas?status=&page=&size=20`. Item: `ordemServicoId`, `clienteNome`, `numeroParcela`, `totalParcelas`, `vencimento`, `valorPrevisto`, `valorPago`, `saldo`, `status`. O app não soma nem calcula status.

### Componentes

`ScreenHeader`, `SegmentedControl` (`kind="tab"`), `FilterChips`, `ListCard` (corpo não tocável, botão no `footer`), `StatusBadge` (tons novos), `Button` `secondary`, `StateView`, `InlineNotice` com `useRouteNotice`, `usePaginatedList`, `useRefreshOnFocus`, `ListFooter`. Novo só o conteúdo do cartão (`components/financeiro`), montado dentro do `ListCard`.

### Textos

| Chave | Texto |
|---|---|
| `fin.tela.titulo` | Financeiro |
| `fin.abas.rotulo` | Áreas do Financeiro |
| `fin.abas.parcelas` | Parcelas |
| `fin.abas.lancamentos` | Lançamentos |
| `fin.parcelas.filtroRotulo` | Filtrar parcelas |
| `fin.parcelas.filtroAberto` | Em aberto |
| `fin.parcelas.filtroAtrasadas` | Atrasadas |
| `fin.parcelas.filtroPendentes` | Pendentes |
| `fin.parcelas.filtroParciais` | Parciais |
| `fin.parcelas.filtroPagas` | Pagas |
| `fin.parcelas.contagem` | {n} parcelas |
| `fin.parcelas.contagemUma` | 1 parcela |
| `fin.parcelas.titulo` | OS #{numero} · Parcela {parcela} de {parcelas} |
| `fin.parcelas.vencimento` | Vence em {data} |
| `fin.parcelas.valorPrevisto` | Valor previsto |
| `fin.parcelas.saldo` | Pago {pago} · Saldo {saldo} |
| `fin.parcelas.registrar` | Registrar pagamento |
| `fin.parcelas.registrarRotulo` | Registrar pagamento da parcela {parcela} de {parcelas} da OS {numero} |
| `fin.parcelas.falado` | {cliente}, OS {numero}, parcela {parcela} de {parcelas}, vence em {data}, valor {valor}, pago {pago}, saldo {saldo}, {status}. |
| `fin.status.atrasada` | Atrasada |
| `fin.status.pendente` | Pendente |
| `fin.status.parcial` | Parcial |
| `fin.status.paga` | Paga |
| `fin.parcelas.carregando` | Carregando parcelas… |
| `fin.parcelas.erroAtualizar` | Não foi possível atualizar. Os dados abaixo podem estar antigos. |
| `fin.parcelas.vazioTitulo` | Nenhuma parcela em aberto |
| `fin.parcelas.vazioTexto` | Quando uma OS for parcelada, o que falta receber aparece aqui. |
| `fin.parcelas.verPagas` | Ver parcelas pagas |
| `fin.parcelas.vazioFiltroTitulo` | Nenhuma parcela neste filtro |
| `fin.parcelas.pagamentoRegistrado` | Pagamento registrado. |
| `fin.comum.erroTitulo` | Não foi possível carregar |
| `fin.comum.erroTexto` | Verifique a internet da oficina e tente de novo. |
| `fin.comum.tentarNovamente` | Tentar novamente |
| `fin.comum.voltar` | Voltar |

### Estados

| Estado | Componente | Comportamento |
|---|---|---|
| Carregando | `StateView state="loading"` | anuncia "Carregando parcelas…" |
| Vazio | `StateView state="empty"` | em aberto: "Ver parcelas pagas"; outros filtros: título do filtro, sem ação |
| Erro | `StateView state="error"` | repete a mesma consulta, mantém o filtro |
| Sucesso | lista; depois de pagar, `InlineNotice` | "Pagamento registrado." |

Na falha ao carregar mais uma página, a lista fica e o `ListFooter` oferece repetir. O `ErrorState` ocupa a tela inteira, sem cabeçalho; dentro da aba, o FP5 mantém cabeçalho e barra: o app usa `SectionError` (`EmptyCard` mais `Button` secundário, anunciando título e texto), a trocar pelo `StateCard` do F54 quando ele entrar (V14).

### Acessibilidade

Ordem de foco: perfil, Parcelas, Lançamentos, chips, botões dos cartões, barra. Cada cartão é lido em um bloco (`fin.parcelas.falado`); o botão tem nome próprio com a parcela e a OS. Abas e chips informam "selecionado". Ícone do selo oculto ao leitor. Contagem anunciada ao trocar o filtro (`useAnnounce`).

## 5. Registrar pagamento

### Frames

| Frame | Estado | Nó | Captura |
|---|---|---|---|
| FR1 | preenchido | [357:8286](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | <img src="f43-capturas/fr1.png" width="180" alt="FR1, formulário de pagamento"> |
| FR2 | parcela quitada | [357:8327](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8327) | <img src="f43-capturas/fr2.png" width="180" alt="FR2, parcela sem saldo"> |
| FR3 | carregando | [357:8350](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8350) | <img src="f43-capturas/fr3.png" width="180" alt="FR3, carregando parcela"> |
| FR4 | erro no envio | [357:8395](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8395) | <img src="f43-capturas/fr4.png" width="180" alt="FR4, faixa de falha no registro"> |
| FR5 | validação | [357:8441](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8441) | <img src="f43-capturas/fr5.png" width="180" alt="FR5, erros de valor e forma"> |
| FR6 | enviando | [357:8492](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8492) | <img src="f43-capturas/fr6.png" width="180" alt="FR6, registrando"> |
| FR7 | falha ao carregar | [359:8970](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=359-8970) | <img src="f43-capturas/fr7.png" width="180" alt="FR7, falha ao carregar a parcela"> |
| FR8 | acima do saldo | [364:9651](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) | <img src="f43-capturas/fr8.png" width="180" alt="FR8, valor maior que o saldo"> |

### Hierarquia

Cabeçalho; OS, cliente, valor previsto e vencimento; quadro com "Parcela 2 de 3 · Atrasada" e saldo; valor; forma de pagamento; data; "Registrar pagamento" (328 × 50); "Cancelar".

### Forma e data

Forma: `SegmentedControl` `kind="radio"` com quatro opções, nenhuma marcada no início. O frame desenha chips (≈76 × 44) marcados só por cor e peso; o estado de rádio informa a escolha ao leitor. A 320 ou fonte grande, "Dinheiro" precisa quebrar ou a linha virar duas: conferir no aparelho.

Data (V1): o critério 5 pede o campo e o F29 não o desenha. Proposta: `TextField` "Data do pagamento", preenchido com hoje, máscara dd/mm/aaaa, entre a forma e o botão. Enviar `data` em ISO.

### API

`POST /api/v1/parcelas/{id}/pagamentos` com `{valor, formaPagamento, data?}`; 201 devolve saldo e status novos. Formas: `DINHEIRO`, `PIX`, `CARTAO`, `BOLETO`.

### Componentes

`ScreenHeader`, `TextField` (`keyboardType="decimal-pad"`), `SegmentedControl`, `InlineAlert`, `Button` (`loading`, `loadingLabel`), `useFormSubmit` (impede envio duplo), `useDiscardChangesGuard`, `useRouteNotice`. O formulário usa `CatalogFormLayout`; o quadro da parcela usa uma linha de `InfoCard`, sem cabeçalho (V23). Sem a parcela em memória, a rota redireciona para a lista.

### Textos

| Chave | Texto |
|---|---|
| `fin.pagamento.titulo` | Registrar pagamento |
| `fin.pagamento.cliente` | OS #{numero} · {cliente} |
| `fin.pagamento.resumo` | Valor previsto {valor} · vence em {data} |
| `fin.pagamento.parcela` | Parcela {parcela} de {parcelas} · {status} |
| `fin.pagamento.saldo` | Saldo {saldo} |
| `fin.pagamento.valor` | Valor do pagamento |
| `fin.pagamento.forma` | Forma de pagamento |
| `fin.pagamento.formaDinheiro` | Dinheiro |
| `fin.pagamento.formaPix` | Pix |
| `fin.pagamento.formaCartao` | Cartão |
| `fin.pagamento.formaBoleto` | Boleto |
| `fin.pagamento.data` | Data do pagamento |
| `fin.pagamento.dataExemplo` | dd/mm/aaaa |
| `fin.pagamento.enviar` | Registrar pagamento |
| `fin.pagamento.enviando` | Registrando… |
| `fin.pagamento.cancelar` | Cancelar |
| `fin.pagamento.erroValor` | O valor precisa ser maior que R$ 0,00. |
| `fin.pagamento.erroForma` | Selecione a forma de pagamento. |
| `fin.pagamento.erroData` | Informe uma data válida no formato dd/mm/aaaa. |
| `fin.pagamento.erroDataFutura` | A data do pagamento não pode ser futura. |
| `fin.pagamento.falha` | Não foi possível registrar o pagamento. Seus dados foram mantidos. Tente de novo. |
| `fin.pagamento.quitada` | Esta parcela não tem saldo em aberto. Não há pagamento para registrar. |
| `fin.pagamento.voltarParcelas` | Voltar para parcelas |
| `fin.pagamento.prefixo` | R$ |
| `fin.pagamento.valorExemplo` | R$ 0,00 |
| `fin.pagamento.resumoQuitada` | Parcela {parcela} de {parcelas} · {valor} · {status} |
| `fin.pagamento.conflito` | Houve outra gravação nesta parcela ao mesmo tempo. Confira o saldo antes de tentar de novo. |
| `fin.pagamento.jaRegistrado` | Uma tentativa anterior já registrou um pagamento. Nada foi gravado de novo. Confira a lista. |
| `fin.pagamento.naoEncontradaTitulo` | Parcela não encontrada |
| `fin.pagamento.naoEncontradaTexto` | Volte para a lista de parcelas e escolha outra. |

O texto de saldo excedido vem da API ("Valor do pagamento excede o saldo da parcela"), como pede o critério 9. O FR8 mostra outro texto, com o saldo (V9).

### Estados

| Estado | Comportamento |
|---|---|
| Carregando | a parcela já está em memória: FR3 e FR7 não ocorrem sem `GET /parcelas/{id}` (V11) |
| Vazio | parcela sem saldo (FR2), inclusive ao receber `PARCELA_QUITADA` |
| Erro | campo (FR5, FR8), faixa (FR4), 404 com `NotFoundState` |
| Sucesso | volta para Parcelas, recarrega e mostra "Pagamento registrado." |

### Acessibilidade

Ordem de foco: voltar, valor, forma, data, registrar, cancelar. Ao falhar a validação, foco no primeiro campo inválido e cada mensagem anunciada; nada é enviado. Durante o envio o botão informa ocupado, e voltar e cancelar ficam bloqueados. O `TextField` anuncia o erro por região educada; a anotação do F29 pede imediata (V15).

## 6. Lançamentos por período

### Frames

| Frame | Estado | Nó | Captura |
|---|---|---|---|
| FL1 | preenchido | [358:8435](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) | <img src="f43-capturas/fl1.png" width="180" alt="FL1, lista de lançamentos do período"> |
| FL2 | vazio | [358:8611](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) | <img src="f43-capturas/fl2.png" width="180" alt="FL2, nenhum lançamento no período"> |
| FL3 | carregando | [358:8751](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8751) | <img src="f43-capturas/fl3.png" width="180" alt="FL3, carregando lançamentos"> |
| FL4 | erro | [358:8885](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8885) | <img src="f43-capturas/fl4.png" width="180" alt="FL4, falha ao carregar lançamentos"> |
| FL5 | período inválido | [358:9030](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) | <img src="f43-capturas/fl5.png" width="180" alt="FL5, data final antes da inicial"> |
| FL6 | sucesso | [358:9216](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9216) | <img src="f43-capturas/fl6.png" width="180" alt="FL6, aviso de lançamento registrado"> |
| FL7 | data inválida | [364:9585](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9585) | <img src="f43-capturas/fl7.png" width="180" alt="FL7, data fora do formato"> |

### Hierarquia

Cabeçalho; abas; "De" e "Até" (158 × 48 cada); "Aplicar período" (secundário); "Novo lançamento" (principal); contagem; itens (`178:3272`, padding 10/12, altura 71 a 88); barra.

Item: descrição; "Entrada · 18/11/2026"; "Origem: pagamento da OS #0205" ou "Origem: Manual"; valor com sinal. O item abre o detalhe; não há editar.

Filtro por tipo (V3): chips "Todos", "Entrada", "Saída" abaixo de "Novo lançamento", combinados com o período. A API filtra por `tipo` antes de paginar.

### API

`GET /api/v1/financeiro?dataInicio=&dataFim=&tipo=&page=&size=20`, do mais novo ao mais antigo. Sem período preenchido, lista tudo. Automático vem sem `descricao`: a lista e o detalhe mostram "Pagamento da OS #{numero}" como título, e a linha de origem não repete o número (V10).

### Componentes

`ScreenHeader`, `SegmentedControl`, `TextField` (`mascararDia`), `Button`, `ListCard` com `onPress`, `FilterChips`, `StateView`, `InlineNotice`, `usePaginatedList`, `ListFooter`, `useRouteNotice`. O campo de período são dois `TextField` com uma validação; não é componente base novo.

### Textos

| Chave | Texto |
|---|---|
| `fin.lancamentos.de` | De |
| `fin.lancamentos.ate` | Até |
| `fin.lancamentos.dataExemplo` | dd/mm/aaaa |
| `fin.lancamentos.aplicar` | Aplicar período |
| `fin.lancamentos.novo` | Novo lançamento |
| `fin.lancamentos.contagem` | {n} lançamentos |
| `fin.lancamentos.contagemUm` | 1 lançamento |
| `fin.lancamentos.tipoData` | {tipo} · {data} |
| `fin.lancamentos.origemPagamento` | Origem: pagamento da OS #{numero} |
| `fin.lancamentos.origemManual` | Origem: Manual |
| `fin.lancamentos.tituloPagamento` | Pagamento da OS #{numero} |
| `fin.lancamentos.tituloManual` | Lançamento manual |
| `fin.lancamentos.origemPagamentoSemNumero` | Origem: pagamento da OS |
| `fin.lancamentos.falado` | {tipo}, {sinal} {valor}, {descricao}, {data}, {origem}. |
| `fin.lancamentos.filtroRotulo` | Filtrar por tipo |
| `fin.lancamentos.vazioEntradas` | Não há entradas para os filtros escolhidos. |
| `fin.lancamentos.vazioSaidas` | Não há saídas para os filtros escolhidos. |
| `fin.lancamentos.carregando` | Carregando lançamentos… |
| `fin.lancamentos.erroAtualizar` | Não foi possível atualizar. Os dados abaixo podem estar antigos. |
| `fin.lancamentos.vazioTitulo` | Nenhum lançamento no período |
| `fin.lancamentos.vazioTexto` | Não há entradas nem saídas entre {inicio} e {fim}. |
| `fin.lancamentos.vazioDesde` | Não há entradas nem saídas a partir de {inicio}. |
| `fin.lancamentos.vazioAte` | Não há entradas nem saídas até {fim}. |
| `fin.lancamentos.vazioSemPeriodo` | Ainda não há lançamentos. |
| `fin.lancamentos.ajustar` | Ajustar o período |
| `fin.lancamentos.erroPeriodo` | Data final não pode ser anterior à inicial |
| `fin.lancamentos.erroData` | Informe uma data válida no formato dd/mm/aaaa. |
| `fin.lancamentos.registrado` | Lançamento registrado. |
| `fin.tipo.todos` | Todos |
| `fin.tipo.entrada` | Entrada |
| `fin.tipo.saida` | Saída |
| `fin.sinal.mais` | mais |
| `fin.sinal.menos` | menos |
| `fin.valor.entrada` | + {valor} |
| `fin.valor.saida` | − {valor} |

### Estados

| Estado | Comportamento |
|---|---|
| Carregando | `StateView` com "Carregando lançamentos…" |
| Vazio | FL2: "Novo lançamento" e "Ajustar o período" (foco vai para "De") |
| Erro | falha repete a consulta; período inválido mostra o texto no campo "Até", não chama a API e mantém a lista |
| Sucesso | lista; depois de salvar, "Lançamento registrado." |

### Acessibilidade

Ordem de foco: perfil, abas, De, Até, Aplicar, Novo lançamento, itens, barra. Item é um botão lido em um bloco; o tipo vai em texto, nunca só na cor ou no sinal. Teclado numérico nas datas.

## 7. Lançamento (detalhe)

Vale a `F23-conferencia-detalhe-lancamento.md`, com chaves `fin.detalhe.*` (V7). Tela própria (D5).

### Frames

| Frame | Estado | Nó | Captura |
|---|---|---|---|
| FD1 | automático | [358:9758](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) | <img src="f43-capturas/fd1.png" width="180" alt="FD1, detalhe de lançamento automático"> |
| FD2 | manual | [358:9825](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9825) | <img src="f43-capturas/fd2.png" width="180" alt="FD2, detalhe de lançamento manual"> |
| FD3 | carregando | [358:9881](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9881) | <img src="f43-capturas/fd3.png" width="180" alt="FD3, carregando lançamento"> |
| FD4 | erro | [358:9926](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9926) | <img src="f43-capturas/fd4.png" width="180" alt="FD4, falha ao carregar o lançamento"> |
| FD5 | não encontrado | [358:9984](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9984) | <img src="f43-capturas/fd5.png" width="180" alt="FD5, lançamento não encontrado"> |

### Hierarquia

Cabeçalho "Lançamento"; cartões Tipo, Valor, Data, Descrição (328 × 65); só no automático: Origem, Ordem de serviço e o botão. No automático, o cartão "Parcela" mostra número e total.

### API e componentes

`GET /api/v1/financeiro/{id}`: `tipo`, `valor`, `descricao`, `data`, `origem {pagamentoId, ordemServicoId, parcela {numero, total}}` ou nulo. `ScreenHeader`, `InfoCard` (variante empilhada, sem componente novo), `Button`, `StateView`, `ErrorState`, `NotFoundState` (`icon="document-text-outline"`), `useResource`.

### Textos

| Chave | Texto |
|---|---|
| `fin.detalhe.titulo` | Lançamento |
| `fin.detalhe.tipo` | Tipo |
| `fin.detalhe.tipoEntrada` | Entrada (+) |
| `fin.detalhe.tipoSaida` | Saída (−) |
| `fin.detalhe.valor` | Valor |
| `fin.detalhe.valorFalado` | Valor: {sinal} {valor} |
| `fin.detalhe.descricao` | Descrição |
| `fin.detalhe.data` | Data |
| `fin.detalhe.origem` | Origem |
| `fin.detalhe.origemPagamento` | Pagamento da OS |
| `fin.detalhe.parcela` | Parcela |
| `fin.detalhe.parcelaDe` | {parcela} de {parcelas} |
| `fin.detalhe.descricaoPagamento` | Pagamento da parcela {parcela} de {parcelas} da OS #{numero} |
| `fin.detalhe.ordem` | Ordem de serviço |
| `fin.detalhe.abrirOs` | Abrir ordem de serviço {numero} |
| `fin.detalhe.numeroOs` | OS #{numero} |
| `fin.detalhe.origemManual` | Manual |
| `fin.detalhe.pagamento` | Pagamento |
| `fin.detalhe.pagamentoValorData` | {valor} em {data} |
| `fin.detalhe.carregando` | Carregando lançamento… |
| `fin.detalhe.naoEncontradoTitulo` | Lançamento não encontrado |
| `fin.detalhe.naoEncontradoTexto` | Não encontramos este lançamento. Volte para a lista e escolha outro. |
| `fin.detalhe.voltarLista` | Voltar para a lista |

### Estados

| Estado | Comportamento |
|---|---|
| Carregando | anuncia "Carregando lançamento…" |
| Vazio | 404 ou id inválido: `NotFoundState`, só "Voltar para a lista" |
| Erro | rede ou 5xx: "Tentar novamente" e "Voltar para a lista" |
| Sucesso | cartões; manual sem bloco de origem |

### Acessibilidade

Ordem de foco: voltar, "Abrir ordem de serviço". Cada cartão é lido como par ("Valor: mais R$ 100,00"). Na falha e no não encontrado, o foco vai para a mensagem (o `ErrorState` só anuncia: ainda não implementado, V24).

## 8. Novo lançamento

Implementado sobre o `POST /api/v1/financeiro` (seção 0.4).

### Frames

| Frame | Estado | Nó | Captura |
|---|---|---|---|
| FM1 | vazio inicial | [358:9406](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) | <img src="f43-capturas/fm1.png" width="180" alt="FM1, formulário vazio"> |
| FM2 | preenchido | [358:9471](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9471) | <img src="f43-capturas/fm2.png" width="180" alt="FM2, formulário preenchido"> |
| FM3 | validação | [358:9536](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) | <img src="f43-capturas/fm3.png" width="180" alt="FM3, erros nos quatro campos"> |
| FM4 | enviando | [358:9621](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) | <img src="f43-capturas/fm4.png" width="180" alt="FM4, salvando"> |
| FM5 | erro no envio | [358:9688](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) | <img src="f43-capturas/fm5.png" width="180" alt="FM5, falha ao salvar"> |
| FM6 | descrição longa | [364:9611](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) | <img src="f43-capturas/fm6.png" width="180" alt="FM6, limite da descrição"> |

### Hierarquia

Cabeçalho; "Tipo" (Entrada/Saída, 160 × 44, nenhum marcado); Valor; Descrição; Data (campos 328 × 70 com rótulo); "Salvar lançamento"; "Cancelar".

### API e componentes

Contrato: `{tipo, valor, descricao, data}`, `descricao` obrigatória até 255 caracteres, data não futura. `Idempotency-Key` opcional no cabeçalho. `ScreenHeader`, `SegmentedControl` (`radio`), `TextField` (`decimal-pad`; uma linha e `maxLength={255}` na descrição), `Button`, `InlineAlert`, `useFormSubmit`, `useDiscardChangesGuard`, `useRouteNotice`.

### Textos

| Chave | Texto |
|---|---|
| `fin.manual.titulo` | Novo lançamento |
| `fin.manual.tipo` | Tipo |
| `fin.manual.valor` | Valor |
| `fin.manual.valorExemplo` | R$ 0,00 |
| `fin.manual.descricao` | Descrição |
| `fin.manual.descricaoExemplo` | Ex.: conta de energia |
| `fin.manual.data` | Data |
| `fin.manual.dataExemplo` | dd/mm/aaaa |
| `fin.manual.salvar` | Salvar lançamento |
| `fin.manual.salvando` | Salvando… |
| `fin.manual.cancelar` | Cancelar |
| `fin.manual.erroTipo` | Escolha entrada ou saída. |
| `fin.manual.erroValor` | Informe um valor válido. |
| `fin.manual.erroDescricao` | Informe a descrição. |
| `fin.manual.erroDescricaoLonga` | A descrição pode ter no máximo 255 caracteres. |
| `fin.manual.erroData` | Informe uma data válida. |
| `fin.manual.erroDataFutura` | A data não pode ser futura. |
| `fin.manual.falha` | Não foi possível salvar o lançamento. Seus dados foram mantidos. Tente de novo. |
| `fin.manual.jaRegistrado` | Uma tentativa anterior já salvou este lançamento. Nada foi gravado de novo. Confira a lista. |

### Estados

| Estado | Comportamento |
|---|---|
| Carregando | só no envio: "Salvando…", sem envio duplo |
| Vazio | formulário inicial (FM1), sem tipo marcado |
| Erro | campo (FM3, FM6) ou faixa (FM5); dados mantidos |
| Sucesso | volta para Lançamentos, recarrega, "Lançamento registrado." |

### Acessibilidade

Ordem de foco: voltar, Entrada, Saída, Valor, Descrição, Data, Salvar, Cancelar. Foco no primeiro inválido; grupo de tipo com borda `color.border.error` e texto de erro.

## 9. Divergências

| # | Tema | F29 (Figma) | F43 (critérios) | F54 ou API | Proposta | Quem decide |
|---|---|---|---|---|---|---|
| V1 | Data do pagamento | sem campo (ADR-064) | obrigatória (5, 8) | API aceita `data` opcional | campo preenchido com hoje | PO |
| V2 | Filtro de status | Em aberto, Pagas | quatro status, com Atrasado (4) | API aceita os quatro | cinco chips | PO |
| V3 | Filtro por tipo | não há | ENTRADA/SAIDA (12) | API não filtra | parâmetro `tipo` na API | PO e API |
| V4 | Lançamento manual | FM1 a FM6 | 15 | sem `POST` | concluir o F32 antes | Comandante |
| V5 | Status | selo com ícone, "ATRASADO" | selo do F42, "Atrasada" (3) | F54: texto colorido "Atrasado" `#8C4A44` | selo com "Atrasada"; alinhar o Início | PO |
| V6 | Parcela no Início e no Financeiro | cartão com botão | 1 | F54: linha só leitura, saldo em destaque, "2/3" | manter os dois papéis; um só tipo e serviço de parcela | ORLA |
| V7 | Chaves | `financeiro.*` | `fin.*` (26) | F54 `inicio.pagamentos.*`; F23 `finance.detail.*` | `fin.*` em `i18n/finance-strings.ts` | ORLA |
| V8 | Período | "A data final não pode ser antes da inicial." | "Data final não pode ser anterior à inicial" (14) | | texto do critério | PO |
| V9 | Acima do saldo | texto com o saldo | mensagem da API (9) | 422 sem o valor | mensagem da API | PO |
| V10 | Descrição automática | "Pagamento da OS #0205" e, no detalhe, com parcela | origem (13) | `descricao` nula, sem parcela | "Sem descrição" na lista e no detalhe (F23), OS na linha de origem | PO |
| V11 | Carga da parcela | FR3, FR7 | 18 | sem `GET /parcelas/{id}` | parcela em memória; retirar FR3 e FR7 ou criar o endpoint | PO e API |
| V12 | 422 quitada, 404, 409 | sem frame | erros tipados (20) | API devolve os três | tabela 3.5 | QA |
| V13 | Abas do app | 5 itens | 22 | 4 nesta branch; 5 no F54 (F47) | habilitar só Financeiro; integrar depois do F54 | Comandante |
| V14 | Erro dentro da aba | cabeçalho e barra visíveis | 19 | `ErrorState` é tela cheia; `StateCard` só no F54 | reusar o `StateCard` | ORLA |
| V15 | Anúncio de erro de campo | imediato | 23 | `TextField` educado | manter o componente | QA |
| V16 | Limite da descrição | 200 (FM6) | | DTO: 255 | 255, ajustar o FM6 | PO |
| V17 | Botão desabilitado | dois desenhos | 24 | app: opacidade 0,5 | manter o componente | PO |
| V18 | Detalhe | cartões de pagamento e parcela | 13 | API não traz | retirar (F23, D1) | PO |
| V19 | 409 no pagamento | sem frame | erros tipados (20) | app mostra `fin.pagamento.falha`, não a mensagem da API (seção 3.5) | aceitar o texto do app: mantém os dados e permite repetir | QA |
| V20 | Contagem de parcelas | "4 parcelas em aberto" | | app: "{n} parcelas" | manter: vale para qualquer filtro | PO |
| V21 | Botão do detalhe | "Abrir OS #0212" | | app: "Abrir ordem de serviço {numero}" | manter por extenso, mais claro no leitor de tela | PO |
| V22 | Forma de pagamento | quatro chips separados | | app: `SegmentedControl` `radio`, um quadro só | manter o componente base | PO |
| V23 | Quadro da parcela | parcela e status em destaque, saldo em apoio | | `InfoCard`: parcela em apoio, saldo em destaque | manter o componente base | PO |
| V24 | Foco no erro do detalhe | | 23 | falha e não encontrado não movem o foco | mover o foco para a mensagem | ORLA |

Riscos de integração com o F54: ele cria `services/parcelas-types.ts` e `parcelas-service.ts`, e altera `tokens.ts`, `strings.ts`, `menu-tab-bar.tsx`, `use-menu-tabs.ts` e `button.styles.ts`. Fazer a F43 antes dele gera arquivo duplicado e conflito. No tipo do F54 faltam `valorPrevisto` e `valorPago`, e `PAGO` é recusado: a F43 precisa ampliar, não copiar. O ajuste E1 (botão secundário com fundo branco), pedido na revisão do F54, não está no `fd04c2c`.

## 10. Dúvidas da F43

| # | Dúvida | Recomendação |
|---|---|---|
| D1 | F31 e F32 sobrepõem a F23; ids repetidos | decidir com os donos; hoje a leitura existe e o `POST` manual não |
| D2 | Onde fica o registro de pagamento | a partir da lista (F29) |
| D3 | Uma aba com duas áreas ou duas abas | uma aba Financeiro com duas áreas (F29) |
| D4 | O contrato identifica OS e cliente? | respondida: parcela traz `ordemServicoId` e `clienteNome`; lançamento traz também `clienteId`, nulos no manual |
| D5 | Detalhe em tela ou expansão | tela própria (F29, `GET /{id}`) |

## 11. Dados pessoais (LGPD)

- Na tela: nome do cliente e valores, na parcela. O `clienteNome` do lançamento não é exibido. Sem CPF, telefone ou endereço.
- A descrição manual é texto livre e pode citar nome.
- Nada de `AsyncStorage`, log, analytics, parâmetro de rota ou mensagem de erro com esses dados; contexto em memória limpo na saída da sessão.
- Testes e capturas só com dado fictício (as de `f43-capturas/` são do Figma; as de `F43-capturas-app/` são do app).
- Base legal e retenção: `docs/security/lgpd-registro-dados-pessoais.md` (execução do contrato e obrigação fiscal; 5 anos). A base e o prazo de `financeiro.descricao` estão lá como "assumido, confirmar".
