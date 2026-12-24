# F28 — Protótipo de alta fidelidade das Ordens de Serviço (Figma)

- Autor: ESQUADRO (rota: ESQUADRO → CRIVO)
- Data: 2026-11-24; revisado em 24/11 e, após os retornos da pessoa de 24/12 (08:47 e 09:26), em 2026-12-24
- Feature: F28, critérios US-PROTO-OS-01 a 25 do PRD da BUSSOLA
- PRD: `docs/product/F28-prototipo-os.md`; recebido da F29: `docs/product/F29-recebido-da-F28-registro-pagamento.md`; textos e chaves: `docs/design/F28-textos-i18n.md`
- Figma: <https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=170-2912>. Um frame abre trocando o fim do link: nó `172:2928` vira `?node-id=172-2928`
- Capturas: `docs/design/f28-capturas/` (uma por frame, nomeada pelo código)
- Estado: **entregue ao Figma, AGUARDANDO APROVAÇÃO. Não aprovado.** A F39 não está aprovada, então a F28 não pode ser reapresentada para aprovação (critério 23).

## 0. Resposta à revisão de 24/12 (09:26)

"Captura" é imagem do frame vista nesta rodada; "lido" é leitura por script no arquivo. Nada foi percorrido em modo Present.

| Critério | Pedido | Como ficou |
|---|---|---|
| 1 (frames) | Lista, criar, detalhe, status, parcelas, pagamento e D14, com petro e primary | 93 frames com captura; cores ligadas a variável (seção 8) |
| 2 (quatro estados) | Carregando e erro em D9, D11 e D14; vazio real no pagamento | D18/D19, D22/D23, D20/D21; vazio em P21. Tabela tela × estado na seção 5 |
| 3 (filtro e busca) | "Limpar filtro" em O5, diferente de O7 e de O2 | O5 "Limpar filtro", O7 "Limpar busca", O2 sem nenhuma OS (captura) |
| 4 (transições) | T8 só EM_ANALISE e CANCELADA; criar as que faltavam | T8 (ABERTA) e T13; T10 (EM_ANALISE), T11 (AGUARDANDO_PECA), T12 (FINALIZADA). Captura |
| 5 (status final) | ENTREGUE e CANCELADA sem mudança, com texto | T2, D6, D7, D17, D24 e D29 (texto da D29 alinhado ao da D6 nesta rodada) |
| 6 (Confirmar e Voltar) | T3 abre a mesma OS cancelada; ajuda do motivo | T3 "Confirmar" → D24 (OS #0207); "Voltar" retorna sem mudar status (lido). Ajuda: "O motivo é opcional" |
| 7 (navegação) | Botões ligados, mesma OS, filtro preservado, roteiro | Lido nas reações; roteiro na seção 7. **Present não executado** |
| 8 (nova OS) | Manter a OS nova nas telas abertas dela | N7 → … → D15 → T13 → D30, sempre a #0211 |
| 9 (erros de formulário) | Cliente e previsão vazios; contagem de erros | N11 e N12; "Corrija os 3 campos" / "Corrija 1 campo"; anel no primeiro inválido |
| 10 (totais) | Provar D13 | Captura: R$ 120,00, R$ 90,00, desconto R$ 10,00, total R$ 200,00, valores congelados |
| 11 (desconto) | Erro em texto, total nunca negativo | D11 e D12: "O desconto não pode ser maior que R$ 485,00.", total inalterado |
| 12 (parcelas) | "Ver parcelas": registrar desvio ou redesenhar | A D10 mostra 3 parcelas no próprio detalhe, sem "Ver parcelas": número/total, vencimento, valor e status em texto. O desvio da premissa 1 (lista separada) deixou de existir. **Não há registro de decisão da pessoa; ela precisa confirmar** |
| 13 (vazio de parcelas) | OS não finalizada explica quando aparecem | D1, D4, D15, D16, D25 a D28 e D30 (captura) |
| 14 (pagamento) | Voltar ao detalhe da mesma OS; PAGO e PARCIAL | P18 (R$ 100,00 → PAGO), P16 (R$ 40,00 → PARCIAL), P10 (#0204). Volta à mesma OS; **o Figma não rola até a seção de parcelas** (seção 7) |
| 15 (validação) | P13 e P19 com erro por campo | Captura: valor vazio e sem forma (P13), zero (P19); nada registrado. Cancelar usa `financeiro.pagamento.cancelar` |
| 16 (formulário comum) | Seguir a D1: mestre na seção da F29 | O mestre `184:3835` está na seção `329:8689` (F29), com 14 instâncias: 10 na F28 e 4 na F29. **D1 sem registro de decisão da pessoa** |
| 17 (contraste, foco, alvo) | Foco visível em Present; medir | O14 e O15 mostram o anel; medições na seção 8. **Present não executado** |
| 18 (anúncios) | `aria-live` em carregando, erro e sucesso | 93 anotações com seção `aria-live` (lido); telas estáticas dizem que não há anúncio ou só descrevem o foco |
| 19 (chaves e formatos) | Chave em todo texto | Anotações com a lista de chaves (lido); dicionário atualizado |
| 20 (dados fictícios) | Conferir nomes, telefones, placas | Só inventados; nenhum telefone (seção 9) |
| 23 (F39) | Só reapresentar com aprovação na seção 12 | **Bloqueado: sem aprovação.** Referência "seção 11" corrigida para 12 no PRD da F28 |
| Observação geral | Pessoa aprova F39 e decide D1 a D5 antes | **A ordem não foi cumprida: nada disso está decidido.** P7 segue provisório (D5); geração só mensal depende da D4 (a F21 prevê semanal) |

## 1. Base dos frames: a F39 não está aprovada

O que verifiquei no repositório: a F39 não tem registro "Aprovado" (`docs/product/F39-redesenho-wireframes-navegacao-figma.md`, seção 12: "Aprovação: não registrada").

**A tarefa 1 está reaberta.** A base foi a referência `FPdB8RymAnN81pbKfizdzE` (componentes, variáveis e a página `20:2132`). Isso foi **escolha minha, não decisão da pessoa**. Com a F39 aprovada, os frames precisam ser revisados contra o wireframe final.

## 2. Acesso ao Figma e origem do conteúdo

- `create_session`, `get_screenshot` e `use_figma` funcionaram. A instrução `figma-use` não pôde ser carregada (sem ferramenta de leitura de recursos); compensei com passos pequenos.
- Ao abrir esta rodada, o arquivo já tinha frames que o documento anterior não registrava (parcelas no detalhe, sem P1; O10 a O15, D18 a D30, T10 a T13, N11, N12, P20 a P23, X1; mestre na seção da F29). Este documento descreve o que está no arquivo hoje.
- Alterado por mim nesta rodada:
  - voltar condicional em 21 cabeçalhos;
  - data do texto da D24 (24/11/2026) e aviso da D29;
  - 31 anotações novas, chaves em todas, textos das anotações de O5, O8, O9, D6, D10, D13, T6;
  - posição dos frames em grade, sem sobreposição; anotação antiga da O6 ocultada;
  - anéis de foco de O14 e O15 ligados a variável;
  - pontos de partida de fluxo em D7, O14 e O15.
- Identificadores de conta e de sessão não são registrados aqui.

## 3. Onde está o trabalho

- Arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132` "02 — Alta fidelidade", **seção `170:2912`** (3200 × 30022).
- 93 frames de tela: 92 com código O, N, D, T ou P (T7 é tabela de referência) e X1 `329:8292`, o aviso "Fora do roteiro" do protótipo.
- Abaixo de cada frame há a anotação `Anotação de acessibilidade — <código>`.
- A camada `Camada de foco (selos numerados, ocultável)` existe em 61 frames e fica oculta. Não há essa camada em D9, D14, D18 a D30, T10 a T13, N11, N12, O10 a O15, P20 a P23 e X1; neles a ordem de foco está só na anotação.

## 4. Componentes e tokens para a ORLA (F42)

### Componentes

| Componente | Nó | Variantes e medidas | Uso |
|---|---|---|---|
| Badge de status | `170:2935` | OS e parcela; altura 23, padding 4/10, raio total | Status sempre com texto |
| Cartão de OS | `172:2925` | 328 × 96, padding 13, gap 6, raio 8 | Lista |
| Cabeçalho | `174:3018` | 360 × 56, padding 0/12/0/10, gap 10 (lista: 16 à esquerda) | Todas as telas; botões de ícone 44 × 44 |
| Botão | `174:3037` | Primário, Secundário, Desabilitado, Carregando; 328 × 50, raio 8 | Um primário por tela |
| Campo de texto | `174:3063` | Padrão, Preenchido, Foco, Erro, Desabilitado; 328 × 70 (erro 91), gap 6 | Formulários |
| Banner / Aviso | `174:3084` | Erro, Sucesso, Informação, Aviso; 328 × 44 ou mais, padding 12, gap 10 | Mensagem de tela |
| Linha de item | `178:3281` | Editável sim/não; 328 × 60, padding 10/2/10/12 | Serviços e peças |
| Opção de status | `182:3643` | Selecionada sim/não; 328 × 64, padding 12/14, gap 12 | Grupo de rádio |
| Cartão de parcela | `184:3829` | Registrar sim (167) ou não (109); padding 12, gap 8 | Seção de parcelas |
| Chip | `184:3834` | Selecionado sim/não; 74 × 44 | Forma de pagamento e filtro |
| **Formulário de pagamento** (mestre provisório; não fazer detach) | `184:3835` | 328 × 262 (310 com erro), gap 12; propriedade "Erro na forma de pagamento" | F28 e F29 |

Nenhum componente, token de cor ou estilo novo foi criado por mim nesta rodada.

### Cores (variáveis do arquivo)

| Papel | Variável | Hex |
|---|---|---|
| Petro: cabeçalho, títulos, borda de botão secundário, foco | `color/cyan/18` | `#1E3A3F` |
| Primary: botão principal, borda de erro | `color/red/47` | `#B5453D` |
| Fundo | `color/grey/96` | `#F7F5F2` |
| Superfície | `color/white/solid` | `#FFFFFF` |
| Texto secundário | `color/grey/42` | `#6E6A66` |
| Placeholder | `color/text/placeholder` | `#6E6A66` |
| Borda de campo | `color/border/default` | `#8C8780` |
| Borda de cartão, fundo desabilitado | `color/orange/87` | `#E2DEDA` |
| Texto de erro | `color/red/38` | `#923631` |
| Fundo de erro | `color/grey/93 3` | `#F6E7E5` |
| Borda decorativa do banner de erro | `color/red/79` | `#E2B5B0` |
| Navegação inferior: ativo / inativo | `color/text/tabSelected` / `color/grey/70` | `#EE8279` / `#B7B2AC` |
| Esqueleto | `color/surface/skeleton` | `#F1F5F9` |
| Placeholder no erro (**aguarda aprovação**) | `color/text/placeholderError` (`209:2039`) | `#66625E` |

Badge (texto branco): ABERTA e PENDENTE `#6E6A66`; EM_ANALISE `#33575D`; AGUARDANDO_PECA e PARCIAL `#8A6A2F`; EM_ANDAMENTO `#2C5258`; FINALIZADA e PAGO `#4D7A58`; ENTREGUE `#3E6E4A`; CANCELADA e ATRASADO `#B5453D`.

A variante Foco do Campo de texto usa borda primary, mas os frames mostram anel petro de 2 px. Recomendo petro na F42 (primary se confunde com erro).

### Tipografia

| Papel | Fonte | Tamanho |
|---|---|---|
| Título do cabeçalho | Barlow Condensed SemiBold, branco | 21 |
| Título de grupo, total, número da OS | Barlow SemiBold | 18, 20, 18 |
| Nome no cartão / botão | Inter Medium / Semi Bold | 15 |
| Valor de campo, nome de item | Inter Regular / Medium | 14 |
| Dinheiro / banner | Inter Semi Bold / Medium | 14 |
| Rótulo de campo, chip | Inter Medium (selecionado Semi Bold) | 13 |
| Texto de apoio | Inter Regular | 12 e 13 |
| Badge / navegação inferior | Inter Semi Bold 12 / Inter 11 | |

Espaçamento: conteúdo com padding 16 e gap 12; grupos com gap 8; cartões de resumo e totais com padding 12, gap 6, raio 8; busca 328 × 46; filtros em linha de 44 com rolagem horizontal, gap 8; navegação inferior 360 × 62; folha inferior (D9, D14) com padding 16, gap 12.

### Fluxo e hierarquia

Lista → (Nova OS → Detalhe) ou (cartão → Detalhe) → Alterar status → Detalhe → Parcelas (no detalhe) → Registrar pagamento → Detalhe.

1. Lista: título e Perfil → busca → filtro → cartões (número e status, cliente, placa e data, valor) → Nova OS → navegação.
2. Criar: aviso de erro → Cliente, Veículo, Problema, Previsão (todos obrigatórios) → Abrir OS → Cancelar.
3. Detalhe: cabeçalho (voltar, número, status) → resumo → Alterar status → Serviços → Peças → Totais → Parcelas.
4. Pagamento: parcela, status e saldo → valor → forma → Registrar pagamento → Cancelar.

### Responsivo

Só a largura 360 foi desenhada. Proposta, **não desenhada nem testada**: abaixo de 600, coluna única em largura total com padding 16; de 600 em diante, conteúdo centralizado com largura máxima de 600; chips continuam rolando; folhas inferiores viram diálogo centralizado; fonte do sistema ampliada quebra linha, sem cortar texto.

### Regras que o desenho não mostra

- Depois de pagar, rolar até a seção de parcelas e levar o foco ao aviso de sucesso.
- O filtro da lista fica no estado da navegação e sobrevive ao voltar.
- Botão em "Carregando" não aceita segundo toque.
- Dinheiro `R$ 1.234,56` e datas `dd/mm/aaaa` com `Intl` (`pt-BR`).
- Status da parcela é calculado pela API, nunca gravado.

## 5. Os frames

Largura 362; a altura é 772 e cresce nos detalhes, conforme o conteúdo. Os dados são **fictícios** (seção 9).

| Grupo | Código | Estado | Nó |
|---|---|---|---|
| Lista | O1 | preenchida | `172:2928` |
| | O2 | vazio (nenhuma OS) | `175:2996` |
| | O3 | carregando | `175:3120` |
| | O4 | erro ao carregar | `175:3238` |
| | O5 | filtro sem resultado (Cancelada) | `175:3367` |
| | O6 | filtrada Em andamento | `310:6042` |
| | O7 | busca sem resultado, com "Limpar busca" | `315:6794` |
| | O8 | filtro Em andamento depois da mudança | `315:7535` |
| | O9 | filtrada Entregue | `315:7647` |
| | O10 | filtrada Aberta | `328:9017` |
| | O11 | filtrada Em análise | `328:9159` |
| | O12 | filtrada Aguardando peça | `328:9301` |
| | O13 | filtrada Finalizada | `328:9443` |
| | O14 | foco visível no cartão | `329:8385` |
| | O15 | foco visível na barra inferior | `329:8478` |
| Criar | N1 | preenchido | `177:3397` |
| | N2 | validação (3 campos) | `177:3549` |
| | N3 | salvando | `177:3706` |
| | N4 | erro ao salvar | `177:3855` |
| | N5 | sucesso | `177:4007` |
| | N6 | cliente sem veículo | `177:4153` |
| | N7 | vazio (formulário antes do preenchimento) | `315:6467` |
| | N8 | carregando clientes e veículos | `315:6636` |
| | N9 | erro ao carregar | `315:6666` |
| | N10 | cliente escolhido | `315:6553` |
| | N11 | validação sem cliente | `328:8834` |
| | N12 | previsão anterior a hoje | `328:8909` |
| Detalhe | D1 | preenchido (em andamento) | `179:3257` |
| | D2 | carregando | `181:3392` |
| | D3 | erro ao carregar | `181:3525` |
| | D4 | vazio (aberta, sem itens) | `179:3487` |
| | D5 | remover item (confirmação) | `181:3664` |
| | D6 | entregue (somente leitura) | `179:3655` |
| | D7 | cancelada (somente leitura) | `179:3845` |
| | D8 | erro ao remover item | `181:3732` |
| | D9 | adicionar serviço | `181:3796` |
| | D10 | finalizada, 3 parcelas | `225:5316` |
| | D11 | editar desconto | `226:5374` |
| | D12 | desconto inválido | `226:5437` |
| | D13 | exemplo de totais | `226:5496` |
| | D14 | adicionar peça, com quantidade | `315:7056` |
| | D15 | nova OS aberta (#0211) | `315:6710` |
| | D16 | depois de abrir a análise | `315:7338` |
| | D17 | cancelada quando estava aberta | `315:7428` |
| | D18 | adicionar serviço, salvando | `329:7655` |
| | D19 | adicionar serviço, erro | `329:7684` |
| | D20 | adicionar peça, salvando | `329:7731` |
| | D21 | adicionar peça, erro | `329:7760` |
| | D22 | desconto, salvando | `329:7790` |
| | D23 | desconto, erro | `329:7853` |
| | D24 | cancelada agora (#0207) | `328:7447` |
| | D25 | em análise (#0209) | `328:7645` |
| | D26 | aguardando peça (#0208) | `328:7802` |
| | D27 | passou para aguardando peça (#0209) | `328:7945` |
| | D28 | voltou para em andamento (#0208) | `328:8010` |
| | D29 | entregue agora (#0212) | `328:8078` |
| | D30 | nova OS em análise (#0211) | `328:8164` |
| Status | T1 | escolher próximo (em andamento) | `182:3644` |
| | T2 | OS em status final | `182:3800` |
| | T3 | cancelar OS (motivo opcional) | `182:3935` |
| | T4 | salvando | `182:4077` |
| | T5 | erro ao salvar | `182:4235` |
| | T6 | sucesso | `182:4396` |
| | T7 | matriz de transições (referência, não é tela) | `182:4468` |
| | T8 | OS aberta: só EM ANÁLISE e CANCELADA | `315:7217` |
| | T9 | cancelar OS aberta (Confirmar e Voltar) | `315:7287` |
| | T10 | a partir de em análise (#0209) | `328:8464` |
| | T11 | a partir de aguardando peça (#0208) | `328:8536` |
| | T12 | a partir de finalizada (#0212) | `328:8603` |
| | T13 | a partir da nova OS aberta (#0211) | `328:8670` |
| Parcelas e pagamento | P2 | gerar parcelas (#0207) | `185:3944` |
| | P3 | vazio (sem parcelamento) | `185:4096` |
| | P4 | carregando | `185:4135` |
| | P5 | erro ao carregar | `185:4161` |
| | P6 | pagamento preenchido | `185:4192` |
| | P7 | acima do saldo (provisório, D5) | `185:4342` |
| | P8 | registrando | `185:4500` |
| | P9 | erro ao registrar | `185:4653` |
| | P10 | pagamento registrado (#0204) | `185:4965` |
| | P11 | erro ao gerar | `185:4808` |
| | P12 | parcelas geradas (#0207) | `225:5413` |
| | P13 | valor vazio e sem forma | `227:5437` |
| | P14 | parcelas a receber (#0205) | `310:6181` |
| | P15 | registrar R$ 40,00 | `310:6281` |
| | P16 | resultado PARCIAL (#0205) | `310:6397` |
| | P17 | registrar R$ 100,00 | `310:6339` |
| | P18 | resultado PAGO (#0205) | `310:6465` |
| | P19 | valor zero | `315:7752` |
| | P20 | parcela escolhida | `329:7936` |
| | P21 | vazio (parcela sem saldo) | `329:8052` |
| | P22 | #0207, parcela 1 | `329:7994` |
| | P23 | parcela paga (#0207) | `329:8120` |

### Estados por tela

| Tela | Preenchido | Vazio | Carregando | Erro | Sucesso |
|---|---|---|---|---|---|
| Lista | O1, O6, O9 a O13 | O2 (sem OS), O5 (filtro), O7 (busca), O8 | O3 | O4 | não se aplica |
| Criar | N1, N10 | N7, N6 | N8, N3 | N9, N4, N2, N11, N12 | N5 → D15 |
| Detalhe | D1 | D4 | D2 | D3, D8 | D15 |
| Adicionar serviço | D9 | não desenhado (catálogo sem serviço) | D18 | D19 | volta ao detalhe |
| Adicionar peça | D14 | não desenhado (catálogo sem peça) | D20 | D21 | volta ao detalhe |
| Desconto | D11 | não se aplica | D22 | D23, D12 | volta ao D1 |
| Status | T1, T8, T10 a T13 | T2 (final) | T4 | T5 | T6, D16, D24 a D30 |
| Parcelas | D10, P12 | P3, D4 | P4 | P5, P11 | P12 |
| Pagamento | P6, P15, P17, P20, P22 | P21 | P8 | P9, P13, P19, P7 | P10, P16, P18, P23 |

## 6. Decisões de design (todas reversíveis)

1. **Parcelas como seção do detalhe** (D10, P12), sem tela própria e sem "Ver parcelas".
2. **Registro de pagamento = instância do mestre `184:3835`.** Sem detach, cópia nem variante criada na F28. O mestre provisório está na seção da F29.
3. **Sem campo de data no pagamento** (D9 do PRD: `pagamentos` não tem coluna de data).
4. **Pagamento acima do saldo bloqueia** (P7), provisório até a decisão D5.
5. **Parcelas só existem para OS FINALIZADA ou ENTREGUE.**
6. **Status da parcela é calculado** (PENDENTE, PARCIAL, PAGO, ATRASADO), em texto e cor. "Hoje" no protótipo: 24/11/2026.
7. **Formas de pagamento:** DINHEIRO, PIX, CARTAO, BOLETO (V2). "Cartão" não separa débito e crédito.
8. **Transições** só com as opções válidas (T7). ENTREGUE e CANCELADA são terminais. EM_ANALISE → EM_ANDAMENTO é leitura minha do fluxo, a confirmar.
9. **Cancelamento (T3 e T9):** botões "Confirmar" e "Voltar"; motivo opcional.
10. **Itens com valor congelado** (cadeado); desconto nunca passa da soma de serviços e peças.
11. **OS finalizada e entregue com itens somente leitura.** Suposição minha.
12. **Alvos de 44 × 44.** O ícone de pessoa na lista é **Perfil** (ADR-014), sem tela nesta feature.
13. **Geração de parcelas só mensal**, até a D4 (a F21 prevê também semanal).

## 7. Navegação e roteiro para o modo Present

Lido por script: **468 reações em 93 frames (458 de clique, 10 de tempo)**; nenhum destino quebrado. 64 frames são alcançáveis clicando a partir de O1; os demais são estados de vazio, carregando e erro, abertos pelos pontos de partida de fluxo. T7 não é tela. **Percorri o caminho só pelo grafo de reações, não em modo Present.**

### Roteiro (abrir "F28 — Fluxo principal" em O1)

1. O1 → "Nova OS" → N8 → N7 → N10 → N1 → salvando (N3) → N5 → D15, OS #0211 aberta.
2. D15 → "Alterar status" → T13 → D30, a mesma #0211 em análise. Voltar → lista.
3. O1 → chip "Em andamento" → O6 → cartão #0207 → D1 → "Alterar status" → T1 → T4 → T6 (Finalizada). Voltar → O8, filtro mantido.
4. T6 → "Configurar parcelamento" → P2 → P12 → "Registrar pagamento" da parcela 1 → P22 → P23, sempre #0207.
5. Recomeçar em O1 → #0207 → "Alterar status" → T1 → CANCELADA → T3 → "Voltar" (status igual) → "Confirmar" → D24, #0207 cancelada.
6. O1 → #0210 (D4) → "Alterar status" → T8: só EM ANÁLISE e CANCELADA.
7. O1 → #0209 (D25) → T10 → D27. O1 → #0208 (D26) → T11 → D28.
8. D10 (#0212) → T12 → D29: entregue, sem alterar status.
9. Fluxo de P14 (#0205): parcela 1 com R$ 40,00 → P16 (PARCIAL); parcela 2 com R$ 100,00 → P18 (PAGO).
10. D6 (#0204) → primeiro "Registrar pagamento" → P6 → P8 → P10.
11. Voltar: a lista respeita o filtro (Todas, Aberta, Em análise, Aguardando, Em andamento, Finalizada, Entregue, Cancelada).

### Limites (abrem X1 "Fora do roteiro", que não altera nada)

Outras abas da navegação; alguns botões de remover; opções CANCELADA e EM_ANDAMENTO de parte das telas T10 a T13; "Alterar status" em D16, D27, D28, D30, P12, P14, P16, P18, P23 e T6; "Registrar" em P20; "Cadastrar veículo" em N6; parte dos botões de serviços em D25 a D28. O Figma não rola até a seção de parcelas depois do pagamento.

## 8. Acessibilidade (medição por script, 93 frames)

- **Texto:** 1.916 trechos medidos contra o fundo efetivo (WCAG 2.2). Abaixo de 4,5:1 só "Cancelar" desabilitado em D18, D20 e D22 (4,01:1; controle inativo, isento em 1.4.3). Entre os ativos da paleta, os pares mais apertados são 4,68:1 (`#EE8279` sobre `#1E3A3F`) e 4,93:1 (`#6E6A66` sobre `#F7F5F2`).
- **Componentes (1.4.11, 3:1):** campo normal 3,28:1; campo com erro 4,97:1 (a borda antiga `#E2B5B0` tinha 1,68:1); cartão de opção de status usa `#8C8780` (3,57:1 sobre branco). Bordas de cartão `#E2DEDA` são decorativas: o cartão se identifica pelo conteúdo.
- **Foco:** petro sobre `#F7F5F2` 11,14:1, sobre branco 12,12:1. Visível em O14 (cartão), O15 (barra inferior, anel branco) e no primeiro campo inválido.
- **Alvo:** 458 nós clicáveis; todos medem 44 × 44 ou mais.
- **Ordem de foco por tela:** nas anotações. Lista: Perfil → Busca → Filtro → cartões → Nova OS → Navegação. Detalhe: Voltar → Alterar status → remover e adicionar serviço → remover e adicionar peça → Editar desconto. Pagamento: Voltar → Valor → Forma → Registrar → Cancelar. Status: Voltar → grupo de opções → Confirmar → Cancelar.
- **Grupos** (filtro, forma, status): um ponto de Tab, setas dentro.
- **Diálogos** (D5, D9, D14): foco entra, fica preso enquanto aberto, fecha com Voltar/Esc e devolve o foco a quem abriu.
- **Rótulo e texto alternativo:** todo campo com rótulo visível; botão de ícone com nome ("Voltar", "Perfil", "Remover <item>", "Editar desconto"); ícones decorativos ocultos do leitor.
- **Anúncios:** erro em `aria-live="assertive"`; carregando e sucesso em `polite`; contagem de resultados da lista em `polite`.
- **Cor não é o único sinal:** erro tem ícone e texto; status tem texto.
- **`color/text/placeholderError`** `#66625E` (5,0:1): **aguarda aprovação da pessoa**.
- **Leitor de tela real (VoiceOver, TalkBack): não testado.**

## 9. Tokens ligados e dados fictícios

- 2.762 preenchimentos e traços sólidos visíveis, todos ligados a variável.
- Dados inventados: clientes Otávio Neves, Cecília Barros, Teodoro Lemos, Valéria Antunes; "Marina" como busca; placas JQP9C07, FNG2H45, MBR3F21, RTK4M81. Nenhum CPF, telefone ou e-mail.
- LGPD: a V2 não tem coluna para motivo nem data de cancelamento, mostrados em D7 e D24. A F20 precisa decidir; o motivo é texto livre e pode conter dado pessoal (registrar base legal e retenção antes de gravar).

## 10. Dúvidas do PRD (nada decidido em nome da pessoa)

| # | Estado |
|---|---|
| D1 (dono do registro de pagamento) | Mestre na seção da F29. **Sem registro de decisão** |
| D2 (transições) | Desenhada a tabela do PRD. Aberta; a F20 fecha |
| D3 (itens e desconto) | Desenhado. Aberta |
| D4 (gerar parcelas) | Só mensal. Aberta |
| D5 (acima do saldo) | P7 bloqueia, provisório. **Aberta** |
| D9 (data do pagamento) | Sem campo. Aberta |
| Critério 12 | Seção no detalhe; falta a pessoa confirmar |

## 11. O que não consegui fazer ou verificar

- **Aprovação da pessoa: não houve. Não aprovado.**
- **F39 não aprovada**: a F28 não deve ser reapresentada antes disso.
- D1 a D5, critério 12 e token `placeholderError`: sem decisão registrada.
- Modo Present e clique real: não executados. Fica com a pessoa (seção 7).
- Leitor de tela real, aparelho físico, 768 e 1280: não testados.
- Catálogo vazio em D9 e D14: não desenhado.
- D8 não tem o link "Editar" do desconto nem o título "Parcelas" que a D1 tem.
- Camada de selos de foco ausente em 32 frames (seção 3).
- Permissão de compartilhamento do link: o MCP não lê.
- Código, telas de Financeiro, edição e estorno, PDF, assinatura, WhatsApp e gateway: fora do escopo.

## 12. Próximo passo

1. O CRIVO confere os frames contra os critérios 01 a 25, com evidência por frame.
2. A pessoa aprova a F39, decide D1 a D5, o critério 12 e o token `placeholderError`.
3. Revisar os frames contra o wireframe final.
4. A pessoa percorre o roteiro em modo Present e aprova ou pede ajustes.
5. A ORLA usa a seção 4 na F42, só depois da aprovação (ADR-007, ADR-056).
