# PRD — F36: Front mobile de Catálogo e Estoque

P1, Frontend, Sprint 03. BUSSOLA, 2026-12-23 (revisão).
Depende de F05, F11, F12, F14, F15, F16, F17 (API), F27 (protótipo), F33 (tab bar), F40 (componentes).
Estado: cenários escritos; **telas condicionadas a B1; edição de peça (US-PEC-FRONT-08) condicionada a B2** (seção 7).
Método: leitura de DTOs, service, docs/api, docs/design e código mobile. A API não foi executada e o Figma não foi aberto: texto de frame citado aqui vem dos documentos da F27.

## 1. Visão

O atendente consulta e mantém serviços e peças no celular, vê o que precisa repor e registra por que o saldo mudou.

Fatias, na ordem de valor e dependência (até 3 dias cada é premissa, sem estimativa da ORLA):

1. Serviços e aba Catálogo. **Como** atendente, **quero** achar, cadastrar, editar e inativar serviços, **para** cobrar o valor certo.
2. Peças. **Como** atendente, **quero** ver e manter as peças com alerta de mínimo, **para** repor antes de faltar.
3. Movimentação. **Como** atendente, **quero** registrar entrada, saída e ajuste e ver o histórico, **para** saber por que o saldo mudou.

## 2. Escopo

Dentro: lista com busca e paginação, criar e editar serviço (ativar e inativar) e peça, movimentação, histórico, quatro estados, i18n, acessibilidade.
Para depois: exclusão, estorno ou edição de movimentação, inativar peça, filtros, foto, código de barras, modo offline, relatório de margem.
Fora: endpoint novo ou alterado, F13 (duplicata da F17) e telas de OS.

## 3. Glossário

- Saldo: `quantidadeEstoque`; só muda por movimentação.
- Estoque baixo: flag `estoqueBaixo` da API (saldo menor ou igual ao mínimo); o app não recalcula.
- ENTRADA e SAIDA: a quantidade enviada é a diferença. AJUSTE: é a contagem final; o histórico mostra a diferença com sinal.
- Chave: texto estável em `erros[].chave`; o português é do app.

## 4. Contrato consumido (base /api/v1)

- GET /servicos?q&page&size: q até 100; 20 por página.
- POST /servicos e PUT /servicos/:id: nome 1 a 100; valor > 0 até 99999999.99; tempo > 0 até 999.99; até 2 casas. PUT envia o corpo inteiro, `ativo` obrigatório. Erros: 409 `SERVICO_NOME_DUPLICADO`, 404 no PUT.
- GET /pecas?q&page&size: q até 100; o item não traz custo nem ativo.
- POST /pecas: nome 1 a 120; código 1 a 50; custo e preço > 0; quantidade inicial e mínimo inteiros >= 0. Erro: 409 `PECA_CODIGO_DUPLICADO`.
- PUT /pecas/:id: só nome, custo, precoVenda, estoqueMinimo, todos obrigatórios; código ou quantidade no corpo dá 400. Erro: 404.
- POST /pecas/:id/movimentacoes: **D1 fechada: motivo 1 a 255 após aparar** (`MovimentacaoEstoqueRequest.MOTIVO_MAX`, `@NotBlank`), contado em unidades UTF-16 (ADR-052), como o `length` do JavaScript. ENTRADA e SAIDA >= 1; AJUSTE >= 0 e diferente do saldo. Erros: 400 `ESTOQUE_INSUFICIENTE`, 400 por campo, 409 `GRAVACAO_SIMULTANEA`, 404.
- GET /pecas/:id/movimentacoes?page&size: data decrescente e, em empate, id decrescente; 20 por página; data em `criadoEm` (UTC). Erro: 404.

Não existem GET /servicos/:id nem GET /pecas/:id: a edição e a movimentação partem do item da lista.

## 5. Premissas

