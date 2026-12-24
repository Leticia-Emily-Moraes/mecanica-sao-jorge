# F29 · Protótipo de alta fidelidade de Financeiro

Autoria: ESQUADRO, 2026-12-24. Estado: **AGUARDANDO APROVAÇÃO. Não aprovado.**

## 0. Resposta à revisão de 24/12 (entrega não aprovada)

A revisão pediu quatro coisas antes de reapresentar. Duas continuam abertas e dependem de pessoa.

| Condição | Situação |
|---|---|
| Aprovação da F39 | **Não obtida.** Só a pessoa pode dar |
| Decisão sobre F29-02 com o dono da F07a | Dono não consultado. "Todas" foi removido (a revisão permite remover o que não é implementável) |
| D1 (pagamento acima do saldo) e D3 (retenção) | D1: resposta no ADR-065 da F22, ainda "Proposto". D3: "5 anos (fiscal)" proposto no registro LGPD, sem aprovação da controladora |
| Campos do detalhe contra a F23 | **Não conferido.** Não há especificação, branch nem commit da F23 no repositório |
| Verificação no Figma e no modo Present | Figma: capturas e medição. **Present: não percorrido** (a ferramenta não abre o modo Present) |

| Item | Comentário da revisão | Situação | Onde ver |
|---|---|---|---|
| 1 | Alta fidelidade com petro e primary | Feito | Capturas 01 a 05; seção 7 |
| 2 | Quatro estados por tela; "Tentar novamente" no não encontrado | Feito | Capturas 01 a 05; seção 9 |
| 3 | Quatro status, na tela e em cinza; "Todas"; selo da F28 | Feito. Filtros "Em aberto" e "Pagas"; o selo da F28 ganhou os ícones | Captura 11; seções 7 e 14 |
| 4 | Percorrer os três fluxos no Present | **Pendente (pessoa).** Reações percorridas por script, clique a clique | Seção 5 |
| 5 | Foco nos frames que faltavam; contraste e alvo | Feito: anéis nos 32 frames; medição sem falha | Capturas 06 a 10; seção 12 |
| 6 | Reapresentar para aprovação explícita | **Pendente (pessoa)** | Seção 16 |
| 7 | F43 bloqueada; especificação não aprovada | Mantido | Seção 1 |
| 8 | Aprovação da F39 | **Pendente (pessoa).** Se ela mudar o wireframe, as telas da F29 precisam ser revistas | Seção 16 |
| 9 | Erro de valor e forma com texto, ícone e aria-live | Feito (FR5). Acima do saldo desenhado em FR8, a confirmar (D1) | Captura 02 |
| 10 | Quatro erros no manual; não cria com dado vazio; descrição acima de 200 | Feito (FM3, FM6). "Salvar" vazio leva a FM3, sem criar item | Captura 04; seção 5 |
| 11 | Lista de lançamentos; filtro por vencimento, atalho, data e paginação | Lista feita; os quatro itens registrados como fora do escopo | Captura 03; seção 17 |
| 12 | Data incompleta ou inválida; ajustar o período; lista parada | Feito (FL7, FL2, FL5) | Captura 03 |
| 13 | Sem editar, estornar ou excluir | Feito | Capturas 03 e 05 |
| 14 | Nenhum dado pessoal real | Conferido: sem CPF, telefone, e-mail ou nome real | Seção 13 |
| 15 | Chaves de voltar e mais/menos; data sem hora | Feito | Seções 10 e 11 |
| 16 | Volta da OS para o detalhe; filtro da F28 intacto | Corrigido com variável própria; conferido por script, não no Present | Seção 5 |
| 17 | Manual sem "Abrir OS" | Feito (FD2) | Captura 05 |
| 18 | FD4 e FD5 com ícone, texto, dois botões e foco na mensagem | Feito | Capturas 05 e 10; anotação `358:10200` |

### Capturas

Em `docs/design/f29-capturas/`. Os anéis de foco aparecem só em 06 a 10.

| Arquivo | Conteúdo |
|---|---|
| `01-parcelas.png` a `05-detalhe.png` | Parcelas, registro de pagamento, lançamentos, lançamento manual e detalhe, todos os estados |
| `06-foco-parcelas.png` a `10-foco-detalhe.png` | As mesmas cinco telas com os anéis de foco numerados |
| `11-status-cinza.png` | Quatro status e telas de parcela em escala de cinza |

## 1. Base e bloqueio

