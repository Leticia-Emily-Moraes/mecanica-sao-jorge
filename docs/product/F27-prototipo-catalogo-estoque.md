# PRD — F27: Protótipo de alta fidelidade de Catálogo e Estoque

- Prioridade: P1
- Área: Frontend
- Sprint: Sprint 03: Catálogo e Estoque
- Dono da execução (Figma): ESQUADRO
- Autora: BUSSOLA (Product Owner)
- Data: 2026-12-23 (revisão 1 deste arquivo; antes dele a F27 só tinha o texto do briefing)
- Etapa da rota: BUSSOLA (1/4), depois ESQUADRO, ORLA e CRIVO
- Depende de: F00, F24 e F39 (premissa A1; exceção registrada em 2026-11-24, ver seção 12)
- Gate: este protótipo libera a F36 (front de Catálogo e Estoque) só depois do registro da seção 12, regra do ADR-056 (proposto; o ADR-007 do repositório trata de outro assunto)
- Estado: PRD fechado para o ESQUADRO. Aprovação: Não aprovado (seção 12). Figma: bloqueado para esta etapa.

## 0. Como ler

Separo o que li do que suponho.

- Li no repositório: o briefing, `docs/product/ux-ui-mapeamento.md` (seção 6), `docs/design/F27-prototipo-catalogo-estoque.md`, a seção F27 de `docs/design/figma.md`, `docs/api/pecas.md`, `docs/api/servicos.md`, `docs/api/erros.md`, o ADR-055, `docs/product/F05a-criterios-redistribuidos.md` e, no ramo `feat/f16-f05g-movimentacao-de-estoque`, o `docs/api/movimentacoes-estoque.md` e o `MovimentacaoEstoqueRequest`. Vi as capturas `docs/design/f27-capturas-r22-12/antes-M3.png`, `antes-M4.png`, `antes-M5.png` e `antes-P10.png`.
- Não abri o Figma. Esta sessão não tem ferramenta do Figma. Tudo que digo sobre o conteúdo de um frame vem das quatro capturas acima ou dos documentos do ESQUADRO. Frame que não vi está marcado como "não verificado". Por isso os critérios 1, 5 e 14 da revisão seguem bloqueados (seção 9).
- Não rodei API. O contrato da F16 vem do documento e do código lido no ramo da F16, que não está na `main`. O contrato da F15 (PUT de peça) e da F12 (PUT de serviço) vem do ADR-055 e dos critérios 9, 10 e 17 a 19; não achei o código deles no repositório.
- Fora do meu escopo: decidir regra de negócio nova. Onde o texto do protótipo diverge do contrato, o contrato vence e a divergência vira ajuste de frame (seção 5).
- Teste desta etapa: `docs/product/f27-prd.test.mjs` verifica a estrutura deste documento e os cálculos de contraste citados. Não prova nada sobre o Figma.

## 1. Visão e histórias

Antes de o Expo começar o Catálogo, a pessoa que aprova precisa percorrer em alta fidelidade o fluxo inteiro: achar um serviço ou peça, cadastrar, editar, ver o alerta de estoque baixo, registrar uma movimentação e ler o histórico. O desenho tem de refletir o que a API faz de verdade, para a F36 espelhar o Figma sem adivinhar.

- H1. Como pessoa que aprova o front, quero percorrer o Catálogo e o Estoque em alta fidelidade, com os quatro estados de cada tela, para aprovar o desenho antes de o Expo começar.
- H2. Como atendente da oficina, quero ver na lista de peças quais estão com estoque baixo, com texto e ícone além da cor, para repor antes de faltar.
- H3. Como atendente, quero registrar entrada, saída e ajuste com motivo e ver o histórico da peça, para saber por que o saldo mudou.
- H4. Como atendente, quero ativar e inativar um serviço sem excluí-lo, para tirar da lista de venda o que a oficina não faz mais sem perder o histórico.
- H5. Como pessoa da ORLA que implementa a F36, quero que cada mensagem de erro do protótipo corresponda a um código e a uma chave de erro do contrato, para não inventar texto nem tratamento.

## 2. Escopo e prioridade

Dentro (como no briefing): Serviços (lista com busca, criar, editar, ativar e inativar), Peças (lista com busca e alerta, criar, editar), Movimentação de estoque (registro e histórico por peça), componentes reaproveitáveis, foco visível, contraste AA e navegação coerente com a tab bar da F34 e com a F39.

Fora: código; protótipos de Clientes e Veículos (F26), OS (F28) e Financeiro (F29); regra de negócio real (o protótipo mostra estados, não calcula estoque); ativar e inativar peça (não existe na API); filtro "só estoque baixo" e ordenação por alerta (D2 da F05, resposta "não agora"); estorno ou edição de movimentação (histórico é imutável).

Prioridade pelo valor para quem usa (1 = primeiro):

| # | Item | Por que nessa ordem |
|---|---|---|
| 1 | Aprovação formal com versão nomeada (US-PROTO-CAT-06) | Sem ela a F36 não começa. Depende da pessoa |
| 2 | Alinhar movimentação e edição de peça ao contrato (US-PROTO-CAT-10, 11) | Hoje o protótipo promete o que a API recusa: motivo opcional, ajuste com sinal, saída como 409 e interruptor de situação na peça. Seria retrabalho na F36 |
| 3 | Selo Inativo com ícone e contraste AA (US-PROTO-CAT-12) | Falha de acessibilidade medida: 4,44:1 |
| 4 | Frames de sucesso que faltam e frame P16 (US-PROTO-CAT-02) | Completa os quatro estados |
| 5 | Percurso no Present e retorno de P12 (US-PROTO-CAT-04) | Prova o fluxo |
| 6 | Componentes únicos e paridade com F26, F28 e F41 (US-PROTO-CAT-15) | Evita cópia na F36 |
| 7 | Orientação de privacidade no motivo (US-PROTO-CAT-16) e usuário no histórico (US-PROTO-CAT-17) | Dependem de D5 e D6 |