1. D2 fechada: o ajuste envia a contagem final.
2. D3 fechada: sem o parâmetro `ativo` a API lista ativos e inativos; a tela não tem filtro.
3. D4 fechada: uma aba Catálogo, terceira posição, seções Serviços e Peças. A F47 acrescenta Início depois.
4. Não há permissão por perfil.
5. Sessão expirada segue a F30.
6. O app distingue recusas pela chave em `erros`; 409 sem `erros` é gravação simultânea, nunca duplicidade.
7. Após `ESTOQUE_INSUFICIENTE` o saldo é relido por GET /pecas?q=código, escolhendo o item pelo id.
8. Confirmar a inativação grava na hora (card) com os valores do formulário, como o hook atual; reativar grava na hora, sem confirmação (D11).
9. Data do histórico: `Intl.DateTimeFormat('pt-BR')`, data e hora curtas, no fuso do aparelho.
10. ENTRADA vem selecionada ao abrir a movimentação.
11. Chaves de interface `catalogo.*` da seção 6 são proposta (F27, seção 10, e BUSSOLA); chaves de erro são as da API.

## 6. Critérios de aceitação

Como executar: `@jest` é teste de componente com React Native Testing Library e `fetch` simulado; `@api` roda contra a API real com banco descartável; `@aparelho` é roteiro manual com VoiceOver ou TalkBack.
Elementos são achados por papel e nome. "Vejo `chave`" significa o texto de `strings['chave']`. Ao comparar moeda, normalizar o espaço não separável do `Intl`.
"A API falha" nos testes `@jest` é `fetch` rejeitado ou status 500; em `@aparelho`, o backend parado.
Valem em todos: alvo de toque de 44 por 44, contraste AA, 401 segue a F30, token fora de log.

Massa fictícia (criada pela API antes dos cenários):

| Id | Registro |
|----|----------|
| S-A | serviço "Alinhamento QA", valor 1234.50, tempo 1.5, ativo |
| S-I | serviço "Balanceamento QA", valor 80, tempo 1, inativo |
| P-B | peça "Filtro QA", código FO-100, custo 10.50, venda 25, saldo 5, mínimo 5 |
| P-OK | peça "Vela QA", código VE-200, saldo 8, mínimo 5 |
| P-3 | peça "Pastilha QA", código PA-300, saldo 3, mínimo 1 |

### Fatia 1: Serviços

