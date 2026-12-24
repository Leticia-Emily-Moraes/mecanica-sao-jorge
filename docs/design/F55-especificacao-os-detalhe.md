# F55 · Especificação de UI: detalhe da OS, itens, status, desconto e parcelas

Autoria: ESQUADRO (etapa 2 de 4, OP-002).

Fontes:
- Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção `170:2912` (F28), lido em modo somente leitura. Nada foi alterado.
- `docs/design/F28-prototipo-os.md` e `docs/design/F28-textos-i18n.md`
- `docs/architecture/F55-mapa-contratos-os-detalhe.md` (B1 a B4, H1 a H6)
- `apps/mobile/src` (componentes, tokens, textos e formatadores)

## Situação da aprovação

A missão chama os frames da F28 de aprovados. O repositório registra a F28 como **não aprovada** (`F28-prototipo-os.md`: "AGUARDANDO APROVAÇÃO") e não há registro de aprovação posterior. O ADR-056 exige a aprovação antes do front. Esta especificação não redesenha nenhum frame, mas a aprovação precisa ser confirmada e registrada por quem decide.

## 0. O que falta

Estado do código em 2026-12-24 (alterações locais). Paridade em `F55-paridade.md`.

### 0.1 Inclusão e remoção de itens (implementado; corrigir)

Textos, tokens e estados: seções 4, 8, 10 e 12.

- No reenvio, limpar a faixa de erro antes de "Adicionando…" (`use-order-item-editor.ts`, `enviar`). Isso também permite reanunciar uma segunda falha igual (inferido do código, não testado com leitor de tela).
- Seletor do catálogo: barra de status escura sobre o fundo claro.

### 0.2 Desconto (não implementado)

Tela inteira (D11, D12, D22, D23), aberta por "Editar" na linha Desconto. Mostrar "Editar" só com OS editável e ao menos um item.

Fluxo: Detalhe → Editar → campo preenchido com o desconto atual → Salvar desconto → Detalhe + "Desconto salvo." Cancelar ou voltar não grava.

Hierarquia: cabeçalho → totais → campo → aviso do máximo → faixa de erro → Salvar desconto → Cancelar.

Reaproveitar: `OrderFormLayout`, `OrderTotalsCard` (ganha `onEditarDesconto` opcional), `TextField` (`keyboardType="decimal-pad"`), `Button`, `InlineAlert`, `InlineNotice`. Nenhum componente novo.

Regras:
- Máximo = `subtotalServicos + subtotalPecas`, comparado em centavos.
- `lerDecimal` devolve nulo para campo vazio: tratar vazio como 0 antes de chamá-lo.
- A prévia do total muda só com valor válido. Depois de salvar, vale o total da API.
- `PATCH /ordens-servico/{id}/desconto {desconto}`: 422 vai para o campo; 409 volta ao detalhe relido com `os.detalhe.erro.statusNaoEditavel`.

| Estado | Tela | Texto |
|---|---|---|
| carregando (salvando) | D22: botão com `loading`, Cancelar desabilitado | `os.desconto.salvando` "Salvando…" |
| vazio | campo vazio | vale R$ 0,00 |
| erro de valor | D12: erro no campo, foco no campo, faixa | `os.desconto.erro.acimaDoMaximo`, `os.desconto.erro.invalido`, `os.desconto.erro.resumo` |
| erro ao salvar | D23: faixa e "Tentar novamente", valor mantido | `os.desconto.erro.salvar` |
| sucesso | volta ao detalhe relido | `os.desconto.sucesso` "Desconto salvo." |

Outros textos: `os.desconto.titulo` "Desconto da OS #{numero}", `os.desconto.campo.rotulo` "Desconto (R$)", `os.desconto.aviso`, `os.desconto.salvar`, `os.desconto.cancelar`, `os.desconto.editar` "Editar desconto" (nome acessível). Nenhuma chave `os.desconto.*` existe hoje em `order-detail-strings.ts`.

Tokens: `color.action.primaryBackground` (Salvar), `color.border.default` (campo), `color.surface.errorTint`, `color.border.errorBanner`, `color.text.errorOnBanner` (erro), `spacing.md` e `spacing.s12`, `minTouchTarget` 48.

Ícones: `chevron-back` (voltar), `information-circle-outline` (aviso), `warning-outline` (erro). Escondidos do leitor.