Fica para depois: filtro e ordenação por estoque baixo (gatilho: catálogo acima de cerca de 200 peças ou pedido da oficina); inativar peça; fotos da peça; relatório de margem; tela de detalhe da peça separada do histórico (D1 fechou em tela própria de histórico); busca por categoria.

## 3. Glossário

- Serviço: item do catálogo de mão de obra (nome, valor padrão de mão de obra, tempo estimado em horas decimais, ativo ou inativo).
- Peça: item do catálogo com estoque (nome, código único, custo, preço de venda, estoque mínimo, saldo).
- Saldo: quantidade em estoque. Só muda por movimentação.
- Movimentação: linha imutável do histórico com tipo, variação com sinal, saldo anterior e posterior, motivo, data e usuário.
- ENTRADA e SAIDA: a quantidade informada é a diferença (inteiro maior ou igual a 1).
- AJUSTE: a quantidade informada é a contagem física final (inteiro maior ou igual a 0 e diferente do saldo). O histórico guarda a diferença.
- Estoque baixo: saldo menor ou igual ao estoque mínimo. A API devolve `estoqueBaixo`; o texto é do app.
- Serviço inativo: continua no catálogo e nas OS antigas; deixa de ser oferecido para novas.
- Token: variável de design (petro `#1E3A3F`, primary `#B5453D`).
- Quatro estados: vazio, carregando, erro e preenchido.
- Componente mestre e instância: o original no Figma e o uso dele numa tela.
- Chave de erro: texto estável `recurso.form.campo.situacao` que a API devolve em `erros`; o texto em português é do app.

## 4. Conferência dos textos do protótipo contra os contratos (instrução do comandante)

Método: li o texto das quatro capturas e o que o documento do design cita de cada frame, e comparei com o contrato. Frame que não vi: não verificado. O contrato vence. A API devolve `codigo` e `chave`; o texto em português é do app (ADR-055, regra 2). "Bate com o contrato" quer dizer: existe texto para cada chave e o texto não promete o que a API não faz.

Situação: Confere = igual ao contrato. Diverge = ajuste de frame na seção 5. Não verificado = frame que não vi.

### 4.1 Movimentação (F16; fontes: `docs/api/movimentacoes-estoque.md` no ramo da F16 e ADR-055)

| Frame | Texto ou comportamento no protótipo | Contrato | Situação |
|---|---|---|---|
| M3 | Rótulo "Motivo (opcional)" | `motivo` obrigatório, 1 a 255 caracteres, em todo tipo (`movimentacao.form.motivo.obrigatorio`) | Diverge |
| M3 | "Selecione o tipo de movimentação" sob o seletor | `tipo` ausente cai em 400 `VALIDACAO_CAMPO` no campo `tipo`. O seletor do app não envia tipo inválido. Chave: `tipo.obrigatorio` no código e `tipo.invalido` no ADR-055 (D7) | Confere (texto); chave a fechar |
| M3 | "Informe um valor maior que zero" sob Quantidade | ENTRADA e SAIDA: inteiro maior ou igual a 1; chave `movimentacao.form.quantidade.invalida` | Confere |
| M3, M4, M5 | Banner "Revise os campos destacados." | Erro de campo: 400 `VALIDACAO_CAMPO` com `erros` | Confere |
| M4 | Campo "Quantidade do ajuste (un.)" com -1 e a ajuda "Use o sinal de menos para reduzir o estoque. Ex.: -1." | AJUSTE recebe a contagem final, maior ou igual a 0; negativo é 400 `quantidade.invalida`. A diferença é calculada pelo service | Diverge |
| M4 | "Motivo do ajuste *" e "Informe o motivo do ajuste" | Motivo obrigatório (chave única `motivo.obrigatorio`) | Confere; o texto passa a ser um só para todo tipo (seção 5) |
| M4 | Sem estado para contagem igual ao saldo | 400 `VALIDACAO_CAMPO`, chave `movimentacao.form.quantidade.ajusteIgual` | Diverge (falta estado) |
| M5 | Banner "Saída maior que o estoque atual." e premissa de 409 | 400 `ESTOQUE_INSUFICIENTE`, campo `quantidade`. Não é 409. O 409 `GRAVACAO_SIMULTANEA` é só para espera de lock acima de 3 s | Diverge |
| M5 | "O estoque atual é 12 un. Informe até 12." sob Quantidade | A API não devolve o saldo no erro (ADR-055, regra 1); o número vem do saldo que o app já tem da peça | Confere, com condição (D8) |
| M8 | Erro de conexão ao registrar | Falha de rede, 5xx, 415 e `CORPO_INVALIDO` não têm campo | Confere |
| sem frame | Espera de lock acima de 3 s | 409 `GRAVACAO_SIMULTANEA`; repetir é seguro | Falta estado (seção 5, item 5) |
| P12 a P15 | Linha do histórico: tipo, quantidade com sinal, motivo, data | `tipo`, `quantidade` com sinal (SAIDA de 4 volta -4; no AJUSTE é a diferença), `quantidadeAnterior`, `quantidadePosterior`, `motivo`, `criadoEm` em UTC, `usuario` com `id` e `nome` | Não verificado: a linha de AJUSTE mostra a diferença, não a contagem? |
| P12 | Sem usuário na linha | A API devolve `usuario.nome`; mostrar é decisão de produto (D5) | Pendente de D5 |

### 4.2 Peças (F14, F15, F17; fontes: `docs/api/pecas.md`, ADR-055, critérios 17 a 19)