```gherkin
# language: pt
Funcionalidade: Catálogo de serviços

  # US-CAT-FRONT-14
  @jest @aparelho
  Esquema do Cenário: aba Catálogo e retorno à mesma seção
    Dado um usuário autenticado
    Quando toco na aba "menu.tabbar.catalogo.rotulo"
    E escolho a seção <secao>
    E abro o formulário de novo registro e volto
    Então vejo a lista de <secao>
    E o controle da seção <secao> está marcado como selecionado, com o nome em texto
    E a troca de seção foi anunciada
    E a aba Catálogo não está desabilitada
    Exemplos:
      | secao    |
      | Serviços |
      | Peças    |

  # US-CAT-FRONT-01
  @jest @api
  Cenário: lista de serviços
    Dado os serviços S-A e S-I
    Quando abro a lista de serviços
    Então a API recebe GET /servicos com page=0 e sem o parâmetro ativo
    E o item "Alinhamento QA" mostra "R$ 1.234,50", "1,5 hora" e "catalogo.servicos.ativo"
    E o item "Balanceamento QA" mostra "catalogo.servicos.inativo" em texto

  @jest @api
  Cenário: segunda página de serviços
    Dado 21 serviços cadastrados
    Quando rolo até o fim da lista
    Então a API recebe uma requisição com page=1
    E a lista tem 21 itens sem id repetido

  @jest
  Cenário: serviços carregando
    Dado a resposta de GET /servicos pendente
    Quando abro a lista
    Então vejo o indicador com nome acessível "catalogo.servicos.carregando"

  # US-CAT-FRONT-02
  @jest @api
  Cenário: busca por trecho do nome
    Dado os serviços S-A e S-I
    Quando digito "linham" na busca e aguardo a pausa de digitação
    Então a API recebe GET /servicos com q=linham
    E vejo somente "Alinhamento QA"
    E a quantidade de resultados é anunciada
    E o campo de busca não aceita mais de 100 caracteres

  # US-CAT-FRONT-03
  @jest @api
  Cenário: nenhum serviço cadastrado
    Dado o banco sem serviços
    Quando abro a lista
    Então vejo "catalogo.servicos.vazio.titulo" e a ação de cadastrar
    E não vejo mensagem de erro
    E tocar na ação abre o formulário de novo serviço

  @jest @api
  Cenário: busca sem resultado
    Dado os serviços S-A e S-I
    Quando busco "zzzz"
    Então vejo "catalogo.servicos.semResultado.titulo" e a ação de limpar a busca
    E tocar na ação esvazia o campo e mostra os dois serviços

  # US-CAT-FRONT-04
  @jest @aparelho
  Cenário: falha ao carregar serviços e nova tentativa
    Dado a API falha e o termo "alinha" no campo de busca
    Quando a busca termina
    Então vejo "catalogo.servicos.erro.titulo" e o botão de tentar novamente
    E o erro foi anunciado
    E o termo "alinha" continua no campo
    Quando a API volta e toco em tentar novamente
    Então vejo a lista filtrada

  @jest
  Cenário: falha na segunda página
    Dado a primeira página carregada e a página 1 respondendo 500
    Quando rolo até o fim
    Então os 20 itens continuam visíveis
    E vejo no rodapé o erro com o botão de tentar novamente

  # US-CAT-FRONT-05
  @jest @api
  Cenário: criar serviço
    Dado o formulário de novo serviço
    Quando informo nome "Revisão QA", valor "1.234,50" e tempo "1,5"
    E confirmo
    Então a API recebe POST /servicos com valorPadraoMaoObra 1234.5 e tempoEstimadoHoras 1.5
    E "Revisão QA" aparece na lista
    E o sucesso "catalogo.servicos.criado" é anunciado

  # US-CAT-FRONT-06
  @jest @api
  Cenário: editar serviço
    Dado o serviço S-A aberto na edição com os campos preenchidos com vírgula decimal
    Quando troco o valor para "150,75" e salvo
    Então a API recebe PUT /servicos/{id} com nome, valor 150.75, tempo 1.5 e ativo true
    E a lista mostra "R$ 150,75"
    E o sucesso "catalogo.servicos.atualizado" é anunciado

  # US-CAT-FRONT-08
  @jest
  Esquema do Cenário: campo inválido do serviço
    Dado o formulário de serviço preenchido com dados válidos
    Quando troco o campo <campo> por <valor> e confirmo
    Então vejo <chave> junto do campo <campo>
    E o foco está no campo <campo>
    E nenhuma requisição foi enviada
    Exemplos:
      | campo | valor       | chave                                    |
      | nome  | ""          | servico.form.nome.obrigatorio            |
      | nome  | "   "       | servico.form.nome.obrigatorio            |
      | nome  | 101 letras  | servico.form.nome.tamanho                |
      | valor | ""          | servico.form.valorPadraoMaoObra.invalido |
      | valor | "0"         | servico.form.valorPadraoMaoObra.invalido |
      | valor | "-1"        | servico.form.valorPadraoMaoObra.invalido |
      | valor | "1,234"     | servico.form.valorPadraoMaoObra.invalido |
      | valor | "100000000" | servico.form.valorPadraoMaoObra.invalido |
      | tempo | "0"         | servico.form.tempoEstimadoHoras.invalido |
      | tempo | "1000"      | servico.form.tempoEstimadoHoras.invalido |

  @jest
  Cenário: vários campos inválidos
    Dado o formulário de novo serviço vazio
    Quando confirmo
    Então os três campos mostram erro e o foco está no nome
    E nenhuma requisição foi enviada

  # US-CAT-FRONT-09
  @jest @api
  Esquema do Cenário: nome já cadastrado
    Dado o serviço <existente>
    Quando <acao> com o nome <nome> e confirmo
    Então vejo servico.form.nome.duplicado junto do nome
    E não vejo mensagem de erro de conexão
    E os demais campos mantêm o que digitei
    Exemplos:
      | existente | acao                | nome                |
      | S-A       | cadastro um serviço | "  alinhamento qa " |
      | S-I       | cadastro um serviço | "Balanceamento QA"  |
      | S-A       | edito o serviço S-I | "Alinhamento QA"    |

  # US-CAT-FRONT-10
  @jest @api @aparelho
  Cenário: inativar e reativar
    Dado o serviço S-A aberto na edição
    Quando aciono a chave de situação
    Então vejo o diálogo "Inativar este serviço?" com "Inativar serviço" e "Voltar"
    Quando toco em "Voltar"
    Então nenhuma requisição foi enviada, o serviço segue ativo e o foco volta à chave
    Quando aciono a chave e toco em "Inativar serviço"
    Então a API recebe um PUT com o serviço inteiro e ativo false
    E a lista mostra "catalogo.servicos.inativo" em texto
    Quando reabro o serviço e aciono a chave
    Então a API recebe um PUT com ativo true, sem diálogo
    E a lista mostra "catalogo.servicos.ativo"

  @jest
  Cenário: serviço que não existe mais
    Dado a API respondendo 404 ao PUT
    Quando salvo a edição
    Então vejo que o item não foi encontrado e posso voltar à lista, que é recarregada
```

