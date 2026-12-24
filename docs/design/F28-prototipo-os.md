# F28 — Protótipo de alta fidelidade das Ordens de Serviço (Figma)

- Autor: ESQUADRO (rota desta revisão: ESQUADRO → CRIVO)
- Data: 2026-11-24; revisado após o retorno da pessoa de 24/11, 23:27
- Feature: F28, critérios US-PROTO-OS-01 a 25 do PRD da BUSSOLA
- PRD: `docs/product/F28-prototipo-os.md`; recebido da F29: `docs/product/F29-recebido-da-F28-registro-pagamento.md`
- Estado: **entregue ao Figma, AGUARDANDO APROVAÇÃO. Não aprovado.** Falta a aprovação da pessoa e a decisão da base (F39). Seções 1, 11 e 12.

## 0. Resposta à revisão

| Critério | Pedido | Como ficou |
|---|---|---|
| 7 (navegação) | Ligar os cartões ou listar os de fora; preservar o filtro ao voltar | Filtro "Em andamento" leva à nova tela O6 (`310:6042`), o cartão abre D1 e o Voltar retorna à O6. O que ficou sem ligação está na seção 7, com o motivo. **O percurso em modo Present não foi feito** (o MCP não o aciona) |
| 12 (parcelas) | Aguardar a decisão sobre o resumo com "Ver parcelas" | **Sem mudança.** Se a pessoa aceitar o desvio, ele é registrado no PRD; se não, D10 é redesenhada com as 3 parcelas na própria seção |
| 14 (pagamento) | Frame 14b e sucesso que diferencia PAGO de PARCIAL | Feito: P14 a P18. P16 mostra PARCIAL (recebido R$ 40,00, falta R$ 60,00, botão mantido); P18 e P10 mostram PAGO |
| 16 (formulário da F29) | Depende da D1 | **Mestre `184:3835` não foi movido** (D1 sem decisão). Lido no Figma: os formulários de P6, P7, P8, P9, P13, P15 e P17 são INSTANCE do mestre, sem detach. A F29 ainda precisa adotá-lo |
| 17 (contraste, foco, alvo) | Chips e ícone em 44 pt; função do ícone; foco em todas as telas | Feito: chips e ícone em 44 pt; o ícone é a ação **Perfil** (ADR-014); camada de foco conferida por captura, desalinhamentos corrigidos em O1, O5, O6, D5 e D9 (seção 8) |
| Observação geral | F39 aprovada (critério 23) e D1 a D5 decididas | **Não resolvido: depende da pessoa.** No PRD da F39, a linha "Aprovação: não registrada" está na seção 12 |

## 1. Base dos frames: a F39 não está aprovada

O briefing manda partir do wireframe da F39 e a feature só começa com ele aprovado. O que verifiquei no repositório: a F39 não tem registro "Aprovado" (mesma situação registrada na F26, `docs/design/F26-prototipo-clientes-veiculos.md`, seção 1).

**A tarefa 1 está reaberta.** A base foi a referência `FPdB8RymAnN81pbKfizdzE` (componentes, variáveis e a página `20:2132`). Isso foi **escolha minha, não decisão da pessoa**. Se a F39 mudar a estrutura de alguma tela, os frames correspondentes precisam ser refeitos. Quem decide: a pessoa.

## 2. Acesso ao Figma

`create_session`, `get_screenshot` e `use_figma` funcionaram no arquivo `FPdB8RymAnN81pbKfizdzE`. A instrução `figma-use` não foi carregada nesta sessão; compensei com passos pequenos (leitura, escrita, conferência por captura e por leitura de volta). Identificadores de conta e de sessão não são registrados aqui. Capturas não foram versionadas (o registro é pelos ids dos nós).

## 3. Onde está o trabalho

- Arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132` "02 — Alta fidelidade", **seção `170:2912`** (3200 × 13251).
- 50 frames de tela, 11 componentes (seção 4) e, abaixo de cada frame, a anotação de acessibilidade e i18n (`Anotação de acessibilidade — <código>`, um cartão por frame, 50 no total).
- Cada frame tem, dentro dele, a camada `Camada de foco (selos numerados, ocultável)`.
- O mestre do cabeçalho `20:1079`, que fica fora da seção, não foi alterado (o ajuste de 44 pt foi feito nas instâncias).

## 4. Componentes da seção

| Componente | Nó |
|---|---|
| Badge de status | `170:2935` |
| Cartão de OS | `172:2925` |
| Cabeçalho | `174:3018` |
| Botão | `174:3037` |
| Campo de texto (variante `Estado=Erro` com borda primary, ver seção 8) | `174:3063` |
| Banner / Aviso | `174:3084` |
| Linha de item | `178:3281` |
| Opção de status | `182:3643` |
| Cartão de parcela | `184:3829` |
| Chip | `184:3834` |
| **Formulário de pagamento** (mestre provisório para a F29 adotar; não fazer detach) | `184:3835` |

Variáveis usadas (coleção `html.to.design` `1:2` e `OP-002 Identidade v2` `89:712`): petro `1:13` `#1E3A3F`, primary `1:29` `#B5453D`, fundo `1:25` `#F7F5F2`, branco `1:4`, texto secundário `1:41` `#6E6A66`, borda de cartão `1:50`, placeholder `89:716`, borda de campo `89:717` `#8C8780`, esqueleto `98:713`. Não criei variável nem estilo novo.