| Frame | Texto ou comportamento no protótipo | Contrato | Situação |
|---|---|---|---|
| P1 | Selo "Estoque baixo" com ícone e primary quando saldo menor ou igual ao mínimo; Vela de ignição 4 un. com mínimo 4 un. | `estoqueBaixo` verdadeiro quando saldo menor ou igual ao mínimo (F17, ADR-035); igual ao mínimo já alerta | Confere |
| P1 | Cartão com nome, código, saldo, mínimo e preço | A lista devolve `precoVenda`, `quantidadeEstoque`, `estoqueMinimo`, `estoqueBaixo`. Não devolve custo | Confere, se o cartão não mostrar custo (não verificado) |
| P1 | Peça com saldo 0 e mínimo 0 | Hoje alerta (0 menor ou igual a 0). A oficina não respondeu se mínimo 0 quer dizer "sem controle" | Pendente (D9). Não desenhar regra em cima do 0/0 |
| P6 a P9, P17 | Campos nome, código, custo, preço, quantidade inicial, estoque mínimo | `nome` até 120; `codigo` até 50; `custo` maior que zero com até 2 casas; `precoVenda` idem e pode ficar abaixo do custo sem erro; `quantidadeInicial` e `estoqueMinimo` inteiros maiores ou iguais a 0 | Não verificado: campo de quantidade ou mínimo deve ser inteiro |
| P8 | Código repetido (409) | 409 `PECA_CODIGO_DUPLICADO`, campo `codigo`, chave `peca.form.codigo.duplicado`; vale contra peça inativa, sem diferenciar caixa nem acento | Não verificado o texto; não pode citar "entre peças ativas" |
| P7 | Erro de validação (400) | 8 chaves `peca.form.campo.situacao` (tabela em `docs/api/pecas.md`) | Não verificado: um texto por chave |
| P10 | "Código (não pode ser alterado)", "O código não pode ser alterado depois do cadastro.", "Estoque atual 12 un. · mínimo 5 un.", "O saldo só muda por movimentação." | `codigo` e quantidade não editáveis (ADR-055, regra 4) | Confere |
| P10 | Interruptor "Situação da peça: Ativo" | O PUT de peça ignora `ativo`; a peça nasce ativa e não há fluxo de inativar | Diverge. Sai de P10, P11, P16 e P18 se existir neles |
| P10 | Botão "Movimentar estoque" dentro do cartão de saldo | Rota própria da F16 | Confere (no app a ação é irmã do corpo) |
| P11, P18 | 400 e falha de rede na edição | 400 `VALIDACAO_CAMPO` por campo. O app não envia `codigo` nem quantidade, então `naoEditavel` não aparece | Confere |
| sem frame | Peça não encontrada ao abrir edição ou histórico | 404 `PECA_NAO_ENCONTRADA` | Falta estado (D10) |

### 4.3 Serviços (F05a, F11, F12; fontes: `docs/api/servicos.md`, `docs/api/erros.md`, critérios 7 a 10)

| Frame | Texto ou comportamento no protótipo | Contrato | Situação |
|---|---|---|---|
| S1 | Cartão com nome, valor (R$ 1.234,50), tempo (1,5 hora) e selo Ativo ou Inativo | Item: `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras`, `ativo`. A lista pode trazer `tempoEstimadoHoras` nulo em serviço antigo | Confere. Falta o texto para tempo nulo (D11) |
| S6 a S9, S17 | Nome obrigatório, valor, tempo | `nome` 1 a 100; `valorPadraoMaoObra` e `tempoEstimadoHoras` maiores que zero, até 2 casas; chaves `servico.form.*` | Não verificado: texto por chave |
| S8 | Nome repetido (409) | 409 `SERVICO_NOME_DUPLICADO`, campo `nome`; único entre ativos e inativos, sem diferenciar caixa, acento e espaços das pontas | Não verificado o texto; não pode dizer "entre serviços ativos" |
| S10, S11, S12 | Alternância Ativo e Inativo e diálogo de confirmação | F12: `PUT` com `ativo`. Inativar não exclui; OS antigas mantêm o valor congelado; reativar nunca conflita | Confere na estrutura; texto do diálogo não verificado |
| S11, S1 | Selo "Inativo" | Distinguir por texto ou ícone, além da cor (US-PROTO-CAT-12) | Diverge: falta ícone e o contraste de 4,44:1 reprova |
| S15, S16 | Erro 400 e falha de conexão na edição | 400 `VALIDACAO_CAMPO`; 404 `SERVICO_NAO_ENCONTRADO` sem frame | Confere; 404 sem estado (D10) |

### 4.4 Alerta de estoque mínimo (F17)

Texto "Estoque baixo", ícone e primary. A API entrega só o booleano e os números; o texto é do app. Texto primary sobre fundo claro passa AA (cerca de 5,4:1 no cálculo manual do briefing; o teste desta etapa reproduz o valor para `#B5453D` sobre `#FFFFFF`). texto primary sobre fundo petro não passa (cerca de 2,2:1) e não é usado.

## 5. O que o ESQUADRO muda no Figma (especificação executável)

Cada item vira cenário na seção 8. Os textos são propostas minhas; a pessoa aprova. Chaves no formato `area.componente.texto`.