### Fatia 2: Peças

```gherkin
# language: pt
Funcionalidade: Peças e alerta de estoque mínimo

  # US-PEC-FRONT-01
  @jest @api @aparelho
  Cenário: alerta de estoque baixo
    Dado a peça P-B com saldo igual ao mínimo
    Quando abro a lista de peças
    Então o item FO-100 mostra ícone e o texto "catalogo.pecas.estoqueBaixo"
    E o leitor de tela lê esse texto no item
    E o item mostra saldo 5 e mínimo 5

  # US-PEC-FRONT-02
  @jest @api
  Cenário: peça acima do mínimo
    Dado a peça P-OK
    Quando abro a lista
    Então o item VE-200 não mostra "catalogo.pecas.estoqueBaixo"

  # US-PEC-FRONT-03
  @jest @api
  Esquema do Cenário: busca de peça
    Dado as peças P-B e P-OK
    Quando busco <termo>
    Então a API recebe GET /pecas com q=<termo>
    E vejo somente a peça <codigo>
    E a quantidade de resultados é anunciada
    Exemplos:
      | termo  | codigo |
      | filtro | FO-100 |
      | ve-200 | VE-200 |

  # US-PEC-FRONT-04
  @jest
  Esquema do Cenário: estados da lista de peças
    Dado <situacao>
    Quando <acao>
    Então vejo <resultado>
    Exemplos:
      | situacao             | acao         | resultado                                                  |
      | a resposta pendente  | abro a lista | o indicador "catalogo.pecas.carregando"                    |
      | o banco sem peças    | abro a lista | "catalogo.pecas.vazio.titulo" com a ação de cadastrar      |
      | peças sem combinação | busco "zzzz" | "catalogo.pecas.semResultado.titulo" com limpar a busca    |
      | a API falha          | abro a lista | "catalogo.pecas.erro.titulo" anunciado, com nova tentativa |

  # US-PEC-FRONT-05
  @jest @api
  Cenário: criar peça
    Dado o formulário de nova peça
    Quando informo nome "Correia QA", código "CO-400", custo "10,50", venda "25,00", quantidade "0" e mínimo "0"
    E confirmo
    Então a API recebe um único POST /pecas com custo 10.5 e precoVenda 25
    E a peça CO-400 aparece na lista
    E o sucesso "catalogo.pecas.cadastrada" é anunciado

  # US-PEC-FRONT-06
  @jest
  Esquema do Cenário: campo inválido da peça
    Dado o formulário de nova peça preenchido com dados válidos
    Quando troco o campo <campo> por <valor> e confirmo
    Então vejo <chave> junto do campo
    E o foco está no campo <campo>
    E nenhuma requisição foi enviada
    Exemplos:
      | campo             | valor      | chave                                |
      | nome              | ""         | peca.form.nome.obrigatorio           |
      | nome              | 121 letras | peca.form.nome.tamanho               |
      | codigo            | "  "       | peca.form.codigo.obrigatorio         |
      | codigo            | 51 letras  | peca.form.codigo.tamanho             |
      | custo             | "0"        | peca.form.custo.invalido             |
      | custo             | "-1"       | peca.form.custo.invalido             |
      | precoVenda        | "10,555"   | peca.form.precoVenda.invalido        |
      | quantidadeInicial | "-1"       | peca.form.quantidadeInicial.invalida |
      | quantidadeInicial | "1,5"      | peca.form.quantidadeInicial.invalida |
      | estoqueMinimo     | ""         | peca.form.estoqueMinimo.invalido     |
      | estoqueMinimo     | "-1"       | peca.form.estoqueMinimo.invalido     |

  # US-PEC-FRONT-07
  @jest @api
  Cenário: código repetido
    Dado a peça P-B
    Quando cadastro outra peça com o código " fo-100 "
    Então vejo peca.form.codigo.duplicado junto do código
    E não vejo mensagem de erro de conexão
    E os demais campos mantêm o que digitei

  # US-PEC-FRONT-08
  @jest @api @bloqueado-B2
  Cenário: editar peça
    Dado a peça P-OK aberta na edição
    Então nome, preço de venda e estoque mínimo vêm preenchidos
    E o código é somente leitura e não há campo de quantidade
    E vejo o saldo 8 como leitura
    Quando troco o mínimo para "8" e salvo
    Então a API recebe PUT /pecas/{id} só com nome, custo, precoVenda e estoqueMinimo
    E o saldo continua 8 e a lista mostra "catalogo.pecas.estoqueBaixo"
    E o sucesso "catalogo.pecas.atualizada" é anunciado
```