Acessibilidade: foco Voltar → campo → Salvar → Cancelar; alvo de "Editar" 48; ao voltar, foco em "Editar"; erro anunciado assertive e ligado ao campo; sucesso e "Salvando…" polite; anunciar o total quando mudar; erro com ícone e texto, não só cor.

### 0.3 Parcelas: geração e consulta

Pode entrar agora: título "Parcelas" com `os.detalhe.parcelas.aviso` (OS não finalizada) ou `os.detalhe.parcelas.cancelada` (CANCELADA). As chaves já existem e nenhum componente as usa. `SectionTitle` (estilo de 18, C1) + `InlineAlert tone="info"`.

Bloqueado (B1 a B4, seção 9). Referência para quando destravar:

| Estado | Consulta (dentro do detalhe) | Geração (tela) |
|---|---|---|
| carregando | P4: `os.parcela.carregando` | botão "Gerar parcelas" com `loading` |
| vazio | P3: `os.parcela.vazio.titulo`, `.descricao`, `.acao` | não se aplica |
| erro | P5: `os.parcela.erro.titulo` + Tentar novamente | P11: `os.parcela.gerar.erro`, dados mantidos |
| sucesso | P12: `os.parcela.numero`, `.venceEm`, `.valorPrevisto`, `.status.*` | volta ao detalhe com a lista relida |

Geração: `numeroParcelas` 1 a 12. A API pede periodicidade e dia do vencimento, não "Primeiro vencimento": depende de decisão. `os.parcela.gerar.vencimento`, `.previa`, `.previaLinha` e `.centavos` só valem se a API mudar.

Tokens: cartão `color.surface.default` + `color.border.divider`; status com texto em selo (`StatusBadge`). Ícones: `warning-outline` no erro. Acessibilidade: cada parcela é um bloco lido de uma vez, com o status em texto; título com papel de cabeçalho; carregando polite, erro assertive; alvo 48.

Valores em `formatarMoeda`, datas em `formatarDia`.

## 1. Fluxo

    Lista (F42) → toque no cartão → Detalhe (ordens-servico/[ordemId])
      Detalhe → Alterar status (tela) → escolher → Confirmar transição → Detalhe + aviso
                                      → CANCELADA → tela de confirmação → Detalhe + aviso
      Detalhe → Adicionar serviço | peça (folha inferior) → Adicionar à OS → Detalhe + aviso
      Detalhe → lixeira do item → diálogo "Remover item?" → Detalhe + aviso
      Detalhe → Desconto · Editar (tela) → Salvar desconto → Detalhe + aviso
      Detalhe (FINALIZADA) → Configurar parcelamento (tela) → Gerar parcelas → Detalhe
                             BLOQUEADO: ver seção 9

A rota leva só o `ordemId` (ADR-029); o status fica em `ordens-servico/[ordemId]/status`. Ao voltar para o detalhe e depois de qualquer escrita, reler a OS (H5).

## 2. Hierarquia do detalhe (ordem visual, de leitura e de foco)

1. Cabeçalho: voltar, "OS #{numero}", selo de status
2. Resumo: Cliente, Veículo, Aberta em, Previsão, Problema
3. Alterar status
4. Serviços: título, nota de valor congelado, itens, Adicionar serviço
5. Peças: título, itens, Adicionar peça
6. Totais: Serviços, Peças, Desconto (Editar), Total
7. Parcelas

## 3. Regras de exibição por status

| Status | Alterar status | Adicionar, remover, Editar desconto | Parcelas |
|---|---|---|---|
| ABERTA, EM_ANALISE, AGUARDANDO_PECA, EM_ANDAMENTO | sim | sim | aviso "ficam disponíveis quando a OS for finalizada" |
| FINALIZADA | sim (só ENTREGUE) | não; aviso `os.detalhe.finalizada.aviso` | seção de parcelas (bloqueada) |
| ENTREGUE | não; aviso `os.detalhe.entregue.aviso` | não | seção de parcelas (bloqueada) |
| CANCELADA | não; aviso `os.detalhe.cancelada.aviso` sem data e motivo | não | `os.detalhe.parcelas.cancelada` |

- Uma função só, `osPermiteEdicao(status)`, decide a coluna do meio. Ações ficam **ausentes**, não desabilitadas.
- "Alterar status" aparece quando `GET /transicoes` devolve lista não vazia.

## 4. Tokens: Figma → código