1. Frames de movimentação (M1 a M8): rótulo "Motivo *" em todo tipo, sem "opcional". Erro `movimentacao.form.motivo.obrigatorio`: "Informe o motivo da movimentação." Chave de texto: `catalogo.movimentacao.erro.motivoObrigatorio`. Um texto só, para qualquer tipo.
2. M4 (Ajuste): rótulo "Contagem final (un.) *"; ajuda "Informe quantas unidades existem agora. O sistema calcula a diferença."; placeholder "Ex.: 8"; sai "Use o sinal de menos". Erro `quantidade.invalida` no Ajuste: "Informe um número inteiro maior ou igual a zero." Estado novo para `quantidade.ajusteIgual`: "A contagem é igual ao estoque atual. Informe um valor diferente." No Entrada e Saída o texto de `quantidade.invalida` segue "Informe um valor maior que zero.", escolhido pelo tipo marcado.
3. M5 (saída maior que o saldo): é 400, não 409. Troca o banner "Saída maior que o estoque atual." por "Revise os campos destacados." e mantém a mensagem no campo Quantidade: "O estoque atual é 12 un. Informe até 12." Renomear o frame de 409 para "400 ESTOQUE_INSUFICIENTE" e corrigir a premissa que está no `figma.md` e no documento do design.
4. Selo Inativo (S1 e S11): acrescentar ícone (a pessoa escolhe; sugestão: pausa) e subir o contraste do texto para pelo menos 4,5:1. Hoje `#6E6A66` sobre `#EDE9E4` dá 4,44:1 e reprova AA. O teste desta etapa imprime a razão de quatro candidatos; a escolha do token é do ESQUADRO com a pessoa.
5. Espera de lock (409 `GRAVACAO_SIMULTANEA`): reusar o banner de M8 com o texto "Outra gravação está em andamento nesta peça. Tente novamente em instantes." (`catalogo.movimentacao.erro.gravacaoSimultanea`). Frame novo só se o componente de banner não servir; o ESQUADRO registra a decisão.
6. P10 sem interruptor de situação; o mesmo em P11, P16 e P18, se tiver. P10 segue sem campo de quantidade e com "O saldo só muda por movimentação." Chaves propostas: `catalogo.pecas.editar.saldoPorMovimentacao` e `catalogo.pecas.editar.codigoNaoEditavel`. A pessoa aprova texto e chave.
7. Frames de sucesso que faltam: editar serviço, criar peça e editar peça (hoje o sucesso só aparece como retorno à lista). Reusar o componente de aviso de sucesso que já existe no arquivo.
8. Ícone do banner de erro igual em F26, F27, F28 e F41. Hoje F26 e F41 usam círculo; F27 e F28 usam triângulo. A pessoa escolhe; o ESQUADRO aplica a instância única.
9. Voltar de P12: hoje vai a M1 e M1 volta a P1. Se não for intencional, aponta para P1 (D4).
10. Nenhum campo de quantidade ou estoque mínimo aceita decimal (peça é inteira).
11. Orientação de privacidade sob o campo Motivo (seção 8, US-PROTO-CAT-16) e, se a pessoa decidir em D5, usuário na linha do histórico (US-PROTO-CAT-17).

## 6. Premissas

| # | Premissa | Origem e situação |
|---|---|---|
| A1 | O wireframe de Catálogo revisado pela F39 é o ponto de partida. Ele não tem linha de aprovação em `figma.md`; a exceção foi aceita em 2026-11-24 e o protótipo foi desenhado sobre a base `FPdB8RymAnN81pbKfizdzE` | Briefing e `figma.md`. Se a F39 mudar a estrutura, os frames afetados são refeitos |
| A2 | Campos seguem as features de API: serviço com nome, valor padrão de mão de obra, tempo em horas decimais e ativo; peça com nome, código único, custo, preço de venda, estoque mínimo e quantidade inicial só na criação; movimentação com tipo, quantidade e motivo | Briefing; conferido na seção 4 |
| A3 | A edição de peça não tem campo de quantidade e não tem interruptor de situação; o saldo só muda por movimentação | Briefing e ADR-055 (regra 4); PUT ignora `ativo` |
| A4 | Alerta de estoque baixo vale para saldo menor ou igual ao mínimo | F17, ADR-035 |
| A5 | O alerta combina ícone, texto "Estoque baixo" e primary. Texto primary sobre fundo claro passa AA; sobre petro não passa e não é usado | Briefing; teste desta etapa |
| A6 | Moeda e números em pt-BR (R$ 1.234,50; 1,5 hora) e textos pensados como chaves de i18n | Briefing; `Intl` no Hermes é da ORLA |
| A7 | Saída maior que o saldo bloqueia o registro e responde 400 `ESTOQUE_INSUFICIENTE`, campo `quantidade` | F16 e ADR-055. Substitui a premissa "409" de 2026-11-24 |
| A8 | Motivo é obrigatório em todo tipo de movimentação (1 a 255 caracteres) | F16 |
| A9 | AJUSTE informa a contagem física final; o histórico guarda a diferença | F16, P6 do card da F05 |
| A10 | O histórico de movimentação é tela própria (P12 a P15) | Confirmada em 2026-11-24 |
| A11 | O Catálogo é a 3ª aba de 4 da barra do arquivo. A F34 prevê 5 posições; não inventei a quinta | Confirmada em 2026-11-24 |
| A12 | Se o acesso ao Figma estiver bloqueado, a entrega não é dada como pronta; registra-se o bloqueio | Briefing. Vale agora para esta etapa |
| A13 | Dado fictício em todo o arquivo; nenhuma pessoa real | Briefing |
| A14 | A dependência da F39 foi decidida pela pessoa responsável em 2026-11-12 | Briefing |

## 7. Dúvidas em aberto

| # | Dúvida | Situação | Dono |
|---|---|---|---|
| D1 | A F27 depende da F39? | Resolvida: sim, como a F26 | Pessoa (2026-11-12) |
| D2 | Histórico: tela própria ou seção do detalhe? | Resolvida: tela própria (P12 a P15). Confirmada em 2026-11-24 | Pessoa |
| D3 | Posição do Catálogo na barra | Resolvida: 3ª aba de 4. A quinta posição da F34 fica em aberto | Pessoa |
| D4 | O voltar de P12 para M1 é intencional ou aponta para P1? | Aberta. Hoje P12 volta a M1 e M1 volta a P1 | Pessoa |
| D5 | O histórico mostra o usuário? | Aberta. A API devolve `usuario.nome` (id e nome, nunca e-mail). Recomendação: mostrar, porque a finalidade da coluna é auditar quem mexeu no estoque. Depende da retenção em D6 | Pessoa, com VIGIA |
| D6 | Retenção do usuário na movimentação: "enquanto a peça existir" (card) ou 5 anos com expurgo (ADR-053) | Aberta; não existe exclusão de peça, então na prática é indeterminado. Anonimização no desligamento (D5 do card da F05) não existe | Pessoa e VIGIA |
| D7 | Chaves divergentes: ADR-055 diz `quantidade.estoqueInsuficiente`, `quantidade.invalido` e `tipo.invalido`; o código e o documento da F16 usam `quantidade.insuficiente`, `quantidade.invalida` e `tipo.obrigatorio` (tipo fora do enum sai como `CORPO_INVALIDO` sem campo no documento da F16) | Aberta. Não afeta o desenho; afeta o `strings.ts` da F36 e o teste de completude | CARTOGRAFO e ESPRESSO |
| D8 | O número em "O estoque atual é 12 un." vem do saldo que o app já tem. Se outra pessoa mexeu na peça, está velho | Proposta para a F36: depois de 400 `ESTOQUE_INSUFICIENTE`, recarregar a peça e mostrar o saldo novo. Não é regra nova de negócio | ORLA |
| D9 | Peça com saldo 0 e mínimo 0 alerta ou não? | Aberta, vinda da F17. Não desenhar regra em cima do 0/0 | Pessoa |
| D10 | Falta estado para 404 (serviço ou peça não existe mais) ao abrir edição ou histórico? | Aberta. Proposta: reusar o banner de erro com texto "Não encontramos este item. Volte à lista e tente de novo." e voltar à lista | Pessoa e ESQUADRO |
| D11 | Texto para serviço sem tempo estimado (a lista devolve nulo em serviço antigo) | Aberta. Sugestão: "Tempo não informado" | Pessoa |
| D12 | O que fazer com peça inativa que receba movimentação? O teste da F16 aceita vários códigos; o comportamento real não está fixado | Aberta. Sem frame; peça inativa não existe na UI | ESPRESSO |

