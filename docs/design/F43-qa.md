# F43: QA do front mobile de Financeiro (CRIVO, 2026-12-26)

Aprovação: **pendente, da pessoa responsável**. Este registro não aprova a feature.
A aprovação dos frames da F29 também não está registrada no repositório.

Frames: Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção `356:7911` (exportados em `f43-capturas/`).

## Critérios US-FIN-FRONT

Passou: atendido com evidência. Parcial: parte atendida ou parte sem verificação. Falhou: não atendido.
"QA real" é `apps/mobile/src/qa/f43-qa-real-api.test.tsx`; "real ORLA" é `f43-real-api.test.tsx`, reexecutado nesta etapa.

| # | Critério | Evidência vista | Não verificado ou falta | Resultado |
|---|---|---|---|---|
| 1 | Lista de parcelas | Simulador e QA real: valor previsto, vencimento, n/total, status | | Passou |
| 2 | Quatro status | QA real: os quatro em texto; simulador: Atrasada, Pendente, Parcial | | Passou |
| 3 | Selo Atrasada | Simulador: texto e cor primária | VoiceOver | Parcial |
| 4 | Filtro ATRASADO | QA real: chamada com `status` e só esse status | | Passou |
| 5 | Pagamento integral | QA real: um POST de 150 em PIX, parcela PAGO | | Passou |
| 6 | Parcial e depois integral | QA real: 60,25 (Parcial) e 89,75 (Pago) | | Passou |
| 7 | Formas de pagamento | QA real e simulador: quatro opções | Escolha marcada só por preenchimento, negrito e estado de rádio, sem texto ou ícone | Parcial |
| 8 | Validação do pagamento | QA real: nenhum POST com vazio, 0, -10, abc e data vazia; simulador: mensagens e foco no valor | Foco quando o primeiro inválido é forma ou data, no aparelho | Passou |
| 9 | 422 acima do saldo | Simulador: mensagem da API no campo valor, dados mantidos | | Passou |
| 10 | Envio único | QA real: toque duplo gera um POST | Spinner no botão, no aparelho | Passou |
| 11 | Lançamentos por período | QA real, real ORLA e simulador | | Passou |
| 12 | Filtro por tipo | Simulador: tipo em texto em cada item | Filtro ENTRADA/SAIDA não existe (API e app) | Parcial |
| 13 | Origem do lançamento automático | Simulador: "Pagamento da OS", OS #0001, sem edição | Não identifica qual pagamento (valor, data, parcela do FD1) | Parcial |
| 14 | Período invertido | Real ORLA: mensagem, nenhuma chamada, lista intacta | | Passou |
| 15 | Lançamento manual | QA real: POST responde 404/405 | Não implementado | Falhou |
| 16 | Validação do lançamento manual | | Não implementado | Falhou |
| 17 | Estados vazios | Simulador: parcelas e lançamentos | Sem atalho para lançamento manual | Parcial |
| 18 | Carregando | Simulador: as duas listas | Anúncio no VoiceOver | Parcial |
| 19 | Erro de conexão | Simulador: as duas listas com nova tentativa; QA real: dados mantidos | Anúncio no VoiceOver; ver QA-01 | Parcial |
| 20 | Erros tipados | QA real: 422, data futura, 401, conexão | Conflito (409) não tem tipo próprio e mostra texto genérico | Parcial |
| 21 | Sessão expirada | QA real: 401 verdadeiro chama `tratarSessaoExpirada` (simulada) e nada é gravado | Redirecionamento e aviso na tela | Parcial |
| 22 | Aba Financeiro | Simulador: habilitada, rótulo, área de toque acima de 44 pt (medida pela captura) | | Passou |
| 23 | Acessibilidade | Testes por papel e rótulo | VoiceOver, teclado físico, foco visível, ordem de foco | Parcial |
| 24 | Componentes base | Leitura do código: `StatusBadge`, `StateCard`, `ListCard`, `SegmentedControl` | | Passou |
| 25 | Camadas ADR-011 | Lint sem erro; busca de fetch, hex e espaçamento fixo sem achado | | Passou |
| 26 | i18n e Intl | Teste da especificação, leitura do código, datas e BRL no simulador | | Passou |
| 27 | Sem armazenar nem logar | Busca no código; teste de console (real ORLA); log da API sem ocorrência | | Passou |
| 28 | Paridade com a F29 | Capturas abaixo | Há divergências; aprovação da F29 sem registro | Parcial |
| 29 | Testes de componente | 199 suítes e 1681 testes do app passam | Testes Java não rodados (a branch não altera `apps/api`) | Parcial |

## Achados

