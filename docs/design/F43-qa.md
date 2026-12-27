# F43: QA do front mobile de Financeiro (CRIVO, 2026-12-26, segunda rodada)

A feature **não está concluída**. A aprovação é da pessoa responsável.
Os frames da F29 seguem como "AGUARDANDO APROVAÇÃO" em `F29-prototipo-financeiro.md`.

Frames: Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção `356:7911` (exportados em `f43-capturas/`).
Capturas desta rodada: `F43-capturas-qa/rodada-2/`.

## Como foi verificado

- iPhone 17 Pro Max (simulador), iOS 26.5, Expo Go.
- API Java e MySQL 8.4 locais, dados fictícios. Um proxy local simulou queda, lentidão, 401 e resposta perdida.
- Os toques foram disparados por código, com um driver temporário removido antes do commit. Nada foi tocado à mão.
- Leitor de tela: só a árvore de acessibilidade e as chamadas de anúncio do app. **VoiceOver não roda no simulador.**

## Critérios US-FIN-FRONT

Passou: atendido com evidência. Parcial: parte atendida ou parte sem verificação. Falhou: não atendido.

| # | Critério | Evidência vista | Falta ou não verificado | Resultado |
|---|---|---|---|---|
| 1 | Lista de parcelas | Simulador e API real: valor previsto, vencimento, n/total, status | | Passou |
| 2 | Quatro status | API real e simulador: Pendente, Parcial, Paga, Atrasada, em texto e ícone | | Passou |
| 3 | Selo Atrasada | Cor primária, texto "Atrasada" também no rótulo acessível; termo igual no Início | VoiceOver | Parcial |
| 4 | Filtro ATRASADO | `GET /parcelas?status=ATRASADO` 200 no proxy | Lista antiga na troca (QA-07) | Passou |
| 5 | Pagamento integral | API real: um POST em PIX, parcela PAGO | | Passou |
| 6 | Parcial e depois integral | API real: Parcial e depois Paga | | Passou |
| 7 | Formas de pagamento | Quatro opções; escolhida com ícone de marcação | Palavras quebram com fonte grande (QA-09) | Passou |
| 8 | Validação do pagamento | Três mensagens por campo, foco no valor, nada enviado | Foco na forma e na data, no aparelho | Passou |
| 9 | 422 acima do saldo | Mensagem da API no campo valor, dados mantidos | | Passou |
| 10 | Envio único | "Registrando…" desabilitado; toque duplo com rede lenta gera um POST | | Passou |
| 11 | Lançamentos por período | Simulador e API real: valor, data, descrição, tipo | Lista antiga na troca (QA-07) | Passou |
| 12 | Filtro por tipo | Tipo em texto em cada item | Não há filtro ENTRADA/SAIDA | Parcial |
| 13 | Origem do lançamento automático | "Pagamento da OS", valor, data, OS; sem edição | Número da parcela não vem no contrato | Parcial |
| 14 | Período invertido | Mensagem no campo "Até", anunciada, nenhuma chamada, lista intacta | | Passou |
| 15 | Lançamento manual | `FinanceiroController` só tem GET; POST responde 404/405 | Não implementado | Falhou |
| 16 | Validação do lançamento manual | | Não implementado | Falhou |
| 17 | Estados vazios | Parcelas e lançamentos, carga inicial e por período | Sem atalho para lançamento manual | Parcial |
| 18 | Carregando | Carga inicial das duas listas e do detalhe, anunciada | Sem indicador na troca de filtro (QA-07); VoiceOver | Parcial |
| 19 | Erro de conexão | Carga inicial, detalhe e pagamento: aviso e nova tentativa | Na troca de filtro não há nova tentativa (QA-07); VoiceOver | Falhou |
| 20 | Erros tipados | 422, 409 (teste de componente), 401, conexão | | Passou |
| 21 | Sessão expirada | 401 no Financeiro: login com aviso, sem valores; ao reabrir, login e nenhuma chamada | | Passou |
| 22 | Aba Financeiro | Habilitada, rótulo, 62 pt de altura por um quinto da largura | | Passou |
| 23 | Acessibilidade | Papéis, nomes, erros com `alert`; botões não cortam com fonte grande | VoiceOver, teclado físico, foco visível, ordem de foco; QA-09 e QA-10 | Parcial |
| 24 | Componentes base | Leitura do código: reaproveita `components/ui` | | Passou |
| 25 | Camadas ADR-011 | Lint sem erro; busca de fetch, hex e medida fixa sem achado | | Passou |
| 26 | i18n e Intl | Teste da especificação, busca de texto fixo, BRL e datas no simulador | | Passou |
| 27 | Sem armazenar nem logar | Só `session-storage.ts` grava (token e usuário); sem `console`; log da API sem dado pessoal | | Passou |
| 28 | Paridade com a F29 | Tabela abaixo | Divergências sem aceite; F29 sem aprovação; Android | Parcial |
| 29 | Testes de componente | 200 suítes e 1711 testes passam | `installment-list`, `payments-section` e `garage-placeholder` (F54) sem teste próprio | Parcial |