## 5. Os frames

Tamanho 362 × 772 (os frames de detalhe e parcelas crescem com o conteúdo: de 644 a 1087). Nome no Figma: `<código> — <título>`. Os dados são **fictícios** (seção 9).

| Grupo | Código | Estado | Nó |
|---|---|---|---|
| Lista | O1 | preenchida | `172:2928` |
| | O2 | vazio (nenhuma OS) | `175:2996` |
| | O3 | carregando | `175:3120` |
| | O4 | erro ao carregar | `175:3238` |
| | O5 | filtro sem resultado (Cancelada) | `175:3367` |
| | O6 | filtrada Em andamento | `310:6042` |
| Criar | N1 | preenchido | `177:3397` |
| | N2 | validação (3 campos) | `177:3549` |
| | N3 | salvando | `177:3706` |
| | N4 | erro ao salvar | `177:3855` |
| | N5 | sucesso | `177:4007` |
| | N6 | cliente sem veículo | `177:4153` |
| Detalhe | D1 | preenchido (em andamento) | `179:3257` |
| | D4 | vazio (aberta, sem itens) | `179:3487` |
| | D6 | entregue (somente leitura) | `179:3655` |
| | D7 | cancelada (somente leitura) | `179:3845` |
| | D2 | carregando | `181:3392` |
| | D3 | erro ao carregar | `181:3525` |
| | D5 | remover item (confirmação) | `181:3664` |
| | D8 | erro ao remover item | `181:3732` |
| | D9 | adicionar serviço | `181:3796` |
| | D10 | finalizada (3 parcelas) | `225:5316` |
| | D11 | editar desconto | `226:5374` |
| | D12 | desconto inválido | `226:5437` |
| | D13 | exemplo de totais | `226:5496` |
| Status | T1 | escolher próximo | `182:3644` |
| | T2 | OS em status final | `182:3800` |
| | T3 | cancelar OS (confirmação com motivo) | `182:3935` |
| | T4 | salvando | `182:4077` |
| | T5 | erro ao salvar | `182:4235` |
| | T6 | sucesso (detalhe após alterar) | `182:4396` |
| | T7 | matriz de transições (referência provisória, não é tela do app) | `182:4468` |
| Parcelas e pagamento | P1 | lista preenchida (OS #0204) | `185:3819` |
| | P2 | gerar parcelas | `185:3944` |
| | P3 | vazio (sem parcelamento) | `185:4096` |
| | P4 | carregando | `185:4135` |
| | P5 | erro ao carregar | `185:4161` |
| | P6 | registrar pagamento, preenchido | `185:4192` |
| | P7 | valor acima do saldo | `185:4342` |
| | P8 | registrando | `185:4500` |
| | P9 | erro ao registrar | `185:4653` |
| | P11 | erro ao gerar parcelas | `185:4808` |
| | P10 | pagamento registrado (PAGO) | `185:4965` |
| | P12 | parcelas da OS finalizada (3 parcelas) | `225:5413` |
| | P13 | valor vazio e sem forma | `227:5437` (instância do formulário `227:5445`) |
| | P14 | 2 parcelas de R$ 100,00 pendentes (OS #0205) | `310:6181` |
| | P15 | registrar R$ 40,00 | `310:6281` |
| | P16 | resultado PARCIAL, saldo R$ 60,00 | `310:6397` |
| | P17 | registrar R$ 100,00 na parcela 2 | `310:6339` |
| | P18 | resultado PAGO, saldo R$ 0,00 | `310:6465` |

## 6. Decisões de design (todas reversíveis)

1. **Parcelas no detalhe como seção.** O detalhe mostra um resumo e o botão "Ver parcelas (N)", que abre a lista cheia (P1, P12). É **desvio da premissa 1 do briefing, decisão minha, a confirmar**.
2. **Registro de pagamento = instância do mestre `184:3835`.** Sem detach, cópia nem variante criada na F28. O mestre é provisório até a F29 adotá-lo. Mensagens e chave `financeiro.pagamento.*` seguem o recebido da F29. Propriedade booleana de componente liga a mensagem de erro de "forma não selecionada" (só o P13 a ativa).
3. **Sem campo de data no pagamento** (D9 do PRD: `pagamentos` não tem coluna de data).
4. **Pagamento acima do saldo bloqueia** (D5): "O valor não pode ser maior que o saldo da parcela (R$ 62,50)."
5. **Parcelas só existem para OS FINALIZADA ou ENTREGUE.** Nos demais status o detalhe mostra o aviso "As parcelas ficam disponíveis quando a OS for finalizada."
6. **Status da parcela é calculado** (PENDENTE, PARCIAL, PAGO, ATRASADO), mostrado em texto e cor. Hoje no protótipo: 24/11/2026.
7. **Formas de pagamento:** DINHEIRO, PIX, CARTAO, BOLETO (V2). "Cartão" não separa débito e crédito.
8. **Transições de status** só com as opções válidas, pela tabela do PRD (D2), desenhada em T7. ENTREGUE e CANCELADA são terminais (T2, D6, D7).
9. **Confirmação de cancelamento (T3, critério 6):** botões "Confirmar" e "Voltar", com nome acessível longo (por exemplo "Confirmar cancelamento da OS #0207").
10. **Itens com valor congelado** (ícone de cadeado), desconto em reais que não passa da soma de serviços e peças (D11, D12) e totais (D13).
11. **D10 (OS finalizada) com itens somente leitura.** Suposição minha: o PRD não diz isso de forma explícita.
12. **Cabeçalhos com alvo de 44 × 44.** No detalhe, o botão Voltar; na lista (O1 a O6), o ícone de pessoa é a ação **Perfil**, com esse nome acessível (`docs/architecture/adr/ADR-014-adotar-referencia-figma-como-nova-identidade-visual.md`). Não há tela de Perfil nesta feature, então o ícone não navega.
13. **Resultado do pagamento diz o status da parcela:** "PAGO" ou "PARCIAL", com valor recebido e saldo, em `role="status"` (chaves `financeiro.pagamento.sucessoTotal` e `financeiro.pagamento.sucessoParcial`).

## 7. Navegação (modo Prototype)

Lido por script: **132 reações em 50 frames (126 de clique, 6 de tempo)**; 111 levam a um frame e 21 são "voltar"; nenhum destino quebrado. **25 de 50 frames são alcançáveis pelo clique a partir de O1.** Há 21 pontos de partida de fluxo da F28 (o principal e 20 para estados alternativos) e 1 da F27, que não alterei. A partir deles, 49 de 50 são alcançáveis; o único fora é T7 (tabela de referência, sem entrada nem saída).

- Ponto principal: "F28 — Fluxo principal (lista → detalhe → status → parcelas → pagamento)" em O1.
- Pagamento parcial e total: ponto próprio "F28 — Pagamento parcial e total (parcela de R$ 100,00)" em P14.
- **Filtro preservado:** lista → detalhe → voltar usa "voltar", então quem veio da O6 retorna à O6.
- **Limite do filtro:** depois de alterar o status ou registrar pagamento, o voltar leva à O1 sem filtro. D4 também volta direto à O1.
- **Sem ligação, e por quê:**
  - Cartões #0209 e #0208 (O1) e #0211 (N5): não há frame de detalhe dessas OS; ligar em outro mostraria dados errados.
  - Chips de filtro, menos "Em andamento" na O1: não há um frame por status. Os chips de O5 e O6 não navegam.
  - D1: os outros dois botões de remover e "Adicionar peça"; D4: "Adicionar peça". Há um frame de exemplo por ação.
  - Opções de status em T1, T4 e T5: o protótipo não guarda a escolha.
  - Botões desabilitados ou de estado inválido (N3, P7, P8, D12, P13, T4).
  - "Registrar pagamento" restante em P16 e P18.
- Caminhos **genéricos** (mostram um resultado, não dependem do dado digitado): N5 → D4, P2 → P12, P6 → P8 → P10.
- **Percorri o caminho só pelo grafo de reações, não em modo Present** (o MCP não aciona o Present).

## 8. Acessibilidade (medição por script no arquivo)

- **Texto:** 935 trechos medidos contra o fundo efetivo (fórmula de luminância relativa do WCAG 2.2, empilhando as cores de fundo dos ancestrais). **Nenhum abaixo do mínimo** (4,5:1; 3:1 para texto grande). Menor razão **4,68:1** (rótulo "Ordens" da navegação inferior, `#EE8279` sobre `#1E3A3F`); 4,93:1 em `#6E6A66` sobre `#F7F5F2`.
- **Borda de campo (WCAG 1.4.11, 3:1):** a variante `Estado=Erro` (`174:3052`) tinha borda `#E2B5B0` (**1,68:1**), trocada por primary `#B5453D` ligada à variável `1:29` (**4,97:1** sobre `#F7F5F2`). Campos normais: 3,28:1 (`#8C8780`). Campos desabilitados em N3 e N6 (1,23:1) ficam fora do critério (controle inativo).
- **Anel de foco** (calculado, não é remedição de nó): petro sobre `#F7F5F2` 11,14:1; petro sobre branco 12,12:1; branco sobre petro (cabeçalho) 12,12:1; borda primary de campo 4,97:1.
- **Camada de foco:** 50 camadas, selos numerados na ordem de leitura. 206 anéis conferidos por script contra os limites dos controles (única exceção: T7, que é tabela) e capturas de todas as telas com a camada ligada; O1, O5, O6, D5 e D9 tinham desalinhamento, foram corrigidos e recapturados. **A camada fica OCULTA por padrão**, para não bloquear o clique do protótipo.
- **Diálogos (D5 e D9):** o foco entra no diálogo e não sai dele; o que está atrás fica inerte. A camada e a anotação mostram só os controles do diálogo.
- **Anotação abaixo de cada frame:** ordem de foco, o que o leitor de tela deve anunciar, `aria-live` (assertive para erro, polite para sucesso e carregamento, `aria-busy` nos carregamentos), chaves i18n `area.componente.texto`, formatação pt-BR (moeda `R$ 1.234,56` e data `dd/mm/aaaa` via `Intl`) e alvo de toque.
- **Alvo de toque (nós com reação de clique): todos medem 44 × 44 ou mais.** Chips de filtro (antes 32 de altura) e ícone Perfil (antes 36 × 36) agora têm 44.
- **Cor não é o único sinal:** erro tem ícone e texto; o status da OS e da parcela tem texto.
- **Leitor de tela real (VoiceOver, TalkBack): não testado.** As anotações descrevem o que deve ser anunciado.

## 9. Tokens, tipografia e dados fictícios

- Recontagem das camadas visíveis das telas nos 50 frames: **2.195 preenchimentos e traços sólidos, 2.195 ligados a variável; 910 textos, 910 com estilo de texto** (sem a camada de foco). A medição de contraste (seção 8) usou outro filtro e leu 935 trechos.
- Dados inventados: clientes Otávio Neves, Cecília Barros, Teodoro Lemos, Valéria Antunes; placas JQP9C07, FNG2H45, MBR3F21, RTK4M81; OS de #0203 a #0213. Não é possível provar que não existem no mundo; registra-se a origem (inventada). O mapeamento OS ↔ cliente ↔ veículo é fictício.
- Nenhum CPF, telefone ou e-mail aparece nos frames.

## 10. Dúvidas do PRD (nada foi decidido em nome da pessoa)

| # | Estado nesta entrega |
|---|---|
| D1 (dono do registro de pagamento) | Padrão proposto aplicado: mestre da F29, ponto de entrada da F28. **Não confirmada** |
| D2 (transições) | Tabela do PRD desenhada (T1, T7). Aberta; a F20 fecha |
| D3 (tela de adicionar/remover item e desconto) | Desenhei D5, D8, D9, D11, D12 pelo padrão adotado. Aberta |
| D4 (gerar parcelas) | Desenhei P2 e P11. Aberta |
| D5 (pagamento acima do saldo) | Bloqueia (P7). Aberta |
| D9 (data do pagamento) | Sem campo. Aberta |
| D10, D11 | D11: estado vazio de parcelas em P3, com a ação de gerar. D10: só apontado |

## 11. O que não consegui fazer ou verificar

- **Aprovação da pessoa (tarefa 13): não houve. Não aprovado.**
- **F39 não aprovada** (seção 1).
- Critério 12: D10 não foi redesenhada; espera a decisão sobre o desvio.
- Critério 16: mestre não movido para a seção da F29; espera a D1.
- Modo Present e clique real não foram abertos; só o grafo de reações foi lido.
- Leitor de tela real e aparelho físico não testados.
- Não fiz leitura de sentido, frame a frame, de textos, opções, valores e anotações de todos os 50 frames.
- Link restrito à equipe: o MCP não lê nem altera permissões de compartilhamento.
- Em N3 e N6 as bordas dos campos desabilitados ficam abaixo de 3:1 por serem controles inativos; interpretação minha de 1.4.11, **a conferir pelo CRIVO**.
- Código, telas de Financeiro (F29), edição e estorno de pagamento, PDF, assinatura, WhatsApp e gateway: fora do escopo.

## 12. Próximo passo

1. O CRIVO confere o protótipo contra os critérios 01 a 25.
2. A pessoa percorre o fluxo em modo Present, decide a base (F39), o desvio do critério 12 e as dúvidas D1 a D5, D9 e D11, e aprova ou pede ajustes.
3. A F29 adota o mestre `184:3835` sem detach.
