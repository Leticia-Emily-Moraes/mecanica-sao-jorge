# F28 — Protótipo de alta fidelidade das Ordens de Serviço (Figma)

- Autor: ESQUADRO (rota: ESQUADRO → CRIVO)
- Data: 2026-11-24; revisado em 24/11 e, após o retorno da pessoa de 24/12, 08:47, em 2026-12-24
- Feature: F28, critérios US-PROTO-OS-01 a 25 do PRD da BUSSOLA
- PRD: `docs/product/F28-prototipo-os.md`; recebido da F29: `docs/product/F29-recebido-da-F28-registro-pagamento.md`; textos e chaves: `docs/design/F28-textos-i18n.md`
- Estado: **entregue ao Figma, AGUARDANDO APROVAÇÃO. Não aprovado.** A F39 não está aprovada, então a F28 não pode ser reapresentada para aprovação (critério 23). Seções 1, 11 e 12.

## 0. Resposta à revisão de 24/12

"Lido" é leitura por script no arquivo; "captura" é `get_screenshot`. Nada foi percorrido em modo Present.

| Critério | Pedido | Como ficou |
|---|---|---|
| 1 (adicionar peça) | Tela de adicionar peça com quantidade; conferir com petro e primary | Criado D14 (`315:7056`). Os 64 frames foram vistos por captura; petro e primary ligados a variável (seção 8) |
| 2 (quatro estados) | Vazio, carregando e erro ao carregar no formulário de criação | Criados N7, N8 e N9, com texto e "Tentar novamente". Estados por tela na seção 5 |
| 3 (busca) | Busca sem resultado com mensagem própria e limpar; conferir filtro | Criado O7 ("Limpar busca"), diferente de O2 (nenhuma OS) e de O5 (filtro sem resultado) |
| 4 (ABERTA) | Só EM_ANALISE e CANCELADA; CANCELADA em primary com texto | Criados T8 e T9, e os resultados D16 e D17 |
| 5 (status final) | Comprovar que ENTREGUE e CANCELADA não oferecem mudança | T2, D6, D7 e D17 dizem em texto que o status é final; sem botão "Alterar status" (captura) |
| 6 (Confirmar e Voltar) | Status só muda depois de Confirmar | T3 e T9: "Confirmar" leva ao resultado e "Voltar" retorna. Lido nas reações; **não conferido em Present** |
| 7 (navegação) | Não perder o filtro depois de mudar status ou pagar; percorrer em Present | Variável `lista/filtroAtivo` e voltar condicional para O1, O5, O6 ou O9; depois de mudar o status, O8 (seção 7). **Present não foi percorrido** |
| 8 (criação) | Frame anterior ao preenchimento e fluxo até o detalhe em ABERTA | N7, N10, N1, N3, N5 e D15 (OS #0211, ABERTA, com previsão) ligados a partir de "Nova OS" |
| 9 (três erros) | Texto junto ao campo e foco no primeiro inválido | N2: três erros junto aos campos e anel visível no veículo |
| 10 (totais) | Comprovar D13 | Captura: serviços R$ 120,00, peças 2 × R$ 45,00 = R$ 90,00, desconto R$ 10,00, total R$ 200,00, "Valores congelados na venda" |
| 11 (desconto) | Erro em texto e total nunca negativo | D12: "O desconto não pode ser maior que R$ 485,00.", total inalterado. D1 ganhou "Desconto · Editar" visível, que abre D11 |
| 12 (parcelas) | Aguardar a decisão sobre "Ver parcelas" | **Sem decisão: D10 não foi redesenhada.** Nada a registrar no PRD ainda |
| 13 (estado vazio de parcelas) | OS não FINALIZADA nem ENTREGUE explica quando aparecem | D4, D15, D16 e D1 mantêm o aviso; faltava em D7 e D17, que ganharam mensagem de OS cancelada |
| 14 (pagamento) | R$ 100,00 dá PAGO; R$ 40,00 dá PARCIAL, saldo R$ 60,00 | P14 a P18 conferidos por captura. **Fechamento depende do formulário comum com a F29** |
| 15 (validação) | Frame de valor zero; forma ausente; valor vazio | Criado P19 (valor zero); P13 cobre valor vazio e forma ausente; anel no primeiro inválido |
| 16 (formulário da F29) | Depende da D1 | **Sem decisão: mestre não movido** (`184:3835`). Os formulários da F28 são instâncias, sem detach; a F29 ainda precisa adotá-lo |
| 17 (contraste, foco, alvo) | Medir nos nós e submeter `placeholderError` | Medições na seção 8. `color/text/placeholderError` **segue aguardando aprovação** |
| 18 (anúncios) | Cada estado indica o anúncio | As 64 anotações citam `aria-live` (lido) |
| 19 (formatos e chaves) | `R$ 1.234,56`, `dd/mm/aaaa`, chave em cada texto | Datas dos cartões corrigidas para `dd/mm/aaaa`; dicionário em `F28-textos-i18n.md`. **As anotações citam só as chaves principais**; a lista completa fica no dicionário |
| 20 (dados fictícios) | Nomes, telefones e placas | Só dados inventados; nenhum telefone nos frames (seção 9) |
| 23 (F39) | Não reapresentar sem a aprovação da F39 | **Bloqueado: a F39 não está aprovada** (seção 1) |
| Observação geral | F39, D1 a D5 e critério 12 decididos; evidência por frame | **Não resolvido: depende da pessoa.** O P7 bloqueia pagamento acima do saldo só de forma provisória (D5 aberta). Evidência por frame: ids na seção 5 |

## 1. Base dos frames: a F39 não está aprovada

O briefing manda partir do wireframe da F39 e a feature só começa com ele aprovado. O que verifiquei no repositório: a F39 não tem registro "Aprovado" (`docs/product/F39-redesenho-wireframes-navegacao-figma.md`: "Aprovação: não registrada").

**A tarefa 1 está reaberta.** A base foi a referência `FPdB8RymAnN81pbKfizdzE` (componentes, variáveis e a página `20:2132`). Isso foi **escolha minha, não decisão da pessoa**. Depois de a F39 ser aprovada, os frames da F28 precisam ser revisados contra o wireframe final. Quem decide: a pessoa.

## 2. Acesso ao Figma

`create_session`, `get_screenshot` e `use_figma` funcionaram no arquivo `FPdB8RymAnN81pbKfizdzE`. A instrução `figma-use` não pôde ser carregada nesta sessão (não há ferramenta de leitura de recursos); compensei com passos pequenos (escrita, captura e leitura de volta). Identificadores de conta e de sessão não são registrados aqui. Capturas não foram versionadas (o registro é pelos ids dos nós).

## 3. Onde está o trabalho

- Arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132` "02 — Alta fidelidade", **seção `170:2912`** (3200 × 17720).
- 64 frames de tela, 11 componentes (seção 4) e, abaixo de cada frame, a anotação de acessibilidade e i18n (`Anotação de acessibilidade — <código>`, 64 cartões).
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

Variáveis usadas (coleção `html.to.design` `1:2` e `OP-002 Identidade v2` `89:712`): petro `1:13` `#1E3A3F`, primary `1:29` `#B5453D`, fundo `1:25` `#F7F5F2`, branco `1:4`, texto secundário `1:41` `#6E6A66`, borda de cartão `1:50`, placeholder `89:716`, borda de campo `89:717` `#8C8780`, esqueleto `98:713`. Nesta revisão criei a coleção `F28 Protótipo` (`317:7124`) com a variável de texto `lista/filtroAtivo` (`317:7125`), usada só pela navegação do protótipo. Não criei token de cor nem estilo novo.

## 5. Os frames

Largura 362; a altura é 772 e cresce nos detalhes e parcelas, conforme o conteúdo. Nome no Figma: `<código> — <título>`. Os dados são **fictícios** (seção 9).

| Grupo | Código | Estado | Nó |
|---|---|---|---|
| Lista | O1 | preenchida | `172:2928` |
| | O2 | vazio (nenhuma OS) | `175:2996` |
| | O3 | carregando | `175:3120` |
| | O4 | erro ao carregar | `175:3238` |
| | O5 | filtro sem resultado (Cancelada) | `175:3367` |
| | O6 | filtrada Em andamento | `310:6042` |
| | O7 | busca sem resultado, com "Limpar busca" | `315:6794` |
| | O8 | filtro Em andamento depois da mudança de status | `315:7535` |
| | O9 | filtrada Entregue | `315:7647` |
| Criar | N7 | vazio (formulário antes do preenchimento) | `315:6467` |
| | N8 | carregando clientes e veículos | `315:6636` |
| | N9 | erro ao carregar clientes e veículos | `315:6666` |
| | N10 | cliente escolhido, falta o veículo | `315:6553` |
| | N1 | preenchido | `177:3397` |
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
| | D14 | adicionar peça, com quantidade | `315:7056` |
| | D10 | finalizada (3 parcelas) | `225:5316` |
| | D11 | editar desconto | `226:5374` |
| | D12 | desconto inválido | `226:5437` |
| | D13 | exemplo de totais | `226:5496` |
| | D15 | nova OS aberta (#0211) | `315:6710` |
| | D16 | depois de abrir a análise | `315:7338` |
| | D17 | cancelada quando estava aberta | `315:7428` |
| Status | T1 | escolher próximo (em andamento) | `182:3644` |
| | T8 | OS aberta: só EM ANÁLISE e CANCELADA | `315:7217` |
| | T9 | cancelar OS aberta (Confirmar e Voltar) | `315:7287` |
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
| | P7 | valor acima do saldo (regra provisória, D5) | `185:4342` |
| | P8 | registrando | `185:4500` |
| | P9 | erro ao registrar | `185:4653` |
| | P11 | erro ao gerar parcelas | `185:4808` |
| | P10 | pagamento registrado (PAGO) | `185:4965` |
| | P12 | parcelas da OS finalizada (3 parcelas) | `225:5413` |
| | P13 | valor vazio e sem forma | `227:5437` |
| | P19 | valor zero | `315:7752` |
| | P14 | 2 parcelas de R$ 100,00 pendentes (OS #0205) | `310:6181` |
| | P15 | registrar R$ 40,00 | `310:6281` |
| | P16 | resultado PARCIAL, saldo R$ 60,00 | `310:6397` |
| | P17 | registrar R$ 100,00 na parcela 2 | `310:6339` |
| | P18 | resultado PAGO, saldo R$ 0,00 | `310:6465` |

### Estados por tela

| Tela | Preenchido | Vazio | Carregando | Erro | Sucesso |
|---|---|---|---|---|---|
| Lista | O1 | O2 (O5 e O7 sem resultado) | O3 | O4 | não se aplica |
| Criar | N1 | N7 (N6 sem veículo) | N8 e N3 | N9, N4 e N2 | N5 |
| Detalhe | D1 | D4 | D2 | D3 e D8 | D15 |
| Status | T1 e T8 | T2 | T4 | T5 | T6 e D16 |
| Parcelas | P1 | P3 | P4 | P5 e P11 | P12 |
| Pagamento | P6 | P13 | P8 | P9, P7 e P19 | P10, P16 e P18 |

## 6. Decisões de design (todas reversíveis)

1. **Parcelas no detalhe como seção.** O detalhe mostra um resumo e o botão "Ver parcelas (N)", que abre a lista cheia (P1, P12). É **desvio da premissa 1 do briefing, decisão minha, a confirmar**.
2. **Registro de pagamento = instância do mestre `184:3835`.** Sem detach, cópia nem variante criada na F28. O mestre é provisório até a F29 adotá-lo. Mensagens e chave `financeiro.pagamento.*` seguem o recebido da F29.
3. **Sem campo de data no pagamento** (D9 do PRD: `pagamentos` não tem coluna de data).
4. **Pagamento acima do saldo bloqueia** (P7), **provisório: depende da decisão D5, ainda aberta**.
5. **Parcelas só existem para OS FINALIZADA ou ENTREGUE.** Nos demais status o detalhe avisa quando ficam disponíveis; na OS cancelada, diz que ela não tem parcelas.
6. **Status da parcela é calculado** (PENDENTE, PARCIAL, PAGO, ATRASADO), mostrado em texto e cor. Hoje no protótipo: 24/11/2026.
7. **Formas de pagamento:** DINHEIRO, PIX, CARTAO, BOLETO (V2). "Cartão" não separa débito e crédito.
8. **Transições de status** só com as opções válidas, pela tabela do PRD (D2), desenhada em T7. ENTREGUE e CANCELADA são terminais (T2, D6, D7, D17).
9. **Confirmação de cancelamento (T3 e T9, critério 6):** botões "Confirmar" e "Voltar", com nome acessível longo.
10. **Itens com valor congelado** (ícone de cadeado), desconto em reais que não passa da soma de serviços e peças (D11, D12) e totais (D13).
11. **D10 (OS finalizada) com itens somente leitura.** Suposição minha: o PRD não diz isso de forma explícita.
12. **Cabeçalhos com alvo de 44 × 44.** Na lista, o ícone de pessoa é a ação **Perfil** (ADR-014). Não há tela de Perfil nesta feature, então o ícone não navega.
13. **Resultado do pagamento diz o status da parcela:** "PAGO" ou "PARCIAL", com valor recebido e saldo, em `role="status"`.
14. **Editar desconto visível:** o bloco de totais era clicável sem indicação. Em D1 o rótulo virou "Desconto · Editar", com anel de foco próprio; o nome acessível é "Editar desconto".
15. **Filtro guardado em variável** do protótipo. No app, o filtro deve ficar no estado da navegação.
16. **"Abrir OS" sem preenchimento (N7, N10) leva à validação N2**, não ao salvamento.
17. **Foco:** anel petro de 2 px visível no primeiro campo inválido (N2, P7, P13, P19, D12). Chips de filtro e opções de status usam um anel no grupo (um ponto de parada, setas dentro dele).
18. **Previsão no detalhe:** incluída só em D15, com o valor digitado na criação. Os outros detalhes não mostram previsão.

## 7. Navegação (modo Prototype)

Lido por script: **186 reações em 64 frames (179 de clique, 7 de tempo)**; nenhum destino quebrado. **39 de 64 frames são alcançáveis pelo clique a partir de O1**, 44 a partir de O1 e P14. Há 26 pontos de partida de fluxo da F28 e 1 da F27, que não alterei. A partir dos da F28, 63 de 64 são alcançáveis; o único fora é T7 (tabela de referência).

- Criação: O1 "Nova OS" → N8 → N7 → N10 → N1 → N3 → N5 → D15.
- OS aberta: D4 ou D15 "Alterar status" → T8 → D16, ou CANCELADA → T9 → "Confirmar" → D17.
- OS em andamento: D1 → T1 → T3 ("Confirmar" → D7) ou T4 → T6.
- Filtro: o chip grava o filtro; o voltar usa quatro ações condicionais (O6, O9, O5 ou O1). Depois de mudar o status, T6 volta à O8.
- **Sem ligação ou genérico, e por quê:**
  - Cartões sem frame de detalhe (#0209, #0208) e chips sem frame por status.
  - "Alterar status" em D16 e T6: não há frame com as opções de EM_ANALISE nem de FINALIZADA.
  - D4 "Adicionar peça" (D14 é da OS #0207). "Adicionar à OS" em D14 volta sem mostrar a peça somada.
  - D4 e D15 "Adicionar serviço" abrem D9, que é da OS #0207. D15 "Alterar status" abre T8, que mostra a #0210.
  - P12 "Registrar pagamento" abre P6 (OS #0204); T3 (#0207) "Confirmar" abre D7 (#0203).
  - Botões desabilitados ou de estado inválido não navegam.
- **Percorri o caminho só pelo grafo de reações, não em modo Present** (o MCP não o aciona).

## 8. Acessibilidade (medição por script no arquivo, 64 frames)

- **Texto:** 1.313 trechos visíveis medidos contra o fundo efetivo (luminância relativa do WCAG 2.2). **Nenhum abaixo do mínimo** (4,5:1; 3:1 para texto grande). Menor razão **4,68:1** (rótulo "Ordens" da navegação inferior, `#EE8279` sobre `#1E3A3F`); 4,93:1 em `#6E6A66` sobre `#F7F5F2`.
- **Componentes (WCAG 1.4.11, 3:1):** campo normal 3,28:1 (`#8C8780`); campo com erro 4,97:1 (primary; a borda anterior `#E2B5B0` tinha 1,68:1). Abaixo de 3:1, medidos antes dos últimos ajustes: bordas de campos desabilitados em N3 e N6 (1,23:1, controle inativo), esqueleto de D2 (1,01:1, decorativo) e borda do cartão de opção em T1 e T8 (1,23:1; a opção é identificada pelo círculo, cerca de 3,57:1).
- **Anel de foco** (calculado pelas cores): petro sobre `#F7F5F2` 11,14:1; petro sobre branco 12,12:1.
- **Camada de foco:** uma por frame, com selos na ordem de leitura. 436 retângulos de anel conferidos por script contra os controles, nenhum solto (contagem anterior ao anel de "Editar desconto"). **A camada fica OCULTA por padrão**, então o foco não aparece em Present.
- **Diálogos (D5, D9, D14):** o foco entra no diálogo e não sai dele; o fundo fica inerte.
- **Anotação abaixo de cada frame:** ordem de foco, anúncio do leitor de tela, `aria-live` (assertive para erro, polite para sucesso e carregamento), chaves i18n e formatos pt-BR. As 64 citam `aria-live`.
- **Alvo de toque: 179 nós com reação de clique, todos medem 44 × 44 ou mais.**
- **Cor não é o único sinal:** erro tem ícone e texto; status tem texto.
- **`color/text/placeholderError`** (`209:2039`): proposto na F27, usa `#66625E` (5,0:1); **aguarda aprovação da pessoa**.
- **Leitor de tela real (VoiceOver, TalkBack): não testado.** As anotações descrevem o que deve ser anunciado.

## 9. Tokens, tipografia e dados fictícios

- Nos 64 frames: **3.107 preenchimentos e traços sólidos visíveis, todos ligados a variável**. 63 trechos de texto sem estilo são as etiquetas com o código do frame no canvas, que não são interface.
- Todos os frames usam petro; frames sem primary não têm elemento destrutivo nem principal.
- Dados inventados: clientes Otávio Neves, Cecília Barros, Teodoro Lemos, Valéria Antunes; "Marina" como termo de busca; placas JQP9C07, FNG2H45, MBR3F21, RTK4M81. Não é possível provar que não existem no mundo; registra-se a origem (inventada).
- Nenhum CPF, telefone ou e-mail aparece nos frames. O protótipo não coleta dado pessoal real.

## 10. Dúvidas do PRD (nada foi decidido em nome da pessoa)

| # | Estado nesta entrega |
|---|---|
| D1 (dono do registro de pagamento) | Padrão proposto aplicado: mestre da F29, ponto de entrada da F28. **Não confirmada** |
| D2 (transições) | Tabela do PRD desenhada (T1, T7, T8). Aberta; a F20 fecha |
| D3 (adicionar/remover item e desconto) | Desenhados D5, D8, D9, D11, D12, D14. Aberta |
| D4 (gerar parcelas) | Desenhados P2 e P11. Aberta |
| D5 (pagamento acima do saldo) | P7 bloqueia de forma provisória. **Aberta** |
| D9 (data do pagamento) | Sem campo. Aberta |
| D10, D11 | D11: estado vazio de parcelas em P3, com a ação de gerar. D10: só apontado |
| Critério 12 ("Ver parcelas") | Aberto |

## 11. O que não consegui fazer ou verificar

- **Aprovação da pessoa (tarefa 13): não houve. Não aprovado.**
- **F39 não aprovada** (seção 1); a F28 não deve ser reapresentada antes disso.
- Critério 12: D10 não foi redesenhada; espera a decisão sobre o desvio.
- Critério 16: mestre não movido para a seção da F29; espera a D1.
- Modo Present e clique real não foram abertos (critérios 6 e 7); só o grafo de reações foi lido.
- Leitor de tela real e aparelho físico não testados.
- Link restrito à equipe: o MCP não lê nem altera permissões de compartilhamento.
- A leitura visual dos 64 frames foi feita por captura; não substitui a conferência de sentido pelo CRIVO.
- A interpretação de 1.4.11 para controles desabilitados e cartões de opção é minha, **a conferir pelo CRIVO**.
- Código, telas de Financeiro (F29), edição e estorno de pagamento, PDF, assinatura, WhatsApp e gateway: fora do escopo.

## 12. Próximo passo

1. O CRIVO confere o protótipo contra os critérios 01 a 25.
2. A pessoa decide a base (F39), o desvio do critério 12, as dúvidas D1 a D5 e o token `placeholderError`.
3. Com a F39 aprovada, revisar os frames contra o wireframe final.
4. A pessoa percorre o fluxo em modo Present e aprova ou pede ajustes.
5. A F29 adota o mestre `184:3835` sem detach.