## Achados abertos

### QA-07 (Alta): trocar o filtro ou o período mantém a lista anterior
Passos A: Financeiro > Parcelas; cortar a rede; tocar em "Parciais".
Passos B: Lançamentos; aplicar 01/01/2020 a 31/01/2020 (vazio); cortar a rede; aplicar 01/12/2026 a 26/12/2026.

Esperado: carregando e, na falha, erro com "Tentar novamente".
Obtido A: a lista anterior fica sob o filtro novo (parcela Pendente em "Parciais"), sem carregando e sem botão de nova tentativa.
Obtido B: "Carregando…" para sempre, sem nenhuma chamada.

Causa: `use-paginated-list.ts`. `useRefreshOnFocus(atualizar)` roda de novo quando `listar` muda e devolve o estado antigo.
A lista antiga já acontece na `main` (vale por leitura para o filtro de Ordens, não testado). O carregando sem fim nasceu nesta branch.

Correção sugerida, testada e revertida (os três `it.failing` passam a "falhar"):

```ts
const atualizarRef = useRef(atualizar);
atualizarRef.current = atualizar;
useRefreshOnFocus(useCallback(() => atualizarRef.current(), []));
```

Teste: `parcels-section.filter-change.test.tsx`.

### QA-09 (Média): palavras quebram no meio com fonte grande
`xcrun simctl ui <udid> content_size accessibility-extra-large`; abrir Lançamentos e o pagamento.
Obtido: "Lançamen/tos", "Dinh/eiro", "Cart/ão", "Bolet/o" (`SegmentedControl`).

### QA-08 (Média): filtros e contador cortados
Com fonte grande, os chips e "4 parcelas" aparecem cortados. Em fonte normal, os chips perdem cerca de 10 pt enquanto "Pagamento registrado." está visível. Causa não determinada.

### QA-10 (Baixa): título truncado com fonte grande
"Registrar pagam…", com as letras cortadas embaixo. O cabeçalho não foi alterado nesta branch.

### QA-11 (Baixa): vazio da carga inicial não é anunciado
O app anuncia "Carregando parcelas…" e "Carregando lançamentos…", mas não o resultado vazio. O vazio por filtro ou período é anunciado.

## Riscos que seguem

- Pagamento em dobro: o app relê a parcela antes de reenviar (verificado), mas só a chave de idempotência na API elimina o risco.
- Pagamentos de mesmo valor e data ficam indistinguíveis na lista de lançamentos.
- LGPD: nada novo é coletado. Base legal e retenção em `docs/security/lgpd-registro-dados-pessoais.md`; a de `financeiro.descricao` está como "assumido, confirmar".

## Achados da primeira rodada

| Achado | Situação |
|---|---|
| QA-01 pagamento em dobro | Corrigido; verificado no simulador (nenhum segundo POST) |
| QA-02 lançamento manual | Aberto, depende do backend |
| QA-03 filtro por tipo | Aberto |
| QA-04 envio sem tempo limite | Corrigido; 20 s, verificado por teste |
| QA-05 "Sem descrição" | Corrigido |
| QA-06 "Atrasado" x "Atrasada" | Corrigido |

## Pontos da revisão humana

| Critério | Pedido | Situação |
|---|---|---|
| 3 | VoiceOver e termo único | Termo unificado. VoiceOver não verificado |
| 7 | Marcar a forma escolhida | Feito, com teste |
| 12 | Filtro ENTRADA/SAIDA | Não feito. A lista é paginada e a API não aceita `tipo`: bloqueio do backend |
| 13 | Identificar o pagamento | Valor e data feitos. Parcela falta no contrato |
| 15, 16 | `POST /financeiro` e `git revert 98b94bc` | Não feito: a rota não existe em nenhuma ref |
| 17 | Atalho no vazio | Não feito, depende do 15 |
| 18 | VoiceOver no carregando | Não verificado |
| 19 | Reenvio, tempo limite, `it.failing` | Feito. VoiceOver não verificado. Novo defeito QA-07 |
| 20 | Tipo "conflito" para 409 | Feito, com teste |
| 21 | Provar o 401 | Feito |
| 23 | VoiceOver, teclado externo, botão | Botão corrigido. VoiceOver e teclado não verificados |
| 28 | Paridade em quatro estados | Comparado abaixo. Sem aceite das divergências |
| 29 | Suíte, lint, typecheck | Feito |
| Geral | F29, D1 a D3, F54, Android, tarefas | F29, D1 a D3 e F54 são decisões da pessoa. Android não verificado |