| Uso | Figma | `theme/tokens.ts` |
|---|---|---|
| fundo de tela | `color/grey/96` #F7F5F2 | `color.surface.background` |
| cartão | `color/white/solid` #FFFFFF | `color.surface.default` |
| contorno de cartão e divisor | `color/orange/87` #E2DEDA | `color.border.divider` |
| borda de campo e opção | `color/border/default` #8C8780 | `color.border.default` |
| texto principal | `color/cyan/18` #1E3A3F | `color.text.primary` |
| texto de apoio | `color/grey/42` #6E6A66 | `color.text.secondary` |
| cabeçalho | `color/cyan/18` | `color.surface.brand` |
| ação primária | `color/red/47` #B5453D | `color.action.primaryBackground` |
| faixa de erro | #F6E7E5 / #E2B5B0 / #923631 | `color.surface.errorTint` / `color.border.errorBanner` / `color.text.errorOnBanner` |
| fundo da folha e do diálogo | cyan/18 a 55% | `color.surface.overlay` |
| selos | ver F28 | `color.status.*` e `color.feedback.success`, via `StatusBadge` + `tomDoStatusDaOs` |

Nenhum token de cor novo.

| Texto | Figma | Token |
|---|---|---|
| título do cabeçalho | Barlow Condensed SemiBold 21 | `typography.appBarTitle` |
| título de grupo | Barlow Condensed SemiBold 18 | `typography.orderNumber` (mesmos valores; `SectionTitle` usa 15, ver C1) |
| "Total" e total | Barlow Condensed SemiBold 20 | `typography.stateTitle` |
| rótulo do resumo | Inter Regular 12 | `typography.caption` |
| valor do resumo, rótulo dos totais | Inter Medium/Regular 14 | `typography.rowValue` / `rowLabel` |
| total do item | Inter SemiBold 14 | `typography.label` |
| botão | Inter SemiBold 15 | `typography.button` |
| aviso | Inter Medium 14 | `typography.banner` (Regular 14, ver C2) |

Medidas lidas (360 de largura):
- conteúdo: padding 16, gap 12 (`spacing.md`, `spacing.s12`)
- grupo: gap 8 (`spacing.sm`)
- resumo e totais: padding 12, gap 6, raio 8, borda 1
- resumo: coluna de rótulo 84, gap 8
- linha de item: 328×60, padding 10/2/10/12, gap 8, raio 8; lixeira 44×44
- botão: 328×50, raio 8, borda 1,5 no secundário
- opção de status: 328×64, padding 12/14, gap 12, borda 1 (selecionada 2 petro)
- folha: padding 16, gap 12; diálogo: 328 de largura, padding 16, gap 12, raio 10
- aviso: padding 12, gap 10
- área de toque no app: `minTouchTarget` 48

## 5. Componentes

Reaproveitados:
- `ScreenHeader`, `DetailScroll`, `InfoCard`, `StatusBadge`, `Button` (`primary`, `secondary`, `loading`)
- `InlineNotice` (sucesso), `InlineAlert` (erro e informação), `StateView`, `ErrorState`, `NotFoundState`
- `TextField`, `SelectField`, `PickerSheet`, `IconButton`, `SectionTitle`
- `ConfirmDialog` com `confirmFirst`: é exatamente o D5 (Remover item em cima, Manter item embaixo, sem X)
- padrão de seletor de `order-client-field`

Novos, porque nenhum existente resolve:

| Componente | Justificativa |
|---|---|
| `order-item-row` | nome, "quantidade × valor", cadeado, subtotal e lixeira; `ListRow` e `ListCard` são de navegação |
| `order-totals-card` | divisor e "Total" em destaque (o "Editar" ainda falta); `InfoCard` não tem |
| `order-add-item-sheet` + `ui/bottom-sheet` | folha inferior com dois campos e ações (D9, D14); `PickerSheet` é lista em tela cheia |
| `status-option-group` | radio com selo e ajuda (T1); `SegmentedControl` e `FilterChips` não comportam |
| `order-parcel-card` | ainda não existe; só quando as parcelas destravarem |

A folha troca para o seletor (`PickerPanel`) dentro do mesmo `Modal`, para não empilhar dois no iOS.

## 6. Frame por frame

### 6.1 Detalhe