US-PEC-FRONT-08 só roda depois de B2. O campo custo vem vazio e obrigatório (a) ou preenchido pela leitura nova (b).

### Fatia 3: Movimentação e histórico

```gherkin
# language: pt
Funcionalidade: Movimentação de estoque e histórico

  # US-PEC-FRONT-09
  @jest @api @aparelho
  Esquema do Cenário: movimentação aceita
    Dado uma peça própria do exemplo com saldo <antes> e mínimo 5
    Quando registro <tipo> de "<quantidade>" com motivo "teste QA"
    Então a API recebe um POST com tipo <tipo>, quantidade <quantidade> e motivo "teste QA"
    E o saldo passa a <depois>
    E o topo do histórico mostra <tipo>, <diferenca> e "teste QA"
    E o resultado "catalogo.movimentacao.sucesso.registrada" é anunciado
    E o alerta de estoque baixo está <alerta>
    Exemplos:
      | antes | tipo    | quantidade | depois | diferenca | alerta   |
      | 8     | ENTRADA | 5          | 13     | +5        | ausente  |
      | 8     | SAIDA   | 3          | 5      | -3        | presente |
      | 15    | SAIDA   | 15         | 0      | -15       | presente |
      | 11    | AJUSTE  | 7          | 7      | -4        | ausente  |

  @jest
  Cenário: apoio de saldo na saída e rótulo do ajuste
    Dado uma peça com saldo 12
    Quando escolho SAIDA e informo "2"
    Então vejo "Saldo após a saída: 10 un."
    Quando escolho AJUSTE
    Então o campo se chama "Contagem final (un.) *"
    E vejo "Informe quantas unidades existem agora. O sistema calcula a diferença."

  @jest
  Esquema do Cenário: quantidade inválida
    Dado o tipo <tipo> e um motivo válido
    Quando informo "<quantidade>" e confirmo
    Então vejo movimentacao.form.quantidade.invalida junto do campo e nada é enviado
    Exemplos:
      | tipo    | quantidade |
      | ENTRADA | 0          |
      | SAIDA   | 0          |
      | ENTRADA | 1,5        |
      | AJUSTE  | -1         |
      | AJUSTE  |            |

  @jest @api
  Cenário: ajuste igual ao saldo
    Dado a peça P-OK com saldo 8
    Quando registro AJUSTE de "8" com motivo "contagem"
    Então vejo movimentacao.form.quantidade.ajusteIgual junto da quantidade
    E o texto é "A contagem é igual ao estoque atual. Informe um valor diferente."

  # US-PEC-FRONT-10
  @jest @api
  Cenário: saída acima do saldo
    Dado a peça P-3 com saldo 3
    Quando registro SAIDA de "5" com motivo "teste QA"
    Então a API responde 400 ESTOQUE_INSUFICIENTE
    E vejo movimentacao.form.quantidade.insuficiente junto da quantidade, com o saldo 3
    E o texto é "O estoque atual é 3 un. Informe até 3."
    E não vejo mensagem de erro de conexão
    E o saldo continua 3 e os campos mantêm o que digitei

  @jest
  Cenário: saldo não pôde ser relido
    Dado o POST respondendo ESTOQUE_INSUFICIENTE e o GET /pecas falhando
    Quando confirmo a saída
    Então vejo a mensagem de estoque insuficiente sem número

  # US-PEC-FRONT-11
  @jest @api
  Esquema do Cenário: motivo obrigatório e limitado
    Dado ENTRADA de "1"
    Quando informo como motivo <motivo> e confirmo
    Então <resultado>
    Exemplos:
      | motivo     | resultado                                                 |
      | ""         | vejo "Informe o motivo da movimentação." e nada é enviado |
      | "    "     | vejo "Informe o motivo da movimentação." e nada é enviado |
      | 255 letras | a movimentação é registrada                               |

  @jest
  Cenário: campo de motivo não passa de 255
    Dado o formulário de movimentação
    Quando colo 256 letras no motivo
    Então o campo fica com no máximo 255

  # US-PEC-FRONT-12
  @jest @api
  Cenário: histórico preenchido
    Dado uma peça com entrada inicial 10, saída 3 e ajuste para 4, nessa ordem
    Quando abro o histórico
    Então vejo AJUSTE -3, SAIDA -3 e ENTRADA +10, nessa ordem
    E cada linha mostra o motivo e a data formatada em pt-BR
    E nenhuma linha mostra o nome de quem registrou

  @jest
  Cenário: segunda página do histórico
    Dado uma peça com 21 movimentações
    Quando rolo até o fim do histórico
    Então a API recebe page=1 e vejo 21 linhas sem repetição

  @jest
  Esquema do Cenário: estados do histórico
    Dado <situacao>
    Quando abro o histórico
    Então vejo <resultado>
    Exemplos:
      | situacao              | resultado                                                     |
      | a resposta pendente   | o indicador "catalogo.historico.carregando"                   |
      | peça sem movimentação | "catalogo.historico.vazio.titulo"                             |
      | a API falha           | "catalogo.historico.erro.titulo" anunciado, com nova tentativa |
      | a API responde 404    | item não encontrado, com volta à lista                        |
```