Marcações de tarefa que não batem: 9 marcada como feita, mas a tela foi removida em `98b94bc`; 14 marcada como feita com divergências abertas.

## App ao lado do frame

Lista completa de divergências: `F43-divergencias-f29.md`.

| App | Frame F29 | Diferenças vistas |
|---|---|---|
| <img src="F43-capturas-qa/rodada-2/parcelas-sucesso.png" width="280"> | <img src="f43-capturas/fp1.png" width="280"> | Cinco filtros contra dois; contador sem "em aberto"; selo sem caixa alta |
| <img src="F43-capturas-qa/rodada-2/parc-carregando-inicial.png" width="280"> | <img src="f43-capturas/fp4.png" width="280"> | Indicador nativo |
| <img src="F43-capturas-qa/rodada-2/parcelas-vazio.png" width="280"> | <img src="f43-capturas/fp3.png" width="280"> | Comparar ilustração e botão |
| <img src="F43-capturas-qa/rodada-2/parc-erro-inicial.png" width="280"> | <img src="f43-capturas/fp5.png" width="280"> | Comparar ilustração e botão |
| <img src="F43-capturas-qa/rodada-2/lancamentos.png" width="280"> | <img src="f43-capturas/fl1.png" width="280"> | Sem "Novo lançamento" |
| <img src="F43-capturas-qa/rodada-2/lanc-carregando.png" width="280"> | <img src="f43-capturas/fl3.png" width="280"> | Sem "Novo lançamento" |
| <img src="F43-capturas-qa/rodada-2/lanc-vazio-inicial.png" width="280"> | <img src="f43-capturas/fl2.png" width="280"> | Sem "Novo lançamento" |
| <img src="F43-capturas-qa/rodada-2/lanc-erro-inicial.png" width="280"> | <img src="f43-capturas/fl4.png" width="280"> | Comparar ilustração e botão |
| <img src="F43-capturas-qa/rodada-2/detalhe-pagamento.png" width="280"> | <img src="f43-capturas/fd1.png" width="280"> | Sem número da parcela |
| <img src="F43-capturas-qa/rodada-2/pag-invalido.png" width="280"> | <img src="f43-capturas/fr5.png" width="280"> | Campo de data; seletor segmentado; sem anel de foco petróleo |
| <img src="F43-capturas-qa/rodada-2/pag-excede.png" width="280"> | <img src="f43-capturas/fr1.png" width="280"> | Campo de data; "Cancelar" sob o teclado |
| sem captura | <img src="f43-capturas/fm1.png" width="280"> | Tela não implementada |

### Outras evidências

| Captura em `rodada-2/` | O que mostra |
|---|---|
| `filtro-atrasadas`, `pag-form`, `pag-carregando`, `pag-conexao`, `pag-sucesso` | Filtro e fluxo do pagamento |
| `lanc-periodo-invertido` | Critério 14 |
| `parc-carregando`, `parc-erro`, `lanc-preso` | QA-07 |
| `chips-1` | QA-08 |
| `fonte-parcelas`, `fonte-lancamentos`, `fonte-pagamento-fim` | QA-08, QA-09, QA-10 |

## Execução

| Comando (na raiz do projeto) | Saída |
|---|---|
| `npm --prefix apps/mobile test -- --testPathIgnorePatterns=real-api` | 200 suítes, 1711 testes passaram |
| `npm --prefix apps/mobile test -- parcels-section.filter-change` | 3 de 3 (`it.failing`, QA-07) |
| `npx jest qa/f43-real-api` (em `apps/mobile`) | 8 de 8 |
| `npx jest qa/f43-qa-real-api` (em `apps/mobile`) | 17 de 17 |
| `npm --prefix apps/mobile run lint` | 0 erros, 48 avisos |
| `npm --prefix apps/mobile run typecheck` | sem erro |
| `npm --prefix apps/mobile run format:check` | sem diferença |
| `node --test docs/design/f43-divergencias.test.mjs docs/design/f43-spec.test.mjs` | 16 de 16 |

Sem cobertura: VoiceOver, teclado físico, Android, toque manual, testes Java (a branch não altera `apps/api`), demais testes `real-api` (F36, F54).
