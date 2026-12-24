# F29 · Protótipo de alta fidelidade de Financeiro

Autoria: ESQUADRO, 2026-12-24. Estado: **AGUARDANDO APROVAÇÃO. Não aprovado.**

## 1. Base e bloqueio

- F24 (wireframe de baixa fidelidade): aprovada em 2026-11-07 (`docs/product/F24-wireframe-baixa-fidelidade.md`).
- F39 (redesenho do wireframe): **sem registro de aprovação** (`docs/product/F39-redesenho-wireframes-navegacao-figma.md`). Pelo critério FIN-08, a F29 fica bloqueada até a pessoa aprovar. As telas foram desenhadas por ordem expressa do comandante; isso não substitui a aprovação.
- F28 (telas de OS): também aguarda aprovação.
- O front (F43) só começa com aprovação explícita da pessoa (ADR-007, FIN-06).

## 2. O que foi lido

- Arquivo `FPdB8RymAnN81pbKfizdzE`, páginas `20:2132` (alta fidelidade) e `1:66` (componentes). É o arquivo já registrado em `figma.md`; nenhum arquivo novo foi criado.
- Componentes e telas da F28 (seções `170:2912` e `329:8689`).
- `docs/product/F29-recebido-da-F28-registro-pagamento.md`, `docs/design/F28-textos-i18n.md`, `docs/product/ux-ui-mapeamento.md` §7, `docs/architecture/overview.md` (colunas previstas).
- **Não lidos porque não estão no repositório:** documentos de especificação da F22, F23, F31 e F32.

## 3. Onde está

Seção [`356:7911`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7911), "F29 — Financeiro — cinco telas (protótipo navegável)", na página `20:2132`. Ponto de partida do modo Present: "F29 — Financeiro" (FP1). A seção antiga `329:8689` não foi alterada.

## 4. Os frames

| Código | Tela e estado | Nó |
|---|---|---|
| FP1 | Parcelas em aberto, preenchido | [`356:7932`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) |
| FP2 | Parcelas, todas | [`356:8136`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8136) |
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
| FL1 | Lançamentos, preenchido | [`358:8435`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) |
| FL2 | Lançamentos, vazio | [`358:8611`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) |
| FL3 | Lançamentos, carregando | [`358:8751`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8751) |
| FL4 | Lançamentos, erro | [`358:8885`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8885) |
| FL5 | Lançamentos, período inválido | [`358:9030`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) |
| FL6 | Lançamentos, lançamento registrado | [`358:9216`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9216) |
| FM1 | Lançamento manual, vazio | [`358:9406`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) |
| FM2 | Lançamento manual, preenchido | [`358:9471`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9471) |
| FM3 | Lançamento manual, erro de campo | [`358:9536`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) |
| FM4 | Lançamento manual, salvando (é o carregamento desta tela) | [`358:9621`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) |
| FM5 | Lançamento manual, erro ao salvar | [`358:9688`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) |
| FD1 | Detalhe, entrada automática | [`358:9758`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) |
| FD2 | Detalhe, manual | [`358:9825`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9825) |
| FD3 | Detalhe, carregando | [`358:9881`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9881) |
| FD4 | Detalhe, falha ao carregar | [`358:9926`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9926) |
| FD5 | Detalhe, não encontrado (é o vazio desta tela) | [`358:9984`](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9984) |

Anotações de acessibilidade e textos: FP `358:10144`, FR `358:10158`, FL `358:10172`, FM `358:10186`, FD `358:10200`. Camadas de foco (ocultas, para não bloquear o clique): FP1 `358:10214`, FR1 `358:10254`, FL1 `358:10279`, FM2 `358:10328`, FD1 `358:10353`.

## 5. Fluxo