### QA-01 (Alta): resposta perdida leva a pagamento em dobro
1. Parcela com R$ 80,00 pagos; registrar R$ 30,00.
2. A API grava, mas a resposta se perde.
3. O app diz que não foi possível registrar; tocar em "Tentar novamente".

Esperado: pago R$ 110,00. Obtido: R$ 140,00 (QA real, `it.failing`).
Não há estorno nesta fase. Correção: chave de idempotência na API, ou o app reler o saldo antes de reenviar.

### QA-02 (Alta, escopo): lançamento manual ausente
`POST /api/v1/financeiro` não existe. Critérios 15 e 16 falham e o 17 fica parcial.

### QA-03 (Média, escopo): sem filtro por tipo
A consulta não aceita `tipo` e a tela não oferece o filtro (critério 12).

### QA-04 (Média): envio sem tempo limite
Com um servidor que não responde, o formulário fica em "Registrando…" e "Cancelar" segue desabilitado após 120 s (QA real, `it.failing`). Vem do `http-client.ts`, comum ao app.

### QA-05 (Baixa): todo lançamento de pagamento se chama "Sem descrição"
Registrar um pagamento e abrir Lançamentos. A API cria o lançamento sem descrição (`FinanceiroService.java:123`). O FL1 mostra "Pagamento da OS #0205".

### QA-06 (Baixa): "Atrasado" no Início e "Atrasada" no Financeiro
Comparar a mesma parcela vencida nas duas telas (`components/pagamentos/installment-row`).

## App ao lado do frame

Capturas desta etapa: iPhone 17 Pro Max, iOS 26.5, Expo Go, API e banco locais, dados fictícios.
Foi usado um atalho temporário (login automático, troca de aba por link, preenchimento e envio do formulário por código), revertido antes do commit. Os toques não foram feitos à mão.

| App | Frame F29 | Diferenças |
|---|---|---|
| <img src="F43-capturas-qa/parcelas.png" width="280"> | <img src="f43-capturas/fp1.png" width="280"> | Cinco filtros contra dois; "4 parcelas" sem "em aberto"; selo sem caixa alta; destaque da aba |
| <img src="F43-capturas-qa/parc-carregando.png" width="280"> | <img src="f43-capturas/fp4.png" width="280"> | Indicador nativo |
| <img src="F43-capturas-qa/parcelas-vazio.png" width="280"> | <img src="f43-capturas/fp3.png" width="280"> | Botão secundário |
| <img src="F43-capturas-qa/parc-erro.png" width="280"> | <img src="f43-capturas/fp5.png" width="280"> | Cartão sem ilustração; botão secundário |
| <img src="F43-capturas-qa/lancamentos.png" width="280"> | <img src="f43-capturas/fl1.png" width="280"> | Sem "Novo lançamento"; período vazio; "Sem descrição" |
| <img src="F43-capturas-qa/lanc-carregando.png" width="280"> | <img src="f43-capturas/fl3.png" width="280"> | Sem "Novo lançamento" |
| <img src="F43-capturas-qa/lanc-vazio.png" width="280"> | <img src="f43-capturas/fl2.png" width="280"> | Sem "Novo lançamento"; texto sem as datas; botão secundário |
| <img src="F43-capturas-qa/lanc-erro.png" width="280"> | <img src="f43-capturas/fl4.png" width="280"> | Cartão sem ilustração; botão secundário |
| <img src="F43-capturas-qa/detalhe.png" width="280"> | <img src="f43-capturas/fd1.png" width="280"> | Sem os cartões Pagamento e Parcela |
| <img src="F43-capturas-qa/pag-invalido.png" width="280"> | <img src="f43-capturas/fr5.png" width="280"> | Campo de data; seletor segmentado; erro da forma sem ícone |
| <img src="F43-capturas-qa/pag-excede.png" width="280"> | <img src="f43-capturas/fr1.png" width="280"> | Campo de data; "Cancelar" não aparece com o teclado aberto |
| sem captura | <img src="f43-capturas/fm1.png" width="280"> | Tela não implementada |

## Execução

| Comando | Saída |
|---|---|
| `npm --prefix apps/mobile test -- --testPathIgnorePatterns=real-api` | 199 suítes, 1681 testes passaram |
| `npm --prefix apps/mobile test -- qa/f43-real-api` | 8 de 8 |
| `npm --prefix apps/mobile test -- f43-qa-real-api` | 17 de 17 (2 são `it.failing`: QA-01 e QA-04) |
| `npm --prefix apps/mobile run lint` | 0 erros, 47 avisos |
| `npm --prefix apps/mobile run typecheck` | sem erro, após corrigir o próprio teste de QA |
| `node --test docs/design/f43-spec.test.mjs` | 11 de 11 |

README principal: não alterado nesta etapa, porque o QA não mudou comportamento.