- F24 (wireframe de baixa fidelidade): aprovada em 2026-11-07 (`docs/product/F24-wireframe-baixa-fidelidade.md`).
- F39 (redesenho do wireframe): **sem registro de aprovação** (`docs/product/F39-redesenho-wireframes-navegacao-figma.md`). Pelo critério FIN-08, a F29 fica bloqueada até a pessoa aprovar. As telas foram desenhadas por ordem expressa do comandante; isso não substitui a aprovação.
- F28 (telas de OS): também aguarda aprovação.
- O front (F43) só começa com aprovação explícita da pessoa (ADR-007, FIN-06).

## 2. O que foi lido

- Arquivo `FPdB8RymAnN81pbKfizdzE`, páginas `20:2132` (alta fidelidade) e `1:66` (componentes). É o arquivo já registrado em `figma.md`; nenhum arquivo novo foi criado.
- Componentes e telas da F28 (seções `170:2912` e `329:8689`).
- `docs/product/F29-recebido-da-F28-registro-pagamento.md`, `docs/design/F28-textos-i18n.md`, `docs/product/ux-ui-mapeamento.md` §7, `docs/architecture/overview.md`, `docs/security/lgpd-registro-dados-pessoais.md`.
- F07a (lista de parcelas) e F22 (registro de pagamento, ADR-064 e ADR-065), lidas nas branches delas.
- **Não lidos porque não estão no repositório:** especificações da F23, F31 e F32.

## 3. Onde está

Seção [`356:7911`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7911), "F29 — Financeiro — cinco telas (protótipo navegável)", na página `20:2132`, 3982 × 5832. Ponto de partida do modo Present: "F29 — Financeiro" (FP1). A seção antiga `329:8689` não foi alterada.

## 4. Os frames

| Código | Tela e estado | Nó |
|---|---|---|
| FP1 | Parcelas em aberto, preenchido | [`356:7932`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) |
| FP2 | Parcelas, pagas | [`356:8136`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8136) |
| FP3 | Parcelas, vazio | [`356:8351`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8351) |
| FP4 | Parcelas, carregando | [`356:8512`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8512) |
| FP5 | Parcelas, erro | [`356:8667`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8667) |
| FP6 | Parcelas, pagamento registrado | [`356:8833`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8833) |
| FR1 | Registrar pagamento, preenchido | [`357:8286`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) |
| FR2 | Registrar pagamento, vazio (parcela paga) | [`357:8327`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8327) |
| FR3 | Registrar pagamento, carregando | [`357:8350`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8350) |
| FR4 | Registrar pagamento, erro de envio | [`357:8395`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8395) |
| FR5 | Registrar pagamento, erro de campo | [`357:8441`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8441) |
| FR6 | Registrar pagamento, salvando | [`357:8492`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8492) |
| FR7 | Registrar pagamento, falha ao carregar | [`359:8970`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=359-8970) |
| FR8 | Registrar pagamento, valor acima do saldo | [`364:9651`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) |
| FL1 | Lançamentos, preenchido | [`358:8435`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) |
| FL2 | Lançamentos, vazio | [`358:8611`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) |
| FL3 | Lançamentos, carregando | [`358:8751`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8751) |
| FL4 | Lançamentos, erro | [`358:8885`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8885) |
| FL5 | Lançamentos, período inválido | [`358:9030`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) |
| FL6 | Lançamentos, lançamento registrado | [`358:9216`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9216) |
| FL7 | Lançamentos, data incompleta | [`364:9585`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9585) |
| FM1 | Lançamento manual, vazio | [`358:9406`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) |
| FM2 | Lançamento manual, preenchido | [`358:9471`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9471) |
| FM3 | Lançamento manual, erro de campo | [`358:9536`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) |
| FM4 | Lançamento manual, salvando (é o carregamento desta tela) | [`358:9621`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) |
| FM5 | Lançamento manual, erro ao salvar | [`358:9688`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) |
| FM6 | Lançamento manual, descrição muito longa | [`364:9611`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) |
| FD1 | Detalhe, entrada automática | [`358:9758`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) |
| FD2 | Detalhe, manual | [`358:9825`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9825) |
| FD3 | Detalhe, carregando | [`358:9881`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9881) |
| FD4 | Detalhe, falha ao carregar | [`358:9926`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9926) |
| FD5 | Detalhe, não encontrado (é o vazio desta tela) | [`358:9984`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9984) |

Anotações de acessibilidade e textos: FP `358:10144`, FR `358:10158`, FL `358:10172`, FM `358:10186`, FD `358:10200`.

Camadas de foco (selos numerados, ocultas para não bloquear o clique), nos 32 frames: FP1, FP2, FP3, FP4, FP5, FP6, FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FL1, FL2, FL3, FL4, FL5, FL6, FL7, FM1, FM2, FM3, FM4, FM5, FM6, FD1, FD2, FD3, FD4, FD5.