1. Aba Financeiro abre em **Parcelas em aberto**. O seletor alterna com **Lançamentos**.
2. Parcela → "Registrar pagamento" → formulário → volta à lista com "Pagamento registrado.".
3. Lançamentos → escolher período → item → **Detalhe** → voltar à lista.
4. Lançamentos → "Novo lançamento" → formulário próprio → volta com "Lançamento registrado.".
5. Detalhe de entrada automática → "Abrir OS #0212" → detalhe da OS da F28 (`225:5316`) → voltar retorna ao detalhe do lançamento.

Limites do protótipo: linhas automáticas levam todas a FD1 e linhas manuais a FD2 (exemplo representativo). O modo Present não foi percorrido.

**Alteração fora da seção F29:** o voltar `I225:5322;174:3019` do detalhe de OS da F28 ganhou uma 9ª condição: se a variável `317:7125` for `lancamento`, grava `todas` e vai para FD1. "Abrir OS" grava `lancamento` antes de navegar. Efeito colateral: o filtro da lista da F28 volta para "todas". É mecanismo só do protótipo; no app, o voltar é o da navegação.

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

**Componente novo:** "Status de parcela (ícone + rótulo)", `356:7931`, quatro variantes. Justificativa: o selo existente (`170:2935`) só tem texto, e o FIN-03 exige texto e ícone. PENDENTE relógio, PARCIAL meio círculo, PAGO marca, ATRASADO triângulo.

**Divergência com a F28:** as telas da F28 usam o selo sem ícone. Para a mesma linguagem visual, a F28 precisa adotar o `356:7931` (decisão da pessoa).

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
| Registrar pagamento | FR3, FR6 | FR2 | FR4, FR5, FR7 | FR1 |
| Lançamentos | FL3 | FL2 | FL4, FL5 | FL1, FL6 |
| Lançamento manual | FM4 | FM1 | FM3, FM5 | FM2 |
| Detalhe | FD3 | FD5 | FD4 | FD1, FD2 |

Todo erro de carga ou envio oferece "Tentar novamente". No erro de envio os dados digitados ficam.

## 10. Regras para o app

- Status da parcela vem calculado da API; o app não calcula nem grava.
- Lançamento é somente leitura: sem editar e sem estornar.
- Valores: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`; na lista e no detalhe, `signDisplay: 'always'` sobre o valor com o sinal do tipo. Exemplo: R$ 1.234,56.
- Datas: `Intl.DateTimeFormat('pt-BR')`, dd/mm/aaaa. A API guarda instantes em UTC (ADR-039).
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
| `financeiro.parcelas.filtro.todas` | Todas |
| `financeiro.parcelas.contagem` | {total} parcelas |
| `financeiro.parcelas.contagemEmAberto` | {total} parcelas em aberto |
| `financeiro.parcelas.vazio.titulo` | Nenhuma parcela em aberto |
| `financeiro.parcelas.vazio.mensagem` | Quando uma OS for parcelada, o que falta receber aparece aqui. |
| `financeiro.parcelas.vazio.acao` | Ver todas as parcelas |
| `financeiro.parcelas.carregando` | Carregando parcelas… |
| `financeiro.parcelas.erro.titulo` | Não foi possível carregar |
| `financeiro.parcelas.erro.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.parcelas.pagamentoRegistrado` | Pagamento registrado. |
| `comum.tentarNovamente` | Tentar novamente |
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
| `financeiro.pagamento.erro.formaObrigatoria` | Selecione a forma de pagamento. |
| `financeiro.pagamento.erroCarga.titulo` | Não foi possível carregar |
| `financeiro.pagamento.erroCarga.mensagem` | Verifique a internet da oficina e tente de novo. |
| `financeiro.lancamentos.periodo.de` | De |
| `financeiro.lancamentos.periodo.ate` | Até |
| `financeiro.lancamentos.periodo.aplicar` | Aplicar período |
| `financeiro.lancamentos.periodo.erro.fimAntesInicio` | A data final não pode ser antes da inicial. |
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

Contagens usam `Intl.PluralRules` (singular: "1 parcela", "1 lançamento"). A F28 tem `financeiro.pagamento.sucessoTotal` e `sucessoParcial`, mais informativas que "Pagamento registrado."; a pessoa escolhe qual usar.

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

Exceção: "Cancelar" desabilitado em FM4 e FR6 (`#6E6A66` sobre `#E2DEDA`, 4.01). Controle desabilitado é isento do critério 1.4.3.