## 8. Critérios de aceitação em Gherkin

Cada cenário tem ID rastreável. Dentro de cada um, "frame" é o código do `F27-prototipo-catalogo-estoque.md` do design (ids dos nós em `docs/design/F27-prototipo-catalogo-estoque.md`, seção 4). Cenários 03, 07, 09 a 11 e 13 já tinham sido dados como atendidos na revisão de 22/12; ficam aqui para virar teste e porque 09, 10 e 11 mudam com a seção 5.

```gherkin
# US-PROTO-CAT-01a cobertura de telas
Cenário: as 43 telas da seção F27 cobrem as telas do mapeamento
  Dado a seção 191:4113 do arquivo FPdB8RymAnN81pbKfizdzE aberta no Figma
  E a seção 6 de docs/product/ux-ui-mapeamento.md com 6 telas: Lista de Serviços, Criar ou Editar Serviço, Lista de Peças, Detalhe da Peça (histórico), Criar ou Editar Peça e Registrar Movimentação
  Quando alguém com acesso conta os frames e cruza cada tela do mapeamento com um ou mais frames
  Então existem 43 frames de tela mais a folha F27-F
  E cada uma das 6 telas tem pelo menos um frame com tokens petro e primary por variável
  E o resultado do cruzamento fica registrado no figma.md com data e nome de quem conferiu
  E sem acesso ao Figma o registro diz "bloqueado" e nada é dado como conferido

# US-PROTO-CAT-02a quatro estados por tela
Cenário: cada tela tem vazio, carregando, erro e preenchido
  Dado as telas Serviços lista, Peças lista, Histórico da peça, Movimentar estoque, Novo serviço, Editar serviço, Nova peça e Editar peça
  Quando reviso os estados de cada uma
  Então cada tela tem frame de vazio, de carregando, de erro e de preenchido, ou o frame de sucesso que faz o papel de preenchido nos formulários
  E P16 (editar peça, carregando) foi aberto e conferido por alguém com acesso
  E existem frames de sucesso para editar serviço, criar peça e editar peça

# US-PROTO-CAT-03a alerta de estoque baixo
Cenário: peça no mínimo ou abaixo mostra o alerta com texto e ícone
  Dado a lista de Peças P1 com Vela de ignição com 4 un. e mínimo 4 un. e Pastilha de freio com 12 un. e mínimo 4 un.
  Quando reviso os cartões
  Então a Vela de ignição mostra o selo "Estoque baixo" com ícone e token primary
  E a Pastilha de freio não mostra o selo
  E o selo se percebe em tons de cinza porque o texto e o ícone permanecem

# US-PROTO-CAT-04a navegação do fluxo
Cenário: o Present percorre o fluxo a partir de S3 com retorno em todo caminho
  Dado o protótipo aberto no modo Present a partir de S3
  Quando a pessoa clica pelo caminho S3, S1, S6 (novo serviço), S10 (editar), P1, P6 (nova peça), P10 (editar), M1 (movimentar) e P12 (histórico)
  Então cada clique leva ao frame descrito no grafo da seção 7 do documento do design
  E cada tela tem botão de voltar ou Cancelar que leva a uma tela anterior do fluxo
  E o resultado do Present é registrado no figma.md pelo ESQUADRO com data e nome de quem percorreu

# US-PROTO-CAT-04b retorno de P12
Cenário: o voltar do histórico tem destino decidido
  Dado o frame P12 com a seta de voltar
  Quando a pessoa decide a dúvida D4
  Então o destino de P12 é P1 ou M1 e o registro diz qual
  E o destino registrado é o que está no grafo do arquivo

# US-PROTO-CAT-05a contraste
Cenário: texto e ícone com contraste AA nos 43 frames
  Dado os 43 frames e a folha F27-F
  Quando o ESQUADRO reproduz a medição de texto e de ícone por script com a fórmula de luminância do WCAG 2.2
  Então nenhum texto normal fica abaixo de 4,5:1 e nenhum ícone ou traço abaixo de 3:1
  E o selo Inativo passa de 4,44:1 para pelo menos 4,5:1
  E os valores medidos ficam registrados no figma.md

# US-PROTO-CAT-05b foco visível
Cenário: anel de foco conferido por imagem em cada frame
  Dado cada frame com a camada "Foco por controle"
  Quando alguém com acesso confere o anel por imagem em cada frame e não só pela existência da camada
  Então todo controle navegável tem anel visível com razão de pelo menos 3:1 contra o fundo
  E sem acesso ao Figma o registro diz "bloqueado"

# US-PROTO-CAT-06a aprovação com versão nomeada
Cenário: a F36 só começa com a linha de aprovação completa
  Dado o protótipo completo de Catálogo e Estoque com os ajustes da seção 5 feitos
  Quando a pessoa aprova explicitamente
  Então figma.md, seção "F27 · Registro de aprovação", tem data, nome de quem aprovou e o link da versão nomeada do arquivo
  E a distância da branch para a main é registrada como medida (seção 12)
  E sem o link da versão nomeada a F36 não inicia (ADR-056)

# US-PROTO-CAT-07a reprovação
Cenário: pendência impede o início do front
  Dado o protótipo com tela, estado ou token pendente
  Quando a pessoa revisa
  Então a entrega não é aprovada e as pendências ficam listadas no figma.md
  E a F36 não inicia até a reapresentação ser aprovada

# US-PROTO-CAT-08a exceção da F39
Cenário: o desenho sem wireframe de Catálogo aprovado fica registrado como exceção
  Dado o wireframe de Catálogo da F39 sem linha de aprovação
  Quando reviso o registro da F27
  Então a exceção de 2026-11-24 está no figma.md com a consequência: se a F39 mudar a estrutura, os frames afetados são refeitos
  E o ADR-056 (proposto) é a fonte da regra "protótipo aprovado antes do front"

# US-PROTO-CAT-09a erro de formulário: campo obrigatório vazio
Cenário: campos obrigatórios de serviço e de peça mostram erro junto ao campo
  Dado os frames S7 (novo serviço) e P7 (nova peça) com campos obrigatórios vazios
  Quando reviso o estado de erro
  Então cada campo vazio mostra mensagem logo abaixo, com ícone e texto, em contraste de pelo menos 4,5:1
  E o banner do topo diz "Revise os campos destacados."
  E existe um texto para cada chave de nome, valor, tempo (serviço) e nome, código, custo, preço, quantidade inicial e estoque mínimo (peça)

# US-PROTO-CAT-09b erro de formulário: nome ou código repetido
Cenário: duplicidade aparece no campo certo
  Dado os frames S8 (nome de serviço repetido) e P8 (código de peça repetido)
  Quando reviso o estado de erro
  Então S8 marca o campo Nome e P8 marca o campo Código, cada um com mensagem junto ao campo
  E nenhuma das mensagens afirma que a regra vale "entre ativos", porque vale entre ativos e inativos
  E o texto não repete o valor digitado

# US-PROTO-CAT-09c erro de formulário: falha de rede
Cenário: a falha de rede preserva o que a pessoa digitou
  Dado os frames S16, S17, P17 e P18 com falha de conexão ao salvar
  Quando reviso o estado de erro
  Então há banner no topo com ícone e texto e botão "Tentar novamente"
  E os campos mantêm o valor digitado

# US-PROTO-CAT-10a erro de movimentação: motivo
Cenário: motivo obrigatório em todo tipo
  Dado a tela Movimentar estoque com o tipo Entrada, depois Saída, depois Ajuste e o motivo em branco
  Quando reviso o estado de erro
  Então o rótulo é "Motivo *" nos três tipos, sem "opcional"
  E a mensagem sob o campo é "Informe o motivo da movimentação." nos três tipos
  E o motivo só com espaços tem o mesmo erro

# US-PROTO-CAT-10b erro de movimentação: quantidade de entrada ou saída
Cenário: quantidade menor que 1 em entrada e saída
  Dado a tela Movimentar estoque com o tipo Entrada ou Saída e quantidade 0 ou em branco
  Quando reviso o estado de erro
  Então a mensagem sob o campo é "Informe um valor maior que zero."

# US-PROTO-CAT-10c erro de movimentação: ajuste
Cenário: o ajuste usa contagem final e rejeita negativo e igual ao saldo
  Dado a tela Movimentar estoque com o tipo Ajuste e estoque atual de 12 un.
  Quando reviso os campos e os estados de erro
  Então o campo se chama "Contagem final (un.) *" e não existe a ajuda sobre sinal de menos
  E contagem negativa mostra "Informe um número inteiro maior ou igual a zero."
  E contagem 12 mostra "A contagem é igual ao estoque atual. Informe um valor diferente."
  E contagem 0 é permitida e não mostra erro

# US-PROTO-CAT-10d erro de movimentação: saída maior que o saldo
Cenário: saída acima do saldo responde 400 ESTOQUE_INSUFICIENTE e aparece no campo
  Dado a tela Movimentar estoque com o tipo Saída, estoque atual de 12 un. e quantidade 15
  Quando reviso o estado de erro
  Então o frame é identificado como 400 ESTOQUE_INSUFICIENTE no campo quantidade e não como 409
  E o banner do topo diz "Revise os campos destacados."
  E a mensagem sob Quantidade é "O estoque atual é 12 un. Informe até 12."
  E o botão Registrar movimentação continua disponível para uma nova tentativa

# US-PROTO-CAT-10e erro de movimentação: espera de lock
Cenário: gravação simultânea tem tratamento visível
  Dado o registro de uma movimentação com a peça travada por mais de 3 segundos
  Quando reviso o estado de erro
  Então há banner com ícone e o texto "Outra gravação está em andamento nesta peça. Tente novamente em instantes."
  E o botão Tentar novamente está visível
  E nenhum dado digitado se perde


# US-PROTO-CAT-11a edição de peça sem quantidade e sem situação
Cenário: a edição mostra o saldo só como leitura
  Dado o frame P10 (editar peça), e os frames P11, P16 e P18 derivados dele
  Quando reviso os campos
  Então existem Nome, Custo, Preço de venda e Estoque mínimo editáveis
  E o Código aparece desabilitado
  E o saldo aparece como leitura com o texto "O saldo só muda por movimentação."
  E não existe campo de quantidade
  E não existe interruptor de situação, a peça não tem ativar nem inativar
  E o botão "Movimentar estoque" leva a M1

# US-PROTO-CAT-12a serviço ativo e inativo
Cenário: o serviço inativo se distingue além da cor
  Dado a lista S1 com um serviço ativo e um inativo, e as edições S10 e S11
  Quando reviso os estados
  Então o serviço inativo mostra o selo "Inativo" com ícone e texto
  E o texto do selo tem pelo menos 4,5:1 contra o fundo do selo
  E a alternância Ativo e Inativo está visível em S10 e em S11
  E inativar abre o diálogo S12 com Voltar e Inativar
  E reativar não pede confirmação

# US-PROTO-CAT-13a formato pt-BR
Cenário: moeda, horas e quantidades em pt-BR sem texto fixo de idioma
  Dado os valores monetários, as horas e as quantidades dos frames
  Quando reviso o conteúdo
  Então a moeda aparece como R$ 1.234,50 e as horas como 1,5 hora
  E quantidades de peça são inteiras, com "un."
  E cada texto de interface tem chave sugerida no formato area.componente.texto na anotação do frame

# US-PROTO-CAT-14a dados fictícios
Cenário: o arquivo não tem dado de pessoa real
  Dado o conteúdo de todos os frames, os nomes de camada e os comentários do arquivo
  Quando alguém com acesso varre textos, nomes de camada e comentários
  Então não há nome, telefone, CPF, placa nem e-mail de pessoa real
  E os nomes de usuário do histórico, se existirem, são inventados
  E sem acesso ao Figma o registro diz "bloqueado"

# US-PROTO-CAT-15a componentes únicos
Cenário: botão, campo, cartão, selo e estados existem uma vez só
  Dado o arquivo do protótipo e os arquivos F26, F28 e F41
  Quando alguém compara F26, F28 e F41 com S15 e S16 no painel de camadas
  Então botão, campo, cartão de lista, selo de status, estado vazio, carregando e erro são instâncias do mesmo componente mestre
  E o ícone do banner de erro é o mesmo em F26, F27, F28 e F41
  E nenhuma cor ou espaçamento está fora dos tokens
  E o token placeholderError (209:2039) e o botão de cabeçalho de 44 por 44 (20:1516 e 20:1592) têm aprovação da pessoa, com data

# US-PROTO-CAT-16a privacidade no motivo (proposta, depende da pessoa)
Cenário: o campo Motivo orienta a não digitar dado pessoal
  Dado a tela Movimentar estoque e o histórico imutável
  Quando reviso o campo Motivo
  Então há texto de ajuda "Não informe nome, placa ou telefone."
  E o contador de caracteres mostra o limite de 255

# US-PROTO-CAT-17a usuário no histórico (condicional a D5)
Cenário: cada linha do histórico mostra quem registrou, se a pessoa decidir mostrar
  Dado a decisão D5 como "mostrar" e o frame P12 com 4 movimentações
  Quando reviso as linhas
  Então cada linha mostra o nome fictício de quem registrou, nunca e-mail
  E a linha de Ajuste mostra a diferença com sinal e os saldos de antes e de depois
  E se D5 for "não mostrar", este cenário não se aplica
```