## 5. Fluxo

1. Aba Financeiro abre em **Parcelas em aberto**. O seletor alterna com **Lançamentos**.
2. Parcela → "Registrar pagamento" → formulário → volta à lista com "Pagamento registrado.".
3. Lançamentos → escolher período → item → **Detalhe** → voltar à lista.
4. Lançamentos → "Novo lançamento" → formulário próprio → volta com "Lançamento registrado.".
5. Detalhe de entrada automática → "Abrir OS #0212" → detalhe da OS da F28 (`225:5316`) → voltar retorna ao detalhe do lançamento.

### Percurso clique a clique

O "destino" foi obtido por script que segue as reações do arquivo. **Não é o modo Present.** A última coluna é para a pessoa preencher.

#### Parcela → pagamento → parcelas

| Passo | Clique | Destino pela reação | No Present |
|---|---|---|---|
| 1 | FP1 › Registrar pagamento | FR1 | a preencher |
| 2 | FR1 › Registrar pagamento | FP6 | a preencher |
| 3 | FP6 › Pagas | FP2 | a preencher |
| 4 | FP2 › Em aberto | FP1 | a preencher |
| 5 | FP1 › Registrar pagamento | FR1 | a preencher |
| 6 | FR1 › campo Valor | FR8 | a preencher |
| 7 | FR8 › campo Valor | FR1 | a preencher |
| 8 | FR1 › Cancelar | FP1 | a preencher |
| 9 | FP1 › Registrar pagamento (2º cartão) | FR1 | a preencher |
| 10 | FR1 › Voltar | FP1 | a preencher |

#### Lançamentos → detalhe → lista

| Passo | Clique | Destino pela reação | No Present |
|---|---|---|---|
| 1 | FP1 › aba Lançamentos | FL1 | a preencher |
| 2 | FL1 › Pagamento da OS #0212 | FD1 | a preencher |
| 3 | FD1 › Voltar | FL1 | a preencher |
| 4 | FL1 › Conta de energia | FD2 | a preencher |
| 5 | FD2 › Voltar | FL1 | a preencher |
| 6 | FL1 › Pagamento da OS #0212 | FD1 | a preencher |
| 7 | FD1 › Abrir OS #0212 | Detalhe da OS (`225:5316`) | a preencher |
| 8 | Detalhe da OS › Voltar | FD1 | a preencher |
| 9 | FD1 › Voltar | FL1 | a preencher |
| 10 | FL1 › De | FL2 | a preencher |
| 11 | FL2 › Ajustar o período | FL1 | a preencher |
| 12 | FL1 › Até | FL5 | a preencher |
| 13 | FL5 › De | FL7 | a preencher |
| 14 | FL7 › Até | FL1 | a preencher |
| 15 | FL1 › aba Parcelas | FP1 | a preencher |

#### Lançamentos → manual → lista

| Passo | Clique | Destino pela reação | No Present |
|---|---|---|---|
| 1 | FL1 › Novo lançamento | FM1 | a preencher |
| 2 | FM1 › Salvar (vazio) | FM3, nada é criado | a preencher |
| 3 | FM3 › Salvar | FM2 (simula o preenchimento) | a preencher |
| 4 | FM2 › Descrição | FM6 | a preencher |
| 5 | FM6 › Descrição | FM2 | a preencher |
| 6 | FM2 › Salvar | FL6 | a preencher |
| 7 | FL6 › Novo lançamento | FM1 | a preencher |
| 8 | FM1 › Cancelar | FL1 | a preencher |

#### Saídas dos estados

| Clique | Destino pela reação | No Present |
|---|---|---|
| FP3 › Ver parcelas pagas | FP2 | a preencher |
| FP5 › Tentar novamente | FP1 | a preencher |
| FL4 › Tentar novamente | FL1 | a preencher |
| FM5 › Tentar novamente | FL6 | a preencher |
| FR2 › Voltar para parcelas | FP1 | a preencher |
| FR4 › Tentar novamente | FP6 | a preencher |
| FR7 › Tentar novamente | FR1 | a preencher |
| FD4 e FD5 › Tentar novamente | FD1 | a preencher |
| FD4 e FD5 › Voltar para a lista | FL1 | a preencher |

### Volta do detalhe da OS (F29-04)

Causa: a F29 gravava a marca de retorno na variável do filtro da lista da F28 (`317:7125`), e o voltar apagava o filtro. Correção: variável própria `navegacao/origemOS` (`365:9050`).