Os chips de filtro da F28 ainda usam a borda `#E2DEDA`, abaixo de 3:1. Nas telas da F29 foi corrigido; a F28 não foi alterada.

### Foco, toque e leitor de tela

- Ordem de foco de cada tela: nas anotações e nas camadas de foco. Anel de 2 pt, petro sobre fundo claro e branco sobre fundo escuro ou colorido.
- Todo nó com clique mede 44 × 44 ou mais.
- Cartão e item de lista são lidos em bloco, com status, tipo e sinal em palavras ("menos 86 reais").
- Ícones de status e de erro são decorativos; o rótulo é lido. Não há imagem que precise de texto alternativo.
- Abas, filtros, tipo e forma anunciam "selecionado"; tipo e forma são grupos de opção única.
- `polite`: carregando, salvando, contagem e sucesso. `assertive`: erro de campo e de período. `alert`: erro de carga e de envio.
- Erro de campo liga mensagem ao campo (`aria-invalid`, `aria-describedby`; no React Native, `accessibilityHint` ou rótulo composto) e leva o foco ao primeiro inválido.
- Falha ou "não encontrado": a mensagem recebe o foco.

## 13. Dados pessoais e fictícios

Só dados inventados: clientes "Cecília Barros" e "Teodoro Lemos"; sem CPF, telefone ou e-mail. Protótipo sem dado pessoal real. No módulo real (F43): nome do cliente e valores devidos; finalidade cobrança e conferência de recebimento; base legal sugerida execução de contrato (art. 7º, V, LGPD); **prazo de retenção em aberto (D3)**.

## 14. Dúvidas (nada decidido em nome da pessoa)

| # | Dúvida | O que o protótipo faz |
|---|---|---|
| D1 | Pagamento maior que o saldo é permitido? (vem da F22) | Não desenha erro novo. A F28 tem um provisório (`financeiro.pagamento.erro.acimaDoSaldo`) |
| D2 | Quais formas de pagamento? | As quatro do CHECK da V2: DINHEIRO, PIX, CARTAO, BOLETO |
| D3 | Prazo de retenção | Sem proposta |
| D4 | A API da F07a filtra "Em aberto" e "Todas"? | Proposta de dois chips |
| D5 | Ordem dos lançamentos | Mais novo primeiro (suposto) |
| D6 | Detalhe mostra forma de pagamento e cliente? | Não; só os campos pedidos para a F23 |
| D7 | Quem escreve a descrição automática? | Supõe que vem da API |
| D8 | Descrição tem limite de 200 (`overview.md`); qual mensagem? | Sem erro desenhado; usar `maxLength` 200 no campo |
| D9 | `overview.md` prevê `pagamentos.data_pagamento` na F22; o formulário terá data? | Sem campo de data |
| D10 | `overview.md` prevê `financeiro.forma_pagamento`; o manual pede forma? | Só tipo, valor, descrição e data |
| D11 | Período inicial da lista | Mês atual (suposto) |
| D12 | Lançamento manual aceita data futura? | Sem regra desenhada |
| D13 | "Pix" ou "PIX"? (há teste pendente na F28) | "Pix", como o dicionário da F28 |

## 15. Verificado e não verificado

Verificado no arquivo (por script e capturas): 29 frames, 93 reações sem destino quebrado, alvos de toque, pares de contraste da tabela, texto sem truncamento após os ajustes.

Não verificado: modo Present, leitor de tela real, aparelho físico, 768 e 1280, fonte ampliada, `Intl` no Hermes. A skill `figma-use` não estava disponível nesta sessão.