| Frame | Nó | Reproduzir |
|---|---|---|
| D1 | `179:3257` | base: cabeçalho, resumo, Alterar status, itens com lixeira, botões de adicionar, totais com "Editar", aviso de parcelas |
| D2 | `181:3392` | carregando: cabeçalho e "Carregando a OS…" |
| D3 | `181:3525` | erro: título, "Verifique a internet…", Tentar novamente, Voltar para a lista |
| D4 | `179:3487` | sem itens: `servicos.vazio`, `pecas.vazio`, botões de adicionar, totais zerados sem "Editar", aviso de parcelas |
| D5 | `181:3664` | diálogo de remoção |
| D6 | `179:3655` | ENTREGUE com parcelas: sem ações; resumo financeiro fora do escopo |
| D7 | `179:3845` | CANCELADA: sem ações e sem data ou motivo |
| D8 | `181:3732` | igual ao D1 após falha de ação, com faixa de erro |
| D10 | `225:5316` | FINALIZADA com 3 parcelas (bloqueado) |
| D13 | `226:5496` | ENTREGUE (#0213), exemplo de totais; parcela bloqueada |
| D15 | `315:6710` | **referência para a linha "Previsão"** |
| D16 | `315:7338` | EM_ANALISE após abrir a análise: aviso "Status alterado para Em análise." |
| D17 | `315:7428` | CANCELADA, sem data ou motivo |
| D24 | `328:7447` | CANCELADA, sem data ou motivo |
| D25 | `328:7645` | EM_ANALISE (#0209); "Desconto · Editar − R$ 0,00" quando há itens |
| D26 | `328:7802` | AGUARDANDO_PECA (#0208); mesmo desconto zerado |
| D27 | `328:7945` | aviso de sucesso: passou para aguardando peça |
| D28 | `328:8010` | aviso de sucesso: voltou para em andamento |
| D29 | `328:8078` | ENTREGUE agora (#0212): sem Alterar status |
| D30 | `328:8164` | EM_ANALISE (#0211) com Previsão e aviso de sucesso |

D16 e D25 a D30: conferidos por nome e textos, sem captura de imagem. Conferir cada um contra a seção 3 antes de fechar a paridade.

### 6.2 Folhas de item

| Frame | Nó | Reproduzir |
|---|---|---|
| D9 | `181:3796` | "Adicionar serviço": Serviço *, Quantidade *, valor congelado, Adicionar à OS, Cancelar |
| D14 | `315:7056` | o mesmo para peça |
| D18, D20 | `329:7655`, `329:7731` | salvando: "Adicionando…", "Cancelar" desabilitado |
| D19, D21 | `329:7684`, `329:7760` | erro: faixa e "Tentar novamente" (ver C9) |

### 6.3 Desconto (tela inteira)

| Frame | Nó | Reproduzir |
|---|---|---|
| D11 | `226:5374` | cabeçalho "Desconto da OS #{numero}", totais, campo "Desconto (R$)", aviso com o máximo, Salvar desconto, Cancelar |
| D12 | `226:5437` | valor acima do máximo: erro no campo, faixa de erro, foco no campo |
| D22 | `329:7790` | salvando |
| D23 | `329:7853` | erro ao salvar |

### 6.4 Status

| Frame | Nó | Reproduzir |
|---|---|---|
| T1 | `182:3644` | "Alterar status": status atual, "Escolha o próximo status", opções de `/transicoes`, Confirmar transição, Cancelar |
| T2 | `182:3800` | estado final: só se a rota for aberta direto (ver C6) |
| T3 | `182:3935` | confirmação de cancelamento, sem campo de motivo |
| T4 | `182:4077` | salvando |
| T5 | `182:4235` | erro ao salvar |
| T6 | `182:4396` | retorno ao detalhe FINALIZADA com aviso de sucesso |
| T7 | `182:4468` | matriz de referência, não é tela |
| T8 | `315:7217` | escolha do próximo status, origem ABERTA |
| T9 | `315:7287` | confirmação de cancelamento, sem campo de motivo |
| T10, T11, T13 | `328:8464`, `328:8536`, `328:8670` | opções com origem EM_ANALISE, AGUARDANDO_PECA e ABERTA |
| T12 | `328:8603` | origem FINALIZADA: **sem** CANCELADA (C5) |

### 6.5 Parcelas (bloqueado, seção 9)

| Frame | Nó | Situação |
|---|---|---|
| P2 | `185:3944` | formulário; campos divergem do contrato (B4) |
| P3, P4, P5 | `185:4096`, `185:4135`, `185:4161` | vazio, carregando e erro: usar dentro da seção do detalhe |
| P11 | `185:4808` | erro ao gerar |
| P12 | `225:5413` | parcelas geradas; "Registrar pagamento" e resumo financeiro fora do escopo |

## 7. Divergências

### 7.1 Figma × contrato

| # | Figma | Contrato | O que a tela faz |
|---|---|---|---|
| C3 | D1 não mostra Previsão (só D15 e D30 mostram) | `previsaoEntrega` data ou nulo; critério 1 pede | linha "Previsão" após "Aberta em"; nulo mostra `os.cartao.semPrevisao` em cinza |
| C4 | D7, D17, D24, T3, T9: data e motivo do cancelamento | não existem | omitir campo, data e motivo; usar textos propostos da seção 8 |
| C5 | T12 e T7: FINALIZADA → CANCELADA | só FINALIZADA → ENTREGUE | montar opções só com `/transicoes` |
| C6 | T2: tela de estado final | ENTREGUE e CANCELADA não têm botão no detalhe | manter só como defesa (lista vazia); o título fala em "entregue" e a segunda frase cobre também as canceladas |
| C7 | D5: "total passa de R$ 455,00 para R$ 285,00" | DELETE devolve 204, sem prévia | ver abaixo |
| C8 | D6, D10, D29, P12: Recebido, Em aberto, Pago, Saldo, Registrar pagamento | sem contrato (F07, F22, F43) | não exibir |
| C9 | D19, D21: "Tentar novamente" | POST de item não é idempotente | em falha de rede, reler a OS antes; se o item entrou, fechar e avisar sucesso; senão, reenviar |
| C10 | P2: "Primeiro vencimento" 24/12/2026 e prévia | `periodicidade` + `diaVencimento`; sem prévia | B4, decisão pendente |
| C11 | P3 a P5: tela "Parcelas" própria | sem GET de parcelas | B2; seção dentro do detalhe (decisão registrada na F28) |
| C12 | D12: aviso do máximo antes de enviar | 422 `OS_DESCONTO_MAIOR_QUE_ITENS` | validar no app com `subtotalServicos + subtotalPecas` e tratar o 422 |

C7: o critério é a API como fonte dos totais, mas este texto é uma **prévia**. Recomendação: manter a frase aprovada, calculando em centavos inteiros (`totalAtual − subtotal do item`); depois da remoção, só o total relido da API vale. Se `desconto > soma que sobra`, não abrir o diálogo de confirmação com total negativo: mostrar `os.detalhe.item.remover.descontoImpede`.

### 7.2 Dentro do próprio Figma (não corrigido)

- D15 e D30: a camada do cabeçalho se chama "Cabeçalho / OS #0210", mas o texto visível é "OS #0211". Só o nome da camada está errado.
- D8 não tem "Editar" no desconto nem o título "Parcelas" do D1. Seguir o D1.
- D13: instância chamada "Parcela 1 de 3 — PAGO" com texto "Parcela 1 de 1".
- D4 oculta "Editar" com total zero; D25 e D26 mostram com desconto zero. Regra: mostrar "Editar" quando editável e há ao menos um item.

### 7.3 Figma × código existente (seguir o repositório)

| # | Figma | Código |
|---|---|---|
| C1 | título de grupo 18 | `SectionTitle` 15, caixa alta: usar estilo de 18 no detalhe, sem alterar `SectionTitle` |
| C2 | aviso Inter Medium 14, contorno petro (D1) | `InlineAlert tone="info"` e `typography.banner` Regular: manter o componente |
| C13 | campo 48 de altura | `size.field` 46, toque 48 |
| C14 | foco petro 2 px (recomendação F28) | `TextField` usa primary 2 px no foco: manter |
| C15 | diálogo com título SemiBold 20 | `dialogTitle` Bold 22: manter |

## 8. Textos

As chaves `os.detalhe.*`, `os.desconto.*`, `os.status.*`, `os.cancelar.*` e `os.parcela.*` de `F28-textos-i18n.md` valem como estão e entram em `i18n/order-detail-strings.ts`. Exceções: não usar `os.cancelar.motivo` (sem contrato).

**Propostos pela F55, fora da F28, aguardando aprovação:**

| Chave | Texto |
|---|---|
| `os.detalhe.naoEncontrada.titulo` | OS não encontrada |
| `os.detalhe.naoEncontrada.descricao` | Ela pode ter sido removida ou o endereço está errado. |
| `os.detalhe.cancelada.avisoSemMotivo` | Esta OS foi cancelada e não pode ser alterada. |
| `os.status.cancelada.ajudaSemMotivo` | Encerra a OS. Não dá para voltar atrás. |
| `os.detalhe.item.adicionado` | Item adicionado à OS. |
| `os.detalhe.item.removido` | Item removido da OS. |
| `os.detalhe.item.removendo` | Removendo… |
| `os.detalhe.item.rotulo` | {nome}, {quantidade} vezes {valor}, total {subtotal}, valor congelado |
| `os.detalhe.total.anuncio` | Total atualizado: {total} |
| `os.detalhe.item.remover.descontoImpede` | Não é possível remover: o desconto ficaria maior que os itens. Reduza o desconto primeiro. |
| `os.detalhe.item.quantidade.invalida` | Informe um número inteiro maior que zero. |
| `os.detalhe.item.escolher.servico` | Escolha o serviço. |
| `os.detalhe.item.escolher.peca` | Escolha a peça. |
| `os.detalhe.item.catalogoVazio.servico` | Nenhum serviço ativo no catálogo. |
| `os.detalhe.item.catalogoVazio.peca` | Nenhuma peça no catálogo. |
| `os.detalhe.erro.estoque` | Estoque insuficiente para esta quantidade. |
| `os.detalhe.erro.itemInativo` | Este item está inativo no catálogo. Escolha outro. |
| `os.detalhe.erro.itemNaoExiste` | Este item não existe mais. Atualizamos a tela. |
| `os.detalhe.erro.statusNaoEditavel` | O status da OS mudou e ela não aceita mais alterações. Atualizamos a tela. |
| `os.detalhe.erro.valorLimite` | O total da OS passaria do limite permitido. |
| `os.detalhe.erro.gravacaoSimultanea` | Outra pessoa alterou esta OS. Confira os dados e tente de novo. |
| `os.status.erro.transicao` | Essa mudança de status não é mais permitida. Atualizamos as opções. |
| `os.status.carregando` | Carregando opções de status… |
| `os.status.erro.carregar` | Não foi possível carregar as opções de status. |
| `os.status.escolha.obrigatoria` | Escolha o próximo status. |
| `os.status.cancelar.salvando` | Cancelando OS… |
| `os.desconto.erro.invalido` | Informe um valor igual ou maior que zero, com até 2 casas. |
| `os.desconto.sucesso` | Desconto salvo. |

Formatos: dinheiro com `formatarMoeda`, número com `formatarNumeroDaOs`, previsão com `formatarDia`, "Aberta em" com formatador novo em `America/Sao_Paulo` sobre o instante UTC. Entrada com `lerInteiro` (exigir > 0) e `lerDecimal` (campo vazio vale 0).

## 9. Parcelas: bloqueio

B1: a F21 não está na `main`. B2: não há GET de parcelas. B3: a resposta não traz status. B4: "Primeiro vencimento" não existe na API.

Não construir geração nem lista, e não guardar o retorno do POST para simular a lista. Enquanto isso:
- status não finalizado: aviso `os.detalhe.parcelas.aviso`
- CANCELADA: `os.detalhe.parcelas.cancelada`
- FINALIZADA e ENTREGUE: **não renderizar a seção**. Critérios 21 a 23 ficam não atendidos.

Para decidir B4, a opção de menor custo é o P2 pedir "Repetir" (mensal ou semanal) e "Dia do vencimento" (só mensal), sem prévia. Isso muda um frame da F28 e precisa de aprovação.

## 10. Estados

| Área | Carregando | Vazio | Erro | Preenchido / sucesso |
|---|---|---|---|---|
| Detalhe | D2 (`StateView loading`) | D4 | D3 (`ErrorState`); 404 `NotFoundState` sem tentar de novo | D1 |
| Status | T4; texto proposto ao buscar transições | T2 (lista vazia) | T5; 422: reler e refazer opções | volta ao detalhe + `os.status.sucesso` |
| Folha de item | D18, D20; seletor com carregando | catálogo vazio no seletor | D19, D21; 409/422 mostram o motivo | fecha + aviso "Item adicionado" |
| Remover | botão da linha inativo até concluir | não se aplica | faixa no detalhe (D8) | aviso "Item removido" |
| Desconto | D22 | campo vazio = 0 | D12, D23 | volta + "Desconto salvo." |
| Parcelas | P4 | P3 | P5, P11 | P12 (todos bloqueados) |

- Atualização em segundo plano não apaga a tela: manter o conteúdo e avisar se falhar.
- Uma gravação por vez: trava por `ref` em confirmar status, adicionar, remover e salvar (H4). Fechar o diálogo antes de iniciar a remoção.
- Sem rede: erro com "Tentar novamente"; nada é enfileirado.
- 401: fluxo de sessão existente.

## 11. Responsivo

Só 360 foi desenhado. Proposta, não testada:
- abaixo de 600: coluna única, padding 16
- 768 e 1280: coluna central com `layout.contentMaxWidth` (560, padrão do repositório; a F28 sugeria 600)
- folha: largura máxima igual à coluna; diálogo: `layout.dialogMaxWidth` (320)
- fonte ampliada: linha de item e resumo quebram, sem altura fixa; o valor vai para baixo do nome se faltar largura

## 12. Acessibilidade (WCAG 2.2 AA)

### Ordem de foco
- Detalhe: Voltar → Alterar status → (lixeiras) → Adicionar serviço → (lixeiras) → Adicionar peça → Editar desconto
- Status: Voltar → opções → Confirmar transição → Cancelar
- Folha: título → item → Quantidade → Adicionar à OS → Cancelar
- Diálogo: título → mensagem → Remover item → Manter item
- Desconto: Voltar → campo → Salvar desconto → Cancelar

Folha e diálogo usam `accessibilityViewIsModal`, fecham com o voltar do Android e devolvem o foco a quem abriu. Depois de remover, o foco vai para o título da seção, porque a linha deixa de existir.

### Nomes e anúncios

| Elemento | Nome / anúncio |
|---|---|
| voltar | "Voltar" |
| selo | "Status: {status}" |
| linha de item | um bloco: "{nome}, {quantidade} vezes {valor}, total {subtotal}, valor congelado" (chave proposta `os.detalhe.item.rotulo`) |
| lixeira | "Remover {item}" (controle separado do bloco) |
| link "Editar" | "Editar desconto", área 48 |
| opção de status | radio, "{status}, {ajuda}", marcado ou não |
| carregando e sucesso | anúncio polite |
| erro de ação | anúncio assertive; `InlineAlert tone="warning"` |
| total mudou | anunciar "Total atualizado: {total}" (chave proposta `os.detalhe.total.anuncio`) |
| título da tela e das seções | `accessibilityRole="header"` |
| ícones de cadeado e informação | escondidos do leitor |

No iOS, `accessibilityLiveRegion` não anuncia: usar `AccessibilityInfo.announceForAccessibility`, como o `InlineNotice`. Os defeitos da F42 ainda abertos estão na seção 6 de `F55-mapa-contratos-os-detalhe.md`.

### Contraste
Valores já registrados na F28 e em `tokens.ts`, não recalculados aqui: texto de apoio 5,36:1; borda de campo 3,56:1 (branco) e 3,28:1 (fundo); foco petro 11,14:1; texto da faixa de erro 6,26:1; selos com branco de 4,93:1 a 8,55:1. "Cancelar" desabilitado em D18, D20 e D22: 4,01:1 (controle inativo é isento). Status sempre com texto no selo; seleção com borda 2 px e estado do radio, não só cor.

## 13. Dados pessoais

A tela exibe nome do cliente, placa e descrição do problema (texto livre). Manter só em memória, sem log, cache em disco ou parâmetro de rota. Base legal e retenção: `docs/security/lgpd-registro-dados-pessoais.md` e o mapa da F55 (5 anos após ENTREGUE ou CANCELADA, provisório até a contabilidade confirmar). O texto do problema é renderizado como texto puro.

## 14. Não verificado

- Aprovação da F28.
- Imagem de todos os frames: capturei D1, D5, D14 e P12; medi D1, D5, D9, D10, D12, T1 e P2; dos demais li textos e componentes.
- Leitor de tela, fonte ampliada, 768 e 1280: nada testado.
- Paridade de desconto e parcelas: não existem no app. O restante está em `F55-paridade.md`.