### Rodam nas três fatias

```gherkin
# language: pt
Funcionalidade: Envio, falha, acessibilidade e i18n

  # US-CAT-FRONT-11
  @jest @aparelho
  Esquema do Cenário: falha ao salvar
    Dado o formulário de <formulario> preenchido com dados válidos
    E a API respondendo <falha>
    Quando confirmo
    Então vejo o erro anunciado com a opção de tentar novamente
    E não vejo mensagem de duplicidade
    E os dados continuam no formulário
    E nenhuma requisição é reenviada sem um toque meu
    Exemplos:
      | formulario   | falha                   |
      | serviço      | sem conexão             |
      | peça         | 500                     |
      | movimentação | 409 GRAVACAO_SIMULTANEA |
      | movimentação | sem conexão             |

  # US-CAT-FRONT-12
  @jest
  Esquema do Cenário: envio duplo
    Dado o formulário de <formulario> válido e a resposta pendente
    Quando toco duas vezes em confirmar
    Então o botão está desabilitado com indicação de carregando
    E a API recebeu exatamente uma requisição de escrita
    Exemplos:
      | formulario   |
      | serviço      |
      | peça         |
      | movimentação |

  # US-CAT-FRONT-07
  @jest @aparelho
  Esquema do Cenário: acessibilidade sem toque
    Dado VoiceOver ou TalkBack ligado, ou teclado externo
    Quando percorro <telas> do início ao fim
    Então todo controle tem papel e nome, na ordem visual, com foco visível
    E o foco não fica preso, e o diálogo devolve o foco a quem o abriu
    E erro, sucesso e resultado de busca são anunciados uma vez
    E nenhum botão está dentro de outro botão
    Exemplos:
      | telas                                  |
      | lista, formulário e diálogo de serviço |
      | lista e formulários de peça            |
      | movimentação e histórico               |

  # US-CAT-FRONT-13
  @jest
  Esquema do Cenário: sem texto fixo
    Dado as telas de <fatia> renderizadas em cada um dos quatro estados com a massa fictícia
    Quando coleto os textos e rótulos acessíveis exibidos
    Então cada um é dado da massa, número ou data formatados, ou valor de strings
    E toda chave nova segue area.componente.texto
    Exemplos:
      | fatia        |
      | serviços     |
      | peças        |
      | movimentação |
```