## 9. Ajustes da revisão humana de 22/12: ponto a ponto

Esta etapa não abriu o Figma. O que depende do arquivo está como bloqueio, não como feito.

Critério 1 (abrir 191:4113, confirmar os 43 frames, cruzar com a seção 6 do mapeamento): escrevi o cenário 01a e li a seção 6 do mapeamento (6 telas). Não contei frames. Bloqueado, sem Figma. Dono: ESQUADRO.

Critério 2 (conferir P16; desenhar sucesso de editar serviço, criar peça e editar peça; registrar no figma.md): cenário 02a e item 7 da seção 5. Pendente, dono ESQUADRO.

Critério 4 (percorrer o Present a partir de S3; confirmar o voltar de P12): cenários 04a e 04b e dúvida D4. Pendente: pessoa no Present, ESQUADRO no registro.

Critério 5 (reproduzir medições de texto e ícone; conferir o anel de foco por imagem): reproduzi só o contraste dos tokens citados, no teste desta etapa. Texto e ícone dos frames não. Bloqueado, sem Figma. Dono: ESQUADRO e CRIVO.

Critério 6 (versão nomeada, registro de aprovação, distância da main): seção 12. Pendente com a pessoa.

Critério 8 (manter a exceção da F39; ADR): exceção na seção 12. O ADR-056 foi escrito pelo CARTOGRAFO como proposto e ainda não está commitado neste ramo. Exceção mantida; ADR aguarda aceite.