- "Abrir OS" (FD1) grava `lancamento`. Abrir a OS pela lista (cartão `328:9469`) limpa a marca.
- O voltar do detalhe da OS (`I225:5322;174:3019`) vai para FD1 se a marca for `lancamento`; senão, para a lista do filtro atual.
- Percurso por script: lista com filtro "finalizada" → cartão da OS #0212 → voltar → lista "finalizada", filtro mantido.
- O detalhe da OS (`225:5316`) não tem barra inferior e só recebe ligação do cartão `328:9469` e de FD1; os dois definem a marca antes de navegar.
- Limite: quem sai do detalhe da OS por "Alterar status" ou "Registrar pagamento" e segue por outras telas da F28 leva a marca até usar o voltar do `225:5316` ou abrir uma OS pela lista.

A F29 alterou, na F28 (criada nesta mesma operação): o voltar e o cartão acima, e o selo de status (seção 7).

### Limites do protótipo

- Os itens automáticos abrem FD1 (detalhe da OS #0212) e os manuais abrem FD2, mesmo que o item seja outro.
- Todo "Registrar pagamento" abre FR1 (parcela 2 de 3 da OS #0212).
- FP2 é estática, e as barras inferiores dos frames da F29 não navegam.
- FL2, FL5, FL7, FR8 e FM6 são alcançados tocando no campo, para simular a digitação.

## 6. Hierarquia da informação

| Tela | Ordem de leitura |
|---|---|
| Parcelas | título → abas → filtro → contagem → cartão (OS e parcela, cliente e vencimento, status, valor previsto, pago e saldo, ação) |
| Registrar pagamento | contexto da parcela → resumo e saldo → valor → forma → Registrar → Cancelar |
| Lançamentos | abas → período → Aplicar → Novo lançamento → contagem → item (descrição, tipo e data, origem, valor com sinal) |
| Lançamento manual | tipo → valor → descrição → data → Salvar → Cancelar |
| Detalhe | tipo → valor → data → descrição → origem → pagamento, parcela, OS → Abrir OS |

## 7. Componentes e tokens

### Componentes reaproveitados

| Componente | Nó |
|---|---|
| Cartão de parcela | `184:3829` |
| Formulário de pagamento (sem detach) | `184:3835` |
| Chip de forma de pagamento | `184:3834` |
| Botão | `174:3037` |
| Campo de texto | `174:3063` |
| Banner | `174:3084` |
| Seletor segmentado | `193:4158` |
| Cabeçalho de tela | `174:3018` |
| Cabeçalho raiz | `20:1079` |
| Navegação inferior | `20:1850` |
| Linha de item | `178:3281` |
| Linha de informação | `62:1552` |

**Componente novo:** "Status de parcela (ícone + rótulo)", `356:7931`, quatro variantes. Justificativa: o selo existente (`170:2935`) só tinha texto, e o FIN-03 exige texto e ícone. PENDENTE relógio, PARCIAL meio círculo, PAGO marca, ATRASADO triângulo.

**Selo da F28 (F29-10):** os mesmos ícones foram copiados para as quatro variantes do `170:2935`. As duas features mostram o status com texto e ícone.

### Cores (variáveis do arquivo)

| Papel | Variável | Valor |
|---|---|---|
| petro (cabeçalho, aba selecionada, texto de ação) | `color/cyan/18` | `#1E3A3F` |
| primary (ação principal, ATRASADO, erro) | `color/red/47` | `#B5453D` |
| fundo | `color/grey/96` | `#F7F5F2` |
| superfície | `color/white/solid` | `#FFFFFF` |
| texto | `color/grey/10` | `#1A1A1A` |
| texto secundário, PENDENTE | `color/grey/42` | `#6E6A66` |
| PARCIAL | `color/orange/36` | `#8A6A2F` |
| PAGO | `color/green/39` | `#4D7A58` |
| borda de controle | `color/border/default` | `#8C8780` |
| desabilitado | `color/orange/87` | `#E2DEDA` |
| fundo de erro | `color/grey/93 3` | `#F6E7E5` |
| texto de erro em banner | `color/red/38` | `#923631` |
| aba selecionada na barra inferior | `color/text/tabSelected` | `#EE8279` |
| item da barra inferior | `color/grey/70` | `#B7B2AC` |

Divergência com a convenção `<categoria>/<papel>/<estado>`: o arquivo nomeia a maioria das variáveis pela cor. Segui o arquivo.

### Tipografia

Barlow Condensed SemiBold 20 (títulos); Inter Semi Bold 15, Medium 14 e Regular 14; selo de status em 12.

### Medidas

Largura 360 (frame 362 com borda), altura base 772. Conteúdo com margem interna 16 e vão 12 (detalhe: vão 8). Cartão: padding 12, vão 8, raio 8. Item de lançamento: padding 10/12, altura 71 a 88. Botão 328 × 50 (no cartão 302 × 50), raio 8. Campo: rótulo, vão 6, caixa de 48. Abas 160 × 44. Chips 96 × 44 e 70 × 44, raio 999. Voltar 44 × 44.

## 8. Comportamento responsivo

Desenhado só em 360. **Proposta, não desenhada nem testada:**

- 360 a 599: coluna única, campos e botões ocupando a largura.
- 768 e 1280: mesma coluna, com largura máxima de 600, centralizada; sem segunda coluna.
- Nenhum contêiner com largura fixa no app; o texto quebra em vez de truncar.
- Os campos "De" e "Até" empilham quando a fonte ampliada não couber lado a lado.

## 9. Estados

| Tela | Carregando | Vazio | Erro | Sucesso ou preenchido |
|---|---|---|---|---|
| Parcelas | FP4 | FP3 | FP5 | FP1, FP2, FP6 |
| Registrar pagamento | FR3, FR6 | FR2 | FR4, FR5, FR7, FR8 | FR1 |
| Lançamentos | FL3 | FL2 | FL4, FL5, FL7 | FL1, FL6 |
| Lançamento manual | FM4 | FM1 | FM3, FM5, FM6 | FM2 |
| Detalhe | FD3 | FD5 | FD4 | FD1, FD2 |

Todo erro de carga ou envio oferece "Tentar novamente". No erro de envio os dados digitados ficam. Com período inválido ou data incompleta, a lista anterior fica como está.

## 10. Regras para o app

- Status da parcela vem calculado da API; o app não calcula nem grava.
- "Em aberto" é a consulta sem `status` (PENDENTE, PARCIAL e ATRASADO). "Pagas" é `status=PAGO`.
- Lançamento é somente leitura: sem editar e sem estornar.
- Valores: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`; na lista e no detalhe, `signDisplay: 'always'` sobre o valor com o sinal do tipo. Exemplo: R$ 1.234,56.
- Datas sem hora (vencimento, data do lançamento): não converter fuso. Formatar com `timeZone: 'UTC'` ou separar ano, mês e dia do texto. `2026-11-10` aparece como 10/11/2026; com o fuso de São Paulo apareceria 09/11/2026.
- Instantes em UTC (ADR-039): converter para o fuso da oficina antes de mostrar. Formato dd/mm/aaaa.
- Pagamento não tem campo de data: o servidor grava o dia atual (ADR-064).
- Paginação do ADR-040; não há soma na resposta, por isso a tela mostra contagem.
- A entrada é hostil: validar no app e de novo na API; não registrar valor, descrição ou nome em log.

## 11. Textos e chaves

Chaves novas e reaproveitadas. `{…}` é variável.

| Chave | Texto |
|---|---|
| `financeiro.titulo` | Financeiro |
| `financeiro.abas.parcelas` | Parcelas |
| `financeiro.abas.lancamentos` | Lançamentos |
| `financeiro.parcelas.filtro.emAberto` | Em aberto |
| `financeiro.parcelas.filtro.pagas` | Pagas |
| `financeiro.parcelas.contagemEmAberto` | {total} parcelas em aberto |
| `financeiro.parcelas.contagemPagas` | {total} parcelas pagas |
| `financeiro.parcelas.vazio.titulo` | Nenhuma parcela em aberto |
| `financeiro.parcelas.vazio.mensagem` | Quando uma OS for parcelada, o que falta receber aparece aqui. |
| `financeiro.parcelas.vazio.acao` | Ver parcelas pagas |
| `financeiro.parcelas.carregando` | Carregando parcelas… |
| `financeiro.parcelas.erro.titulo` | Não foi possível carregar |
| `financeiro.parcelas.erro.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.parcelas.pagamentoRegistrado` | Pagamento registrado. |
| `comum.tentarNovamente` | Tentar novamente |
| `comum.voltar` | Voltar |
| `comum.sinal.mais` | mais |
| `comum.sinal.menos` | menos |
| `financeiro.parcelas.cartao.titulo` | OS #{numeroOs} · Parcela {numero} de {total} |
| `os.parcela.venceEm` | Vence em {data} |
| `os.parcela.valorPrevisto` | Valor previsto |
| `os.parcela.pagoSaldo` | Pago {pago} · Saldo {saldo} |
| `os.parcela.status.pendente` | PENDENTE |
| `os.parcela.status.parcial` | PARCIAL |
| `os.parcela.status.pago` | PAGO |
| `os.parcela.status.atrasado` | ATRASADO |
| `os.parcela.registrarPagamento` | Registrar pagamento |
| `financeiro.pagamento.titulo` | Registrar pagamento |
| `financeiro.pagamento.contexto` | OS #{numeroOs} · {cliente} / Valor previsto {valor} · vence em {data} |
| `financeiro.pagamento.resumo` | Parcela {numero} de {total} · {status} |
| `financeiro.pagamento.saldo` | Saldo {valor} |
| `financeiro.pagamento.contextoPaga` | OS #{numeroOs} · {cliente} / Parcela {numero} de {total} · {valor} · Paga |
| `financeiro.pagamento.status.atrasada` | Atrasada |
| `financeiro.pagamento.status.pendente` | Pendente |
| `financeiro.pagamento.status.parcial` | Parcial |
| `financeiro.pagamento.valor.rotulo` | Valor do pagamento |
| `financeiro.pagamento.forma.rotulo` | Forma de pagamento |
| `financeiro.pagamento.forma.dinheiro` | Dinheiro |
| `financeiro.pagamento.forma.pix` | Pix |
| `financeiro.pagamento.forma.cartao` | Cartão |
| `financeiro.pagamento.forma.boleto` | Boleto |
| `financeiro.pagamento.registrar` | Registrar pagamento |
| `financeiro.pagamento.registrando` | Registrando… |
| `financeiro.pagamento.cancelar` | Cancelar |
| `financeiro.pagamento.carregando` | Carregando parcela… |
| `financeiro.pagamento.semSaldo` | Esta parcela não tem saldo em aberto. Não há pagamento para registrar. |
| `financeiro.pagamento.voltarParcelas` | Voltar para parcelas |
| `financeiro.pagamento.erro.registrar` | Não foi possível registrar o pagamento. Seus dados foram mantidos. Tente de novo. |
| `financeiro.pagamento.erro.valorInvalido` | Informe um valor válido. |
| `financeiro.pagamento.erro.valorZero` | O valor precisa ser maior que R$ 0,00. |
| `financeiro.pagamento.erro.acimaDoSaldo` | O valor não pode ser maior que o saldo da parcela ({saldo}). |
| `financeiro.pagamento.erro.formaObrigatoria` | Selecione a forma de pagamento. |
| `financeiro.pagamento.erroCarga.titulo` | Não foi possível carregar |
| `financeiro.pagamento.erroCarga.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.lancamentos.periodo.de` | De |
| `financeiro.lancamentos.periodo.ate` | Até |
| `financeiro.lancamentos.periodo.aplicar` | Aplicar período |
| `financeiro.lancamentos.periodo.erro.fimAntesInicio` | A data final não pode ser antes da inicial. |
| `financeiro.lancamentos.periodo.erro.dataInvalida` | Informe uma data válida no formato dd/mm/aaaa. |
| `financeiro.lancamentos.novo` | Novo lançamento |
| `financeiro.lancamentos.contagem` | {total} lançamentos |
| `financeiro.lancamentos.tipo.entrada` | Entrada |
| `financeiro.lancamentos.tipo.saida` | Saída |
| `financeiro.lancamentos.origem.pagamento` | Origem: pagamento da OS |
| `financeiro.lancamentos.origem.manual` | Origem: Manual |
| `financeiro.lancamentos.descricaoPagamento` | Pagamento da OS #{numeroOs} |
| `financeiro.lancamentos.vazio.titulo` | Nenhum lançamento no período |
| `financeiro.lancamentos.vazio.mensagem` | Não há entradas nem saídas entre {inicio} e {fim}. |
| `financeiro.lancamentos.vazio.acao` | Ajustar o período |
| `financeiro.lancamentos.carregando` | Carregando lançamentos… |
| `financeiro.lancamentos.erro.titulo` | Não foi possível carregar |
| `financeiro.lancamentos.erro.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.lancamentos.registrado` | Lançamento registrado. |
| `financeiro.manual.titulo` | Novo lançamento |
| `financeiro.manual.tipo.rotulo` | Tipo |
| `financeiro.manual.tipo.entrada` | Entrada |
| `financeiro.manual.tipo.saida` | Saída |
| `financeiro.manual.valor.rotulo` | Valor |
| `financeiro.manual.descricao.rotulo` | Descrição |
| `financeiro.manual.descricao.exemplo` | Ex.: conta de energia |
| `financeiro.manual.data.rotulo` | Data |
| `financeiro.manual.data.formato` | dd/mm/aaaa |
| `financeiro.manual.salvar` | Salvar lançamento |
| `financeiro.manual.salvando` | Salvando… |
| `financeiro.manual.cancelar` | Cancelar |
| `financeiro.manual.erro.tipoObrigatorio` | Escolha entrada ou saída. |
| `financeiro.manual.erro.valorInvalido` | Informe um valor válido. |
| `financeiro.manual.erro.descricaoObrigatoria` | Informe a descrição. |
| `financeiro.manual.erro.descricaoLonga` | A descrição pode ter no máximo 200 caracteres. |
| `financeiro.manual.erro.dataInvalida` | Informe uma data válida. |
| `financeiro.manual.erro.salvar` | Não foi possível salvar o lançamento. Seus dados foram mantidos. Tente de novo. |
| `financeiro.detalhe.titulo` | Lançamento |
| `financeiro.detalhe.tipo` | Tipo |
| `financeiro.detalhe.valor` | Valor |
| `financeiro.detalhe.data` | Data |
| `financeiro.detalhe.descricao` | Descrição |
| `financeiro.detalhe.origem` | Origem |
| `financeiro.detalhe.pagamento` | Pagamento |
| `financeiro.detalhe.pagamentoValorData` | {valor} em {data} |
| `financeiro.detalhe.parcela` | Parcela |
| `financeiro.detalhe.parcelaNumero` | {numero} de {total} |
| `financeiro.detalhe.ordemServico` | Ordem de serviço |
| `financeiro.detalhe.abrirOs` | Abrir OS #{numeroOs} |
| `financeiro.detalhe.carregando` | Carregando lançamento… |
| `financeiro.detalhe.erro.titulo` | Não foi possível carregar |
| `financeiro.detalhe.erro.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.detalhe.naoEncontrado.titulo` | Lançamento não encontrado |
| `financeiro.detalhe.naoEncontrado.mensagem` | Não encontramos este lançamento. Volte para a lista e escolha outro. |
| `financeiro.detalhe.voltarLista` | Voltar para a lista |

Contagens usam `Intl.PluralRules` (singular: "1 parcela paga", "1 parcela em aberto", "1 lançamento"). No pagamento, valor vazio ou não numérico usa `valorInvalido`; valor zero usa `valorZero`. A F28 tem `financeiro.pagamento.sucessoTotal` e `sucessoParcial`, mais informativas que "Pagamento registrado."; a pessoa escolhe qual usar.

## 12. Acessibilidade

### Contraste

| Uso | Frente | Fundo | Razão | Mínimo |
|---|---|---|---|---|
| texto | `#1A1A1A` | `#F7F5F2` | 15.99 | 4.5 |
| texto secundário no fundo | `#6E6A66` | `#F7F5F2` | 4.93 | 4.5 |
| texto secundário no cartão | `#6E6A66` | `#FFFFFF` | 5.37 | 4.5 |
| cabeçalho e aba selecionada | `#FFFFFF` | `#1E3A3F` | 12.12 | 4.5 |
| botão principal e ATRASADO | `#FFFFFF` | `#B5453D` | 5.41 | 4.5 |
| PENDENTE | `#FFFFFF` | `#6E6A66` | 5.37 | 4.5 |
| PARCIAL | `#FFFFFF` | `#8A6A2F` | 5.03 | 4.5 |
| PAGO | `#FFFFFF` | `#4D7A58` | 4.95 | 4.5 |
| erro de campo | `#B5453D` | `#F7F5F2` | 4.97 | 4.5 |
| banner de erro | `#923631` | `#F6E7E5` | 6.26 | 4.5 |
| aba da barra inferior selecionada | `#EE8279` | `#1E3A3F` | 4.68 | 4.5 |
| item da barra inferior | `#B7B2AC` | `#1E3A3F` | 5.76 | 4.5 |
| borda de controle | `#8C8780` | `#F7F5F2` | 3.28 | 3 |

Exceção: "Cancelar" desabilitado em FM4 (`#6E6A66` sobre `#E2DEDA`, 4.01). Controle desabilitado é isento do critério 1.4.3.

Os chips de filtro da F28 ainda usam a borda `#E2DEDA`, abaixo de 3:1. Nas telas da F29 foi corrigido; na F28 não.

### Medição no arquivo (32 frames, sem as camadas de foco)

| O que foi medido | Resultado |
|---|---|
| Textos visíveis, contra o fundo sólido mais próximo | 552 medidos; só o desabilitado de FM4 abaixo de 4,5:1; menor razão entre os demais: 4,68 |
| Nós com clique | 110 medidos; nenhum menor que 44 × 44 |

### Foco, toque e leitor de tela

- Ordem de foco de cada tela: selos numerados nas camadas de foco (264 anéis) e anotações. Anel de 2 pt, petro sobre fundo claro e branco sobre fundo escuro ou colorido. O selo "foco inicial" marca onde o foco cai nos erros.
- Os anéis das barras inferiores mostram a ordem de foco do app; no protótipo da F29 essas barras não navegam.
- Cartão e item de lista são lidos em bloco, com status, tipo e sinal em palavras ("menos 86 reais").
- Ícones de status e de erro são decorativos; o rótulo é lido. Não há imagem que precise de texto alternativo.
- Abas, filtros, tipo e forma anunciam "selecionado"; tipo e forma são grupos de opção única.
- `polite`: carregando, salvando, contagem e sucesso. `assertive`: erro de campo e de período. `alert`: erro de carga e de envio.
- Erro de campo liga mensagem ao campo (`aria-invalid`, `aria-describedby`; no React Native, `accessibilityHint` ou rótulo composto) e leva o foco ao primeiro inválido.
- Falha ou "não encontrado": a mensagem recebe o foco.

## 13. Dados pessoais e fictícios

Só dados inventados: clientes "Cecília Barros" e "Teodoro Lemos"; sem CPF, telefone ou e-mail. Protótipo sem dado pessoal real. No módulo real (F43): nome do cliente e valores devidos; finalidade cobrança e conferência de recebimento; base legal de execução de contrato e obrigação fiscal (art. 7º, V e II, LGPD); retenção de 5 anos (fiscal), **proposta** no registro `docs/security/lgpd-registro-dados-pessoais.md`, ainda sem aprovação da oficina (controladora).

## 14. Dúvidas (nada decidido em nome da pessoa)

| # | Dúvida | Situação e o que o protótipo faz |
|---|---|---|
| D1 | Pagamento maior que o saldo é permitido? | ADR-065 da F22 ("Proposto"): não, a API responde 422. Desenhado em FR8. Falta aprovar |
| D2 | Quais formas de pagamento? | Respondida pelo enum da F22: DINHEIRO, PIX, CARTAO, BOLETO |
| D3 | Prazo de retenção | 5 anos (fiscal), proposto; falta a controladora aprovar |
| D4 | A F07a filtra "Em aberto" e "Todas"? | Respondida pelo código: "Em aberto" e um status por vez. "Todas" removido; "Pagas" no lugar. Falta o dono da F07a confirmar |
| D5 | Ordem dos lançamentos | Mais novo primeiro (suposto) |
| D6 | Detalhe mostra forma de pagamento e cliente? | Aberta. Sem a especificação da F23, mostra só os campos do briefing |
| D7 | Quem escreve a descrição automática? | Supõe que vem da API |
| D8 | Mensagem para descrição acima de 200 | Proposta desenhada em FM6 |
| D9 | O formulário de pagamento tem data? | Respondida pelo ADR-064: não; o servidor grava o dia |
| D10 | O lançamento manual pede forma de pagamento? | Aberta. Só tipo, valor, descrição e data |
| D11 | Período inicial da lista | Mês atual (suposto) |
| D12 | Lançamento manual aceita data futura? | Aberta. Sem regra desenhada |
| D13 | "Pix" ou "PIX"? | "Pix", como o dicionário da F28 |

## 15. Verificado e não verificado

Verificado no arquivo, por script e capturas: 32 frames, 110 reações, destinos dos cliques da seção 5, contraste e alvos da seção 12, camadas de foco ocultas depois da captura.

Não verificado: modo Present, leitor de tela real, teclado real, aparelho físico, 768 e 1280, fonte ampliada, `Intl` no Hermes. A instrução `figma-use` não pôde ser lida nesta sessão.

## 16. Registro de aprovação

| Item | Quem decide | Situação em 2026-12-24 |
|---|---|---|
| Wireframe F24 | Pessoa | Aprovado em 2026-11-07 |
| Redesenho F39 | Pessoa | Pendente |
| Esta entrega (F29) | Pessoa | Pendente; reapresentada com capturas |
| Percurso no modo Present | Pessoa | Pendente; roteiro na seção 5 |
| D1 (ADR-065) | Dono da F22 | Proposto |
| D3 (retenção) | Oficina (controladora) | Pendente |
| F29-02 ("Pagas") | Dono da F07a | Pendente |

## 17. Fora do escopo desta entrega

Do `ux-ui-mapeamento.md` §7, sem desenho aqui. Cada item precisa de decisão antes da F43.

| Item | Por quê |
|---|---|
| Filtro de parcelas por vencimento | A API da F07a não tem parâmetro de vencimento |
| Atalho da parcela para cliente ou OS | Não está nos critérios da F29 |
| Data informada no pagamento | O servidor grava a data (ADR-064) |
| Paginação das listas | A API devolve 20 por página; falta decidir entre "carregar mais" e rolagem contínua |

A seção de pagamentos do Início é da F46 e não foi desenhada.