Aceite visual (regra do projeto, fora do Gherkin): captura de cada frame da F27 ao lado da tela, nos quatro estados, com tokens petro e primary.

## 7. Perguntas para a pessoa

Bloqueiam:

- B1: a F27 está liberada para codar? `quadro-sprint-03.md` diz que a F36 foi liberada; `figma.md` (2026-12-22) diz "NÃO liberado" e sem versão nomeada. Recomendo salvar a versão nomeada e registrar a aprovação.
- B2: o PUT de peça exige custo e nenhuma leitura o devolve. (a) digitar o custo a cada edição, sobrescrevendo de memória; (b) card de backend com GET /pecas/:id, fora da F36. Recomendo (b); a criação de peça não espera.

Não bloqueiam (vale a premissa ou a recomendação; textos novos não entram no código sem resposta, por paridade com o Figma):

- D5: o histórico mostra quem registrou? Recomendo não mostrar.
- D6: retenção de autor e motivo: "enquanto a peça existir" (card F16) ou 5 anos do fim do exercício (ADR-053, proposto)? Decidir com o VIGIA.
- D7: se a conexão cair ao registrar, a movimentação pode já estar gravada, e repetir duplica. Aprovar o texto "Confira o histórico antes de tentar de novo." no frame M8?
- D8: serviço antigo sem tempo estimado mostra "Tempo não informado"?
- D9: faltam textos para item não encontrado, saldo insuficiente sem número e o aviso "Não informe nome, placa ou telefone." no motivo. Aprova os três?
- D10: quando a saída passa do saldo, "Saldo após a saída" some? Recomendo sumir.
- D11: inativar grava ao confirmar o diálogo (card) ou só em "Salvar alterações" (o protótipo permite essa leitura)? Ao confirmar, edições ainda não salvas vão junto. Recomendo gravar ao confirmar.
- D12: a edição de peça ganha a frase "O saldo só muda por movimentação."? Recomendo sim.

## 8. Dados pessoais (LGPD)

| Dado | Finalidade | Base legal | Retenção | No app |
|------|------------|------------|----------|--------|
| `usuario.id` e `usuario.nome` no histórico | auditoria do estoque | art. 7º, IX | 5 anos do fim do exercício, proposto (ADR-053); conflito em D6 | descartado na leitura; não exibido nem gravado |
| `motivo` (texto livre) | explicar a movimentação | art. 7º, IX | mesmo prazo, pendente de D6; histórico imutável | só em memória; fora de log, rota e armazenamento |

Termo de busca e token seguem F30 e F35. Testes usam só dado fictício.

## 9. Notas para as próximas etapas

- A branch já tem tipos, serviços, validadores e hooks de catálogo e estoque (commits e84860d a 6d69919), feitos apesar de B1. Faltam telas, componentes novos, chaves de texto, navegação e o hook de edição de peça (B2).
- Reusar os componentes de `components/ui` da F40; a aba `catalogo` existe desabilitada e a chave `menu.tabbar.catalogo.indisponivel` sai.
- `apps/mobile/src/qa/f36-real-api.test.tsx` (não versionado) cobre hooks contra a API real, não telas.
- `apps/mobile/src/qa/qa-f36.local.json` não está no `.gitignore`: não versionar (pode conter senha).