Critério 10 (alinhar M3, M4, M5 e P10 à F16 e à F15; atualizar o doc que ainda diz suposição): seções 4 e 5 e cenários 10a a 10e e 11a. O doc do design é do ESQUADRO e continua dizendo "suposição"; está na lista da seção 14. PRD feito; frames e doc pendentes.

Critério 12 (ícone no selo Inativo e contraste): item 4 da seção 5 e cenário 12a. Reproduzi 4,44:1 no teste. Pendente: pessoa escolhe o ícone, ESQUADRO aplica.

Critério 14 (ler comentários do arquivo, varrer textos e nomes de camada): cenário 14a. Não li comentários. Bloqueado, sem Figma.

Critério 15 (comparar F26, F28 e F41 com S15 e S16 por instância; alinhar ícone do banner; aprovar placeholderError e botão 44): cenário 15a e item 8 da seção 5. Pendente: ESQUADRO e pessoa.

Critérios 3, 7, 9, 11 e 13: atendidos, sem trabalho novo, salvo a aprovação do texto e da chave i18n de P10 pela pessoa. Mantive os cenários para virarem teste; 09, 10 e 11 mudam com a seção 5.

## 10. Dados pessoais (LGPD)

As telas de Catálogo não tratam dado pessoal real. O único dado pessoal que o contrato toca é o usuário que registrou a movimentação.

Dado: usuário da movimentação (id e nome), na API da F16.
  Finalidade: auditar quem alterou o estoque.
  Base legal: LGPD art. 7º, IX (legítimo interesse do controle interno da oficina).
  Retenção: em aberto (D6). O card diz "enquanto a peça existir"; o ADR-053 e o registro LGPD dizem 5 anos com expurgo. Não existe exclusão de peça nem rotina de expurgo. Não decido; cabe à pessoa e ao VIGIA.

Dado: texto livre do Motivo.
  Finalidade: explicar a movimentação.
  Base legal: a mesma. O campo pode receber dado pessoal digitado por engano (VG-F16-02).
  Retenção: igual ao usuário; o histórico é imutável e não se apaga. Mitigação de produto: US-PROTO-CAT-16a.

Dado: conteúdo do arquivo Figma.
  Finalidade: validação de design.
  Base legal e retenção: não se aplicam, só dado fictício.

Coleta mínima: o protótipo mostra só o nome do usuário, nunca e-mail. Log e ambiente de teste sem dado real. Não alterei docs/security/lgpd-registro-dados-pessoais.md.

## 11. Acessibilidade e i18n

Parte do critério de aceitação, não de fase futura.

- Foco visível em todo controle, nome acessível, erro com ícone e texto, alvo de toque de pelo menos 44 por 44, contraste de pelo menos 4,5:1 para texto normal e 3:1 para ícone.
- Mudança dinâmica anunciada: o banner de erro e o resultado de gravação usam aria-live na implementação; o ESQUADRO descreve isso na anotação do frame.
- O cartão de peça traz a ação "Movimentar estoque" como irmã do corpo do cartão, nunca botão dentro de botão.
- O seletor Serviços e Peças e o seletor Tipo têm anel e ordem de foco.
- Nenhum texto fixo: toda mensagem tem chave area.componente.texto. Chaves propostas nesta etapa:
  catalogo.movimentacao.erro.motivoObrigatorio
  catalogo.movimentacao.erro.quantidadeInvalida
  catalogo.movimentacao.erro.quantidadeInvalida.ajuste
  catalogo.movimentacao.erro.ajusteIgual
  catalogo.movimentacao.erro.estoqueInsuficiente
  catalogo.movimentacao.erro.gravacaoSimultanea
  catalogo.movimentacao.motivo.ajuda
  catalogo.pecas.editar.saldoPorMovimentacao
  catalogo.pecas.editar.codigoNaoEditavel
  A relação com as chaves da API está na seção 4 e em D7.
- Moeda e horas por Intl pt-BR. A verificação no Hermes é da ORLA.
- Leitor de tela real (VoiceOver e TalkBack): ninguém testou até agora.

## 12. Registro de aprovação

Estado: Não aprovado. A aprovação de 2026-11-24 foi "com ressalvas" e o registro dela em docs/design/figma.md não traz versão nomeada do arquivo. Depois dela a seção passou de 36 para 43 frames e esta revisão pede mais alterações (seção 5); a versão nomeada tem de ser salva depois delas.

Data da aprovação: Não aprovado.
Quem aprova: a pessoa dona do produto.
Link da versão nomeada: pendente. Quem salva: a pessoa, no histórico de versões do Figma, com nome sugerido "F27 aprovada AAAA-MM-DD".
Referência da seção (muda se alguém editar, não vale como versão): arquivo FPdB8RymAnN81pbKfizdzE, node 191:4113.
Exceção da F39: mantida, aceita em 2026-11-24. Sem wireframe de Catálogo aprovado, base FPdB8.
Distância da branch para a main, medida em 2026-12-23 com git rev-list --left-right --count: contra a main local 0 e 325 (a main local está atrasada); contra origin/main 0 e 0 (a branch está no topo de origin/main, commit 0290a7c). A revisão de 22/12 cita 307 e 3, e o 91 do briefing não se reproduz. Não sei qual base ou momento gerou esses números.
Regra: sem o link da versão nomeada e a data, a F36 não inicia (ADR-056, proposto).

## 13. Tarefas

1. Confirmar a aprovação do wireframe de Catálogo: bloqueio registrado. Não há linha de aprovação do wireframe da F39 em figma.md; exceção de 2026-11-24 mantida (seção 12).
2. Fechar as dúvidas 1 a 5: feito na parte que cabe ao PO. 1, 2 e 3 resolvidas em 2026-11-24, 4 resolvida pelo contrato da F16 (A7). A 5 segue aberta com recomendação (D5) e não bloqueia.
3. Componentes base no Figma: pendente, ESQUADRO, sem Figma.
4. Desenhar Serviços: frames S1 a S17 existem segundo o doc do design; não verifiquei.
5. Desenhar Peças: pendente, ESQUADRO; depende dos itens 6 e 10 da seção 5.
6. Desenhar Movimentação: pendente, ESQUADRO; depende dos itens 1 a 3 e 5 da seção 5.
7. Fluxo navegável: pendente, pessoa e ESQUADRO (Present e D4).
8. Contraste e foco: pendente, ESQUADRO e CRIVO. Reproduzi só os tokens citados.
9. Dados fictícios e pt-BR: pendente, ESQUADRO.
10. Apresentar e registrar aprovação: pendente, pessoa (seção 12).

## 14. Handoff para o ESQUADRO

1. Executar os itens 1 a 11 da seção 5 no Figma e registrar em figma.md e em docs/design/F27-prototipo-catalogo-estoque.md (que ainda diz "suposição até a F16" e "409"; passa a dizer o contrato da seção 4.1).
2. Decidir com a pessoa: D4, D5, D9, D10, D11, o ícone do selo Inativo, o ícone do banner de erro, o texto e a chave de P10, placeholderError e o botão 44.
3. Reproduzir contraste e foco nos frames; conferir P16; ler comentários e nomes de camada.
4. Preparar a versão nomeada para a pessoa salvar e preencher a seção 12.
5. Corrigir o texto "409" de M5 também em figma.md, seção F27.
6. Para a ORLA na F36: tabela de chaves (seção 11), D7 com o CARTOGRAFO, D8 (recarregar saldo após ESTOQUE_INSUFICIENTE).
7. Para o CRIVO: o teste docs/product/f27-prd.test.mjs cobre só o PRD; não prova nada sobre o Figma.
