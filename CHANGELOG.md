# Changelog

Todas as mudanças visíveis ao usuário desta operação são registradas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e
o versionamento [SemVer](https://semver.org/lang/pt-BR/). Enquanto a operação
não corta a primeira tag, as entregas ficam em `[Não lançado]`.

## [Não lançado]

> **Nota de honestidade (auditoria F37, atualizada em 2026-11-11):** este
> changelog chegou a descrever, numa única lista de "Adicionado", tanto o
> que estava de fato no histórico git quanto código que só existia no
> working tree de uma sessão anterior — nunca commitado em nenhuma branch.
> **Essa divergência foi fechada nesta revisão**: os commits `eb5830d` até
> `79ed815` (ESPRESSO, backend F02) e `d385384`/`824490d`/`ef71319` (ANCORA,
> CI/gitleaks/Dockerfile) recuperaram todo o bloco que antes só existia no
> working tree. Reexecutei `mvn clean install` e `mvn checkstyle:check
> spotless:check` contra o `HEAD` atual desta branch (não contra working
> tree de sessão anterior) e confirmei: **19 testes, 0 falhas; 0 violação de
> lint/formatação.** Também subi a API de pé contra um MySQL 8.4 real
> (Docker, fora do Testcontainers) e testei `POST /api/v1/auth/login` com
> `curl` contra um usuário de fato inserido no banco — ver seção "Impacto
> para quem usa". Detalhe completo da auditoria, por feature, PR e teste:
> `docs/product/F37-auditoria-sprint-01.md`.

### F31 — Financeiro: listar com filtro por período (API) — branch `feat/f31-financeiro-listar-com-filtro-por-periodo`

Só API; a tela é da F43. Migration V19 (índice por data em `financeiro`).

- Adicionado: `GET /api/v1/financeiro`, paginado, com `dataInicio` e `dataFim` inclusivos, do mais recente para o mais antigo, com a origem (pagamento, OS e cliente) no lançamento automático e `null` no manual.

### F23 — Financeiro: detalhe de lançamento com origem (API) — branch `feat/f23-f07c-detalhe-de-lancamento-financeiro-co`

Só API até aqui. Migration V18 (`financeiro.descricao`).

- Adicionado: `GET /api/v1/financeiro/{id}`, com `origem` (pagamento e OS) no lançamento automático e `null` no manual, e o erro `LANCAMENTO_NAO_ENCONTRADO` (404).

### F54 — Início: seção Pagamentos pendentes (app) — branch `feat/f54-inicio-secao-pagamentos-pendentes`

Depende da API de resumo das parcelas da F52, que precisa entrar na `main` antes.

- **Adicionado:** abaixo da Garagem, total a receber, total em atraso e a lista das parcelas em
  aberto (vencimento mais antigo primeiro), com próxima página ao rolar, erro com nova tentativa e
  releitura ao voltar à tela. Só leitura: a linha não tem toque. VoiceOver e TalkBack não foram
  conferidos em aparelho.
- **Corrigido:** com o texto do aparelho ampliado, o rótulo dos botões quebra em linhas em vez de
  sair cortado.

### F53 — Início: seção Garagem (app) — branch `feat/f53-inicio-secao-garagem`

Depende da API de vagas da F48, que precisa entrar na `main` antes.

- **Adicionado:** seção Garagem no Início, com total e situação das vagas, tempo na vaga, ocupar e
  liberar com confirmação, e anúncio do resultado ao leitor de tela. VoiceOver e TalkBack não
  foram conferidos em aparelho.
- **Removido:** estado vazio do Início.

### F47 — Aba Início na tab bar (app) — branch `feat/f47-aba-inicio-na-tab-bar`

A aprovação da barra `277:5053` segue pendente em `docs/design/figma.md`.

- **Adicionado:** aba Início como primeiro item; a barra passa a ter Início, Ordens, Clientes,
  Catálogo e Financeiro (ainda indisponível), com destaque na aba selecionada.
- **Alterado:** trocar de aba não acumula histórico; o voltar leva ao Início.
- **Corrigido:** rótulos da barra cortados ao mudar o tamanho do texto com o app aberto.
- **Corrigido:** sessão com token vencido abre o Login, não o Início.
- **Corrigido:** token recusado pela API (401) abre o Login na retomada; sem rede ou com erro da
  API a sessão é mantida. A abertura pode ficar em carregando por até 5 s.
- **Corrigido:** toque duplo na barra não empilha duas telas.
- **Alterado:** ícones da barra iguais aos do Figma; nova dependência `react-native-svg`.
- **Corrigido:** no iOS, o contêiner passa a ser uma barra de abas nativa. O anúncio no
  VoiceOver ainda não foi conferido em aparelho.

### F20 — OS: transição de status validada (API) — branch `feat/f20-f06d-os-transicao-de-status-validada`

Só API; a tela é da F42. Referência: `docs/api/ordens-servico.md`. Sem migration.

- Adicionado: `PATCH /api/v1/ordens-servico/{id}/status` e `GET .../transicoes`, com o erro `OS_TRANSICAO_INVALIDA` (422).
- Adicionado: cancelar a OS devolve as peças ao estoque por um `AJUSTE` por peça, na mesma transação.

### F19 — OS: detalhe com itens de serviço e peça (API) — branch `feat/f19-f06c-os-detalhe-com-itens-de-servico-e-p`

Só API; a tela é da F42. Referência: `docs/api/ordens-servico.md`. Sem migration.

- Adicionado: `GET /api/v1/ordens-servico/{id}`, inclusão e remoção de itens de serviço e peça (com saída e estorno de estoque) e `PATCH .../desconto`.
- Adicionado: status `AGUARDANDO_PECA`, `EM_ANDAMENTO`, `FINALIZADA`, `ENTREGUE` e `CANCELADA`; o filtro da listagem passa a aceitá-los.

### F52 — Resumo das parcelas em aberto (API)

- Adicionado `GET /api/v1/parcelas/resumo` com total a receber, total em atraso
  e quantidade em aberto. Só API; a tela é da F54. Sem migration. Referência:
  `docs/api/parcelas.md`.

### F18 — OS: abrir a partir de cliente e veículo (API) — branch `feat/f18-f06b-os-criar-a-partir-de-cliente-e-veic`

Só API; a tela é da F42. Referência: `docs/api/ordens-servico.md`.

- Adicionado: `POST /api/v1/ordens-servico`, com migration V15 (`descricao_problema`).
- Alterado: as mensagens 404 passam a ser "Cliente não encontrado" e "Veículo não encontrado" (com acento) em todas as rotas; o `codigo` não muda.
- Segurança: loggers que imprimiam o corpo da requisição, o `Authorization` ou valores gravados ficam fixados em `INFO`.

### F48 — API de vagas da garagem — branch `feat/f48-api-de-vagas-da-garagem`

Só API; a tela Início fica em outra feature. Referência: `docs/api/vagas.md`. Migration V20.

#### Adicionado

- `GET /api/v1/vagas`, `PUT` e `DELETE /api/v1/vagas/{id}/ocupacao`: 3 vagas fixas com veículo e data de entrada definida pelo servidor.
- Códigos de erro `VAGA_NAO_ENCONTRADA`, `VAGA_OCUPADA` e `VEICULO_EM_OUTRA_VAGA`.

### F12 — Serviços: editar (API) — branch `feat/f12-f05c-servicos-editar`

Só API e contrato. A tela de edição, o toggle e o indicador "Inativo" são da F36.
Referência com exemplos reais: `docs/api/servicos.md`. Sem migration nova (a
coluna `ativo` existe desde a V2).

#### Adicionado

- `PUT /api/v1/servicos/{id}`: edita o serviço por substituição completa.
  `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras` e `ativo` são obrigatórios.
  Responde `200` com o serviço atualizado.
- Inativar e reativar usam o mesmo `PUT`, com `ativo` falso ou verdadeiro. Não
  existe exclusão. Inativar não altera item de OS já gravado: o valor cobrado
  fica congelado.
- O nome é gravado sem espaços nas pontas e é único entre serviços ativos e
  inativos, sem diferenciar caixa nem acento (ADR-048). Salvar o serviço com o
  próprio nome é permitido.
- Erros: `404` `SERVICO_NAO_ENCONTRADO`, `409` `SERVICO_NOME_DUPLICADO`, `400`
  `VALIDACAO_CAMPO` (com `servico.form.ativo.obrigatorio` para `ativo` ausente),
  `401` sem token.
- Log do conflito de nome passa a sair como `servicos.editar.conflito`
  (`servicoId`, `campo=nome`, `usuarioId`).
- O OpenAPI (`/v3/api-docs`) do `PUT` ganhou exemplos de `200`, `400`, `404` e
  `409`.

#### Ação necessária

- **Regra do nome (ADR-057, aceito em 2026-12-23):** o nome é único entre
  serviços ativos e inativos, como no cadastro (ADR-048). Usar o nome de um
  inativo responde `409` `SERVICO_NOME_DUPLICADO`; reativar mantendo o nome
  responde `200`.
- **Front (F36):** decida pelo `codigo` e por `erros[]`. Use `erros[]`, não
  `mensagem`: a ordem das chaves dentro dela varia.
- **F05a:** o front só chega a um serviço inativo se a lista os devolver. Hoje
  o `GET /servicos` sem filtro `ativo` devolve ativos e inativos, com o campo
  `ativo`.

#### Limitações conhecidas

- Valor de mão de obra igual a zero é recusado (dúvida do card ainda aberta).
- O corpo do `404` e do `409` usa `codigo` e `erros[].campo`, não o formato
  literal do card.
- Corrida entre duas edições do mesmo nome: resolvida pelo índice do banco
  (uma recebe `200`, a outra `409`), mas só provada com MockMvc, não sob carga.
- Seguem pendentes na F12 o desserializador estrito do ADR-055 e a V15
  provisória de `CHECK`s.

### F16 — Movimentação de estoque (API) — branch `feat/f16-f05g-movimentacao-de-estoque`

Só API e contrato. As telas são da F36. Referência com exemplos:
`docs/api/movimentacoes-estoque.md`. Sem migration nova (colunas da V13 e V14).

#### Adicionado

- `POST /api/v1/pecas/{id}/movimentacoes`: registra `ENTRADA`, `SAIDA` ou
  `AJUSTE` com motivo obrigatório. Responde `201` com saldo anterior e posterior.
  O usuário vem do token.
- `GET /api/v1/pecas/{id}/movimentacoes`: histórico paginado (20 por página,
  máximo 100), do mais recente ao mais antigo.
- Saída maior que o saldo responde `400 ESTOQUE_INSUFICIENTE`. Duas saídas
  simultâneas não deixam o saldo negativo.
- Espera de lock esgotada responde `409 GRAVACAO_SIMULTANEA`.

#### Corrigido

- Token com `sub` não numérico respondia `500`; agora responde `401`
  `NAO_AUTENTICADO` e não grava nada.
- `"tipo": 1` (número) é rejeitado com `400`.

#### Ação necessária

- **Front (F36):** `quantidade` na resposta é a variação com sinal (`SAIDA` de 4
  volta `-4`). Decida pelo `codigo`: `VALIDACAO_CAMPO` e `ESTOQUE_INSUFICIENTE`.
- **Dona do produto:** confirmar `400` ou `409` para saldo insuficiente, `404`
  ou `405` em `/movimentacoes/{movId}` e a retenção do nome do autor.

#### Limitações conhecidas

- Token de usuário inexistente responde `500` e usuário desativado ainda
  movimenta até o token expirar (VG-F16-01, sem correção).
- O histórico é imutável: texto digitado no motivo não pode ser apagado.
- A anonimização do autor (P2) não existe.

### F14 — Peças: criar (API) — branch `feat/f14-pecas-criar`

Só API e contrato. A tela de cadastro é da F36. Referência com exemplos reais:
`docs/api/pecas.md`. Decisões: ADR-049 e ADR-050 (ainda em status Proposto).

#### Adicionado

- Cadastro de peça: `POST /api/v1/pecas` com `nome`, `codigo`, `custo`,
  `precoVenda`, `quantidadeInicial` e `estoqueMinimo`. Responde `201` com
  `Location` e a peça nova, sempre ativa. `ativo` no corpo é ignorado.
- `quantidadeInicial` maior que zero grava uma entrada de estoque com motivo
  "Estoque inicial", na mesma transação da peça. Zero não gera movimentação.
- O código é gravado sem espaços nas pontas e é único entre peças ativas e
  inativas, sem diferenciar caixa nem acento: `ÁBC01`, `abc01` e ` ABC01 ` são o
  mesmo código. Código repetido responde `409` (`PECA_CODIGO_DUPLICADO`).
- Preço de venda abaixo do custo é aceito.
- Migration `V13`: o banco passa a barrar código e nome com espaço nas pontas e
  valores negativos em `pecas`, e completa `movimentacoes_estoque` (quantidade,
  data, usuário, motivo obrigatório).

#### Ação necessária

- **Antes de aplicar a V13:** a migration falha de propósito se
  `movimentacoes_estoque` já tiver linhas. As três consultas de pré-checagem
  estão no ADR-050. Em banco novo não há nada a fazer.
- **Front (F36):** decida por `codigo` e `chave` de `erros[]`. A `mensagem` do
  `400` traz as chaves, não texto legível. Quantidade fracionada ou JSON
  malformado devolve `CORPO_INVALIDO` com `erros[]` vazio: a tela não consegue
  apontar o campo nesses casos.

#### Limitações conhecidas

- Quantidade e estoque mínimo são inteiros. Peça por medida fracionada (óleo em
  litros) não é suportada; a dúvida está aberta com o dono do produto.
- O código de uma peça inativa não pode ser reutilizado.
- Cada movimentação guarda o id de quem criou a peça. O registro LGPD ainda não
  foi atualizado com essa informação.
- A F11 (`CodigoErro`, V12) e a F17 (V10) já estão na `main`: a V13 é o maior
  número da `main` + 1, conferido no merge de 2026-12-14.

### F11 — Serviços: criar (API) — branch `feat/f11-servicos-criar-main`

Só API e contrato. A tela de cadastro é da F36. Referência com exemplos reais:
`docs/api/servicos.md`. Catálogo de códigos de erro: `docs/api/erros.md`.

#### Adicionado

- Cadastro de serviço: `POST /api/v1/servicos` com `nome`, `valorPadraoMaoObra`
  e `tempoEstimadoHoras` (horas decimais; `1.5` = 90 minutos). Responde `201`
  com `Location` e o serviço novo, sempre ativo. `ativo` no corpo é ignorado.
- O nome é gravado sem espaços nas pontas e é único entre serviços ativos e
  inativos, sem diferenciar caixa nem acento: `Troca de oleo` e `Troca de óleo`
  são o mesmo serviço. Nome repetido responde `409`.
- Todo erro da API ganhou o campo `codigo`, estável e em caixa alta
  (`VALIDACAO_CAMPO`, `CORPO_INVALIDO`, `NAO_AUTENTICADO`,
  `SERVICO_NOME_DUPLICADO` e outros). Erro de campo traz `erros[]` com `campo` e
  `chave`.
- Tipo JSON estrito em toda a API (ADR-051): texto em campo numérico
  (`"valorPadraoMaoObra": "150.00"`) e número em campo de texto (`"nome": 123`)
  respondem `400 CORPO_INVALIDO`. Antes eram aceitos e convertidos. Vale também
  para clientes, veículos e login. Inteiro JSON em campo decimal segue aceito.
- O `400 VALIDACAO_CAMPO` devolve um erro por campo em `erros[]`, sem repetição.
- Migration `V12`: o banco passa a barrar nome de serviço repetido e nome com
  espaço nas pontas.

#### Alterado

- Respostas de erro já existentes (clientes, veículos, login) agora também
  trazem `codigo`. O campo é acréscimo; não conferi em execução se algum campo
  antigo mudou nessas rotas, só o `POST /servicos`.

#### Ação necessária

- **Antes de aplicar a V12 em banco com dados:** confira se há nomes de serviço
  repetidos (ignorando caixa, acento e espaços nas pontas). Se houver, a
  migration falha e o ajuste é manual. A V12 tira os espaços das pontas dos
  nomes existentes antes de criar o índice.
- **Front (F36):** decida por `codigo` e `chave`, não por `mensagem`. Trate
  `erros[]` com itens repetidos (o mesmo campo e chave podem vir duas vezes).

#### Limitações conhecidas

- O nome de um serviço inativo não pode ser reutilizado: reative o antigo.
- Valor de mão de obra igual a zero é recusado. Falta confirmar com o dono da
  oficina se existe serviço sem cobrança de mão de obra.
- `tempoEstimadoHoras` vem como `1.5` no `POST` e `1.50` no `GET`.

### F05a — Serviços: listar com busca (API) — branch `feat/f05a-ativo-estrito-timeout-lint`

Só API e contrato; a tela é da F36. Só leitura: criar e editar serviço
(F11, F12), peças e estoque (F14 a F17) ainda não existem. Referência com
exemplos reais: `docs/api/servicos.md`.

#### Adicionado

- Listagem de serviços: `GET /api/v1/servicos`, com busca `q` por trecho do
  nome (sem diferenciar maiúscula nem acento), filtro `ativo`, `page` (base
  0) e `size` (padrão 20, de 1 a 100). Ordem por nome e id.
- Resposta paginada com `itens`, `pagina`, `tamanho`, `totalItens` e
  `totalPaginas`. Não há campo de próxima página: há próxima quando
  `pagina + 1 < totalPaginas`. Página além do fim responde `200` com lista
  vazia.
- Migration `V9__adicionar_nome_em_servicos.sql` (ação necessária: ver
  abaixo).
- Variável `DB_CONNECTION_TIMEOUT_MS` (padrão `3000`): teto de espera por
  conexão com o banco. Banco parado responde `500` no formato do handler
  global, sem URL, senha nem stack.

#### Alterado (quebra de comportamento no filtro `ativo`)

- **`ativo` aceita só `true` e `false` em minúsculas.** `1`, `0`, `yes`, `no`,
  `on`, `off`, `TRUE`, `False` e valor vazio respondem `400` (`Parametro
  invalido: ativo`). Antes, sinônimos eram aceitos e o valor vazio valia como
  filtro ausente. Ação para o app: enviar `true` ou `false`, ou omitir o
  parâmetro. Motivo: filtro ignorado em silêncio mostraria serviço inativo
  como opção para a OS.

#### Banco de dados (ação necessária)

- Aplicar a V9 (Flyway roda sozinho no boot) antes de subir a nova versão.
  Ela acrescenta `servicos.nome` como obrigatório e não vazio. Serviço que já
  existia no banco ganha o nome provisório `Servico sem nome #<id>`, que só
  poderá ser corrigido quando a edição (F12) existir. A V9 também converte a
  tabela `servicos` para `utf8mb4_0900_ai_ci` (busca sem acento).
- Ordem das migrations da sprint: V9 (F05a), V10 (F17), V11 (F06a). A ordem
  de merge ainda depende de decisão da pessoa responsável.

#### Pendências e o que não foi verificado

- ADR-032 e ADR-046 constam como "Proposto" e aguardam aceite.
- Banco "congelado" (conexão aberta que não responde) segue sem teto de
  tempo: falta decidir o `socketTimeout`.
- O `401` só foi conferido em `GET /servicos`. Peças e movimentação ainda não
  existem.

### F10 — Clientes: editar (API) — branch `feat/f03d-clientes-editar`

Só API e contrato. A tela de edição é da F35. Referência com exemplos reais:
`docs/api/clientes.md`.

#### Adicionado

- Edição de cliente: `PUT /api/v1/clientes/{id}`. É edição total (sem
  `PATCH`): campo opcional omitido grava vazio. O `id` vem só do caminho e
  `id` no corpo é ignorado. Responde `200` com o mesmo corpo do detalhe.
- CPF e email de outro cliente respondem `409` (`CPF ja cadastrado` ou
  `Email ja cadastrado`), sem repetir o valor nem identificar o outro
  cliente. Reenviar o próprio CPF ou email, com outra pontuação ou caixa, não
  gera conflito.
- Gravação simultânea que o MySQL derrubar por deadlock responde `409`
  (`Conflito de gravacao simultanea, tente novamente`) e não `500`. Quem
  recebe reenvia; a API não repete sozinha.

#### Alterado (quebra de comportamento no `POST /api/v1/clientes`)

- **Email de outro cliente no `POST` passa de `201` para `409`.** Ação para o
  app: tratar `409` com `mensagem` `Email ja cadastrado` na tela de cadastro.
- **O email passa a ser gravado e devolvido com `A` a `Z` em minúsculas e sem
  espaço nas pontas** (`Carla@EXAMPLE.com` volta como `carla@example.com`),
  no `POST` e no `PUT`. Letras com acento não mudam.
- Espaço nas pontas do email é aparado antes da validação de formato.
  `" beto@example.com "` deixa de dar `400` e passa a valer. O aparo inclui
  espaço sem quebra (NBSP, U+00A0), U+2007 e U+202F, para que
  `"beto@example.com "` seja o mesmo email e dê `409`, não um cliente
  novo. Caractere de largura zero (U+200B) **não** é aparado.

#### Banco de dados (ação necessária)

- Migration `V8__adicionar_indice_unico_email_em_clientes.sql`: índice único
  `uk_clientes_email`. Vários clientes sem email continuam permitidos.
  **Se a tabela `clientes` de algum ambiente já tiver email repetido, a V8
  falha ao subir a API.** Antes de atualizar um ambiente com dados, conte os
  repetidos (só a contagem, sem listar os emails). O índice compara sem
  diferenciar caixa nem acento: `joao@x.com` e `joão@x.com` contam como
  repetidos. Não testei a V8 contra dados sujos; os testes rodam em banco
  vazio.

#### Privacidade

- O valor antigo é sobrescrito e não fica em log, coluna nem histórico. O log
  da edição traz só `clienteId`, `usuarioId` e, no conflito, `campo=cpf` ou
  `campo=email`, sem valor, nem mascarado (política do VIGIA, revisão 6; o
  card pedia mascarado).

#### Não verificado / pendente

- **Email único depende do aceite da pessoa (P16).** Sem ele, o `409` de
  email e a normalização do email caem.
- Telas de edição: não existem; a F35 as entrega.
- Deadlock real do MySQL: não consegui provocá-lo nos testes de corrida. O
  `409` de deadlock está testado só com exceção simulada.
- U+200B (largura zero) no email não é aparado pelo código. Teste de
  caracterização (`ClienteAtualizarIT`): `U+200B` no início, no fim ou no
  meio do domínio de um email que já pertence a outro cliente responde `409`,
  porque o índice único do MySQL o ignora na comparação. Não passa na
  unicidade. Sem conflito, o `PUT` responde `200` e grava o email com o
  `U+200B` (risco aceito, W5 e X3 da política de dados do cliente).
- A linha de log `campo=concorrencia` (conflito por gravação simultânea) estava
  não implementada na entrega anterior; agora está no `ClienteService` e
  coberta por teste unitário (`ClienteAtualizarServiceTest`). Vista rodando só
  com exceção simulada, não com deadlock real do MySQL.
- A `description` geral do `POST` no OpenAPI ainda cita só o CPF no `409`.

### F04 — Veículos (API) — branch `feat/f04-veiculos`

Só API e contrato. As telas de Veículos são da F35.

#### Adicionado

- Cadastro de veículo do cliente: `POST /api/v1/clientes/{clienteId}/veiculos`
  (`201` com `Location`).
- Lista de veículos do cliente: `GET /api/v1/clientes/{clienteId}/veiculos`,
  ordenada por placa, sem paginação (`[]` quando o cliente não tem veículo).
- Detalhe do veículo: `GET /api/v1/veiculos/{id}`, com o dono (`clienteId`,
  `clienteNome`) e `historicoOs`, que vem sempre `[]` até existir a feature
  de Ordens de Serviço.
- Edição do veículo: `PUT /api/v1/veiculos/{id}`. É edição total (sem
  `PATCH`); o dono nunca muda e `clienteId` no corpo é ignorado.
- Placa aceita no padrão antigo (`ABC1234`) e no Mercosul (`ABC1D23`). A API
  normaliza antes de validar: `abc-1d23` e `" ABC1D23 "` viram `ABC1D23`.
- Placa única entre todos os clientes. Placa repetida responde `409` com
  `Placa ja cadastrada`, sem repetir a placa.
- Chaves de mensagem para o app, no formato `veiculo.form.<campo>.<erro>`
  (11 chaves; lista em `docs/api/veiculos.md`).
- `ano` só aceita número inteiro. `2015.9`, `2015.0` e `"2015"` (texto)
  respondem `400` com `erros[]` = `{campo: "ano", chave:
  "veiculo.form.ano.tipo"}`, no `POST` e no `PUT`. Vale só para o veículo;
  `Cliente` e o resto da API não mudaram. Com ano de tipo errado, os outros
  campos inválidos só aparecem depois de corrigir o ano.
- `marca`, `modelo` e `cor` são gravados sem espaço nas pontas
  (`" Fiat "` vira `Fiat`).
- `PUT` sem `cor`, ou com `cor` em branco, apaga a cor (grava vazio). Quem
  edita pelo app deve reenviar a cor para mantê-la.
- Referência de API com exemplos reais: `docs/api/veiculos.md`. Repasse de
  contrato para a F35: `docs/product/F35-recebido-da-F04-veiculos.md`.

#### Alterado

- **Todo erro da API passa a trazer `erros[]`**, uma lista de
  `{campo, chave}`. Fica `[]` quando não há erro por campo. `mensagem`
  continua como antes, então quem lê `mensagem` não precisa mudar nada.
  Ação para o app: ao mostrar erro de campo, use `chave`, não `mensagem`.
  Nas mensagens de cliente (F03a a F03c) a `chave` pode vir nula até a F10.
- No log, a placa aparece só com os 3 últimos caracteres (`****D23`).

#### Banco de dados (ação necessária)

- Migration `V7__adicionar_indice_unico_e_check_de_placa_em_veiculos.sql`:
  índice único `uk_veiculos_placa` e `CHECK` de formato na placa. **Se a
  tabela `veiculos` de algum ambiente já tiver placa repetida ou fora do
  formato, a V7 falha ao subir a API.** Antes de atualizar um ambiente com
  dados, confira duplicatas. Não testei a V7 contra dados sujos; os testes
  rodam em banco vazio.

#### Não verificado

- Telas de Veículos: não existem; a F35 as entrega.
- Descarte de dado pessoal (placa vira `ANON<id>` quando o cliente é
  descartado): é regra da política do VIGIA, **sem código nesta feature**.
- Chave de mensagem só no `400` de validação de campo e no `409` de placa.
  Erros de rota (parâmetro inválido, `404`, `405`, `415`, JSON malformado)
  seguem com texto fixo e `erros: []`; viram chave se a F35 pedir.
- Os ADRs 022 a 025 e 028 continuam "Proposto": falta o aceite formal da
  pessoa dona do produto. O risco de o `409` confirmar que a placa existe
  (P8/V7) não tem aceite nominal registrado.
- A V7 não foi testada em dados reais. Antes de qualquer deploy, contar placas
  duplicadas e testar a migration numa cópia (responsável pelo banco).
- Rebase sobre a F03c ainda não feito.
- Verificação de 2026-11-19: `mvnw verify` com `BUILD SUCCESS`, 242 testes
  unitários e 140 de integração, 0 falhas (inclui Checkstyle e Spotless). A
  nota anterior sobre lint com falhas ficou superada por essa execução.

### Adicionado (commitado no histórico git)

- Fundação do backend (`apps/api`): scaffold Maven em Java 21 + Spring Boot
  4.1.0, Spring Security (stateless, sem filtro JWT ainda), Bean Validation,
  Lombok, MapStruct, Flyway, springdoc-openapi, Testcontainers.
- Migration Flyway baseline `V1__criar_tabela_usuarios.sql`: tabela
  `usuarios` (`nome`, `email` único, `senha_hash`, `perfil`
  `ADMIN`/`FUNCIONARIO` como `STRING`, `ativo`, `created_at`, `updated_at`).
- Handler global de erro no formato padronizado (`timestamp`, `status`,
  `erro`, `mensagem`, `path`).
- Teste unitário de exemplo (`GlobalExceptionHandlerTest`) e teste de
  integração com Testcontainers (`FlywayMigrationIT`, roda as migrations do
  zero contra MySQL real).
- Fundação do app mobile (`apps/mobile`): scaffold Expo com Expo Router,
  TypeScript estrito, ESLint + Prettier, Jest, leitor de variável de
  ambiente (`src/config/env.ts`) e tela única de smoke test (`app/index.tsx`).
- `.env.example` do backend e do mobile, sem segredo.
- `docker-compose.yml` com MySQL 8.4 para desenvolvimento local do backend.

### Commitado (F02 — Fundação backend + Login)

> Recuperado do working tree e commitado pela F37 em 13 commits pequenos
> (ESPRESSO, `eb5830d` até `79ed815`, todos referenciando "F02" na mensagem).
> Confirmado novamente nesta revisão: `mvn clean install` contra o `HEAD`
> atual desta branch — `BUILD SUCCESS`, 19 testes (7 `AuthServiceTest` + 7
> `AuthControllerTest` + 2 `GlobalExceptionHandlerTest` + 3 `FlywayMigrationIT`
> com Testcontainers real), 0 falhas; `mvn checkstyle:check spotless:check`
> sem violação.

- Template genérico removido de `apps/api`: nenhuma classe residual de
  `Category`, `Product`, `User` ou `Itens` (duplicada) sobra em
  `entity`/`controller`/`service`/`repository`.
- 12 entidades JPA reais no singular em `entity/` (11 tabelas de negócio da
  oficina + `Usuario`), mapeando o schema aplicado pelo Flyway — nenhuma
  aponta para `Categories`, `users` ou `products`.
- Migration `V2__criar_schema_oficina.sql`, aditiva à `V1__criar_tabela_usuarios.sql`
  da F00 (ADR-003: reescrever a V1 quebraria o checksum do Flyway já
  aplicado). As 11 tabelas restantes da oficina (clientes, veículos,
  serviços, peças, ordens de serviço e suas junções, movimentações de
  estoque, parcelas, pagamentos, financeiro) sobem do zero sem `DROP
  DATABASE`.
- `POST /api/v1/auth/login`: autenticação por email e senha, devolve JWT
  HS256 assinado com `JwtEncoder`/`JwtDecoder` (chave simétrica via
  `jwt.secret`, nunca no código ou no log) e os dados básicos do usuário
  (`id`, `nome`, `email`, `perfil`), sem nunca expor `senha_hash`. Token
  válido por `jwt.expiration-minutes` (padrão 10080 min = 7 dias,
  configurável, não hardcoded).
- `RestAuthenticationEntryPoint` customizado: toda rejeição do OAuth2
  Resource Server (sem token, token malformado, token expirado) responde no
  formato padrão do handler global (`timestamp`, `status`, `erro`,
  `mensagem`, `path`), em vez do desafio `WWW-Authenticate` padrão do
  Spring.
- `spring-boot-starter-oauth2-resource-server` ativo no `pom.xml` (diff
  ainda não commitado); `springdoc-openapi` e `MapStruct` já estavam no
  `pom.xml` commitado desde a F00 — `springfox` nunca existiu neste
  repositório.
- `CredenciaisInvalidasException`: mensagem genérica idêntica para email
  inexistente e senha incorreta, sem revelar se o email está cadastrado.

### Commitado (infraestrutura — F37)

- Pipeline de CI do backend (`.github/workflows/ci-api.yml`, ANCORA,
  `d385384`), em jobs sequenciais que falham rápido: lint (`checkstyle` +
  `spotless`) → teste unitário → build + teste de integração (`mvn verify`,
  que sobe um MySQL 8.4 real via Testcontainers e aplica as migrations
  V1+V2 do zero) → auditoria de dependência (OWASP Dependency-Check, CVSS ≥
  7 quebra o build) → verificação de segredo vazado (gitleaks, repositório
  inteiro e histórico de commits) → build da imagem Docker (sem push).
  Actions e a imagem do gitleaks fixadas por SHA/digest.
- `apps/api/Dockerfile` multi-stage (ANCORA, `ef71319`): build com Maven,
  runtime só com JRE 21 Temurin, usuário não-root (`app`, uid/gid 10001),
  healthcheck via `/actuator/health`, configuração só por variável de
  ambiente. Confirmado por ANCORA: imagem final 419MB, sem Maven/`.m2`
  dentro.
- Plugin `org.owasp:dependency-check-maven` no `pom.xml` (gate de
  auditoria de dependência, não atrelado ao ciclo de vida padrão).
- `.gitleaks.toml` na raiz da operação (ANCORA, `824490d`): exclui
  `node_modules`, `target`, `.expo`, `dist`, `build` do escaneamento e
  inclui uma allowlist estreita para o JWT de exemplo truncado deste
  README (termina em `...`, nunca um token real). Confirmado por ANCORA
  com `gitleaks detect` real: zero achados no working tree e no histórico
  de 37 commits.
- **Não concluído em nenhuma sessão local**: o scan completo do OWASP
  Dependency-Check (`mvn org.owasp:dependency-check-maven:check`). Sem
  `NVD_API_KEY`, o download da base do NVD (~424 mil registros) leva 60+
  minutos na primeira vez. Só vai rodar de ponta a ponta no CI real, com
  cache semanal configurado no workflow.

### Commitado (F24 — Wireframe de baixa fidelidade, PR #3 mergeado)

- Arquivo Figma único da operação com as 24 telas do wireframe de baixa
  fidelidade, nomeadas e com os quatro estados (`vazio`/`carregando`/`erro`/
  `preenchido`) conforme `docs/design/F24-wireframe-baixa-fidelidade.md`.
- Correções de resíduo encontradas em revisão: erro de rede como popup (não
  inline) em toda tela, texto sem `!`, sem emoji, e um erro de validação
  herdado indevidamente no campo "código" da tela 15 (Peças → Editar)
  removido.

### Commitado (F25 — Protótipo de alta fidelidade de Login e Perfil)

- 9 frames na página F25 do arquivo Figma, com os tokens `petro` (`#1E3A3F`)
  e `primary` (`#B5453D`) via Figma Variables e 10 conexões de navegação,
  documentados em `docs/design/figma.md`.
- **Gate de aprovação ainda aberto**: o QA (CRIVO) encontrou dois gaps não
  fechados — o grafo de navegação trava em "Carregando" sem clique de saída,
  e o anel de foco só está ilustrado em 2 dos 6+ controles. A linha
  "Aprovado" exigida pelo ADR-007 para liberar a F30 não existe no
  documento até esta revisão; a F30 avançou mesmo assim por instrução direta
  do comandante (registrado em `apps/mobile/README.md`, "Divergência de
  governança registrada").

### Commitado (F30 — Login e Perfil mobile, consumindo a API da F02)

- Telas `app/login.tsx` e `app/perfil.tsx` (com logout por diálogo de
  confirmação), reidratação de sessão em `app/index.tsx`, token e dados do
  usuário presos ao `expo-secure-store` (nunca `AsyncStorage`). Detalhe
  completo em `apps/mobile/README.md`.
- O backend que essas telas consomem (`POST /api/v1/auth/login`, F02) está
  commitado desde esta revisão — ver bloco "Commitado (F02...)" acima.

### Commitado (F33 — Tab bar do menu principal pós-login)

- Login passa a aterrissar no menu principal (5 posições fixas, só Perfil
  habilitado nesta sprint); guard de sessão duplicado no layout do grupo
  `(menu)` cobre deep link e retomada sem token.

### Adicionado (F06a — Listar ordens de serviço)

- `GET /api/v1/ordens-servico`: lista as OS da mais recente para a mais
  antiga, com filtro por `status` e busca `q` por trecho do nome do cliente ou
  da placa. Paginada (`page` base 0, `size` de 1 a 100, padrão 20). Cada item
  traz só `id` e `nome` do cliente e `id`, `placa` e `modelo` do veículo.
  Exemplos reais em `docs/api/ordens-servico.md`.
- Migration `V11`: colunas `data_abertura` e `data_previsao_entrega` em
  `ordens_servico`. **Ação necessária:** rodar as migrations (a API aplica
  sozinha ao subir). OS já existentes ganham `data_abertura` com a data e
  hora da migration, não a da abertura real.
- A API passa a fixar o fuso da conexão com o MySQL em UTC
  (`connectionTimeZone=UTC`), e datas e horas saem em UTC com `Z`.

### Alterado (F06a)

- `TermoBusca.toString()` agora mostra só o tamanho do termo. Vale para as
  listas de clientes, serviços, peças e OS: o termo buscado (que pode ser nome
  de pessoa) deixa de aparecer se o objeto for logado.

### Não verificado (F06a)

- A V11 deve entrar na `main` depois das migrations V5 a V8 da F04, porque o
  Flyway não aceita migration antiga depois de uma mais nova já aplicada. A
  busca por placa também só funciona bem com a placa normalizada da F04 (V7).
- Sem teste de carga da busca `like %termo%`.

### Adicionado (F17 — Listar peças com busca e alerta de estoque mínimo)

> Só API. A tela da lista fica na F36. Ramo `docs/f17-adr040-contrato-paginacao`,
> ainda sem PR e fora da `main`. A F17 usa `service.Paginacao`, que só existe
> no ramo da F05a, então depende dessa feature entrar antes.

- Nova rota `GET /api/v1/pecas`, para qualquer usuário autenticado:
  - Busca por trecho do nome ou do código, sem diferenciar maiúsculas,
    minúsculas e acentos. `%` e `_` valem como texto, não como curinga.
  - Paginação com `page` (começa em 0) e `size` (padrão 20, máximo 100).
    Ordem por nome e, em empate, por id.
  - Página além do fim e busca sem resultado devolvem 200 com `itens` vazio.
  - Cada peça traz `id`, `nome`, `codigo`, `precoVenda`, `quantidadeEstoque`,
    `estoqueMinimo` e `estoqueBaixo`. O custo não aparece.
  - `estoqueBaixo` é `true` quando a quantidade é menor ou igual ao mínimo.
    É calculado a cada consulta, não fica gravado.
- A resposta usa o envelope `itens`, `pagina`, `tamanho`, `totalItens`,
  `totalPaginas` (ADR-017, consolidado no ADR-040), e não os nomes do
  Spring (`content`, `totalElements`).
- Migration `V10__adicionar_nome_em_pecas.sql`: coluna `pecas.nome` e
  collation `utf8mb4_0900_ai_ci` em `nome` e `codigo`. A migration é aditiva.
- Contrato com requisição e respostas reais (200, 400, 401, 500) em
  `docs/architecture/arquitetura-backend.md`, seção "Contrato: `GET /api/v1/pecas`".
- Referência de API em `docs/api/pecas.md`, com exemplos reais de
  `estoqueBaixo` verdadeiro (5/5, 2/6) e falso (12/4), busca, paginação e
  os erros 400, 401 e 500.
- A descrição do endpoint no springdoc (`/swagger-ui.html`) já traz a regra
  do alerta e o aviso de que o custo não é devolvido.

**Parâmetro inválido devolve 400 padronizado.** Vale para `size` fora de
1–100, `page` negativo, não numérico ou acima do limite de `int`, e `q` com
mais de 100 caracteres. A mensagem é `Parametro invalido: <nome>` e não repete
o valor enviado. Quem consome a rota (F36) deve tratar esse 400.

**Ação necessária para quem consome:**

- Use os nomes do envelope real. Nada a migrar: a rota é nova.
- Antes de subir a API com a V10, confira que a V5 a V8 (F06a) e a V9/V10
  entram na ordem certa. O Flyway roda sem `outOfOrder`.

**Dúvidas em aberto que mudam o comportamento:**

- Peça com mínimo 0 e quantidade 0 aparece com `estoqueBaixo: true`
  (regra `<=`). Falta confirmar com a oficina se mínimo 0 significa "sem
  controle de reposição".
- Falta confirmar se 20 itens por página atende o volume real de peças.

**Tempo até o 500 com o banco fora do ar: ~30 s nesta branch.** Medi
30,05 s com o MySQL parado (2026-11-27). Não é um tempo escolhido pela
equipe; o ADR-046 (proposto) fixa 3 s e já está na F05a. A F17 recebe esse
limite quando for rebaseada sobre a F05a. Ação para quem consome: até lá,
configure o cliente para esperar mais que 30 s ou trate a lentidão como falha.

**Testes de fronteira do alerta (ESPRESSO, commit `6dbdb53`):**
`EstoqueMinimoTest` ganhou os casos 4/5, 0/5 e -1/0 (todos `true`) e agora
tem 8 testes. A regra não mudou.

**Testes (reexecutados pela BUSSOLA em 2026-11-26):**
`PecaServiceTest` com 7 testes e `PecaListagemIT` com 16 (MySQL 8.4 real),
0 falhas. Comando: `apps/api/mvnw -f apps/api/pom.xml -B clean verify -Dtest=PecaServiceTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=PecaListagemIT`.
Suíte completa, lint e typecheck não foram rodados.

**Testes (CRIVO, 2026-11-26):** o CRIVO acrescentou 5 testes ao `PecaListagemIT`
(token com `alg: none`, assinatura adulterada, sem `Bearer`, token válido real
com 200, `size=100`, alerta recalculado sem escrita e `!` como texto): eram 21.
O `PecaListagemIT` tem 21 testes (`Tests run: 21`). Os testes de fronteira 4/5, 0/5 e -1/0
do alerta (ADR-035) são unitários, em `EstoqueMinimoTest` (8 testes). Os 22 testes de
integração da F17 são `PecaListagemIT` (21) + `PecaNomeMigrationIT` (1), reexecutados
pelo CRIVO em clone limpo em 2026-11-30.
Em clone limpo, `clean verify` da API: 133 testes unitários e 80 de integração,
0 falhas, `BUILD SUCCESS`. O 500 por falha real do banco (US-CAT-17c) foi
verificado à mão com o MySQL parado e religado.

### Corrigido (F02 — AppSec/LGPD, achados do VIGIA)

- Enumeração de usuário por diferença de tempo (timing attack):
  `AuthService.login` fazia *short-circuit* com `.orElseThrow` antes do
  BCrypt quando o email não existia ou o usuário estava inativo, criando
  uma diferença de tempo mensurável em relação ao caminho de senha
  incorreta (o BCrypt roda em milissegundos). Corrigido para rodar o
  BCrypt em todos os caminhos, contra um hash constante (`DUMMY_HASH`)
  quando o usuário não é encontrado.
- `.env.example`: `JWT_SECRET` de exemplo trocado de um valor que
  **passava** na validação de 32 bytes mínimos (`change-me-generate-a-32-plus-byte-secret`,
  38 bytes — risco de subir em produção com um segredo público e
  forjável se copiado sem alterar) para um placeholder **fail-closed**
  (`TROQUE-ESTE-VALOR`, menos de 32 bytes): a aplicação recusa subir se o
  valor não for trocado.

### Corrigido (F01 — correção da fundação mobile)

Backend nesta operação: Java 21 + Spring Boot `4.1.0` (versão lida
diretamente de `spring-boot-starter-parent` em `apps/api/pom.xml` no
momento desta entrega), sem nenhuma linha de `apps/api` alterada por esta
feature. Quatro achados técnicos do scaffold mobile herdado do commit
`6feed2a` foram corrigidos, um por fatia:

- Achado A: `react` preso em `19.0.0` conflitava com o peer dependency
  `^19.1.0` exigido por `react-native@0.81.0` (`npm install` falhava com
  `ERESOLVE`). Corrigido para `^19.1.0`, com `@types/react` acompanhando
  para `~19.1.0` pela mesma cadeia de dependência.
- Achado B: `@testing-library/react-native@^12.7.0` (linha sem suporte,
  segundo o próprio pacote) atualizado para `^13.3.3`, versão compatível
  com `react-native@0.81.0` e `react@19.x` que preserva a API síncrona de
  `render()` já usada nos testes existentes.
- Achado C: leitura da URL base da API migrada de `process.env` direto em
  runtime para `expo-constants` (`Constants.expoConfig.extra.apiBaseUrl`),
  populado por um novo `app.config.ts` (substitui o `app.json` estático).
- Achado D: `app/index.tsx` formatado conforme o Prettier do projeto.

### Problema conhecido, fora do escopo desta feature

Durante a Fatia B, o avanço do `@testing-library/react-native` expôs um
problema anterior, não listado entre os achados A-E: `babel-preset-expo`
(`~12.0.0`, instalado em `12.0.12`) e `expo-router` (`~4.0.0`, instalado
em `4.0.22`) estão presos na geração do Expo SDK 52, enquanto `expo`
(`~54.0.0`) e `react-native` (`0.81.0`) já estão na geração do SDK 54
(`expo@54.0.38` declara precisar de `babel-preset-expo@~54.0.12`; a
dist-tag `sdk-54` de `expo-router` aponta para `6.0.24`, não para a
versão instalada). Isso faz o Jest falhar ao fazer parse de sintaxe Flow
dentro do próprio `react-native` (`ViewConfigIgnore.js`) e trava
`app/index.test.tsx` mesmo com achados B e C corrigidos. Não foi
corrigido nesta feature — exige decisão própria (nova feature) para
alinhar essas dependências à geração do SDK 54.

### Impacto para quem usa

Primeiro endpoint de negócio, `POST /api/v1/auth/login`, está commitado,
testado automaticamente (16 testes unitários/controller + 3 de integração)
e **testado de ponta a ponta nesta revisão** com a API de pé contra um
MySQL 8.4 real (Docker) e um usuário inserido manualmente no banco
(hash BCrypt real): login com sucesso devolve `200` com `token`, `tipo`,
`expiraEm` e os dados do usuário (ver `apps/api/README.md`, seção "Login",
para a resposta real completa). As telas de Login e Perfil do app mobile
(F30) e a tab bar do menu (F33), já commitadas, conseguem de fato logar
contra esse backend hoje. Esta revisão corrige uma divergência anterior do
changelog, que descrevia esse endpoint como "só no working tree" — ele já
estava commitado pelos commits da F37 citados no topo deste arquivo.

### Não verificado nesta entrega

- Abertura do app mobile em simulador/emulador real (iOS/Android):
  `npm install`, `npm run lint`, `npm run typecheck` e `npm test` foram
  executados nesta entrega (ver commits da F01, com saída real colada),
  mas nenhuma sessão rodou `expo start --ios`/`--android` nem abriu o app
  num dispositivo ou simulador.
- Compatibilidade da versão do Expo SDK `~54.0.0` com o registro do npm:
  confirmada via `npm view` na F01. O lado backend (Spring Boot 4.1.0) foi
  confirmado nesta etapa de outra forma: `mvn clean verify` resolve as
  dependências do Maven Central e builda/sobe normalmente, o que já prova
  a disponibilidade da versão (não rodei um `npm view`-equivalente).
- `mvn org.owasp:dependency-check-maven:12.1.3:check` (o scan completo de
  CVE): o plugin foi resolvido e sua ajuda (`help`) rodou com sucesso, mas
  o `check` em si não foi executado nesta sessão — baixa a base do NVD e,
  sem `NVD_API_KEY`, pode demorar bastante na primeira vez. O job
  `dependency-audit` do CI real vai validar isso na primeira execução.
- Workflow de deploy: não criado nesta entrega porque não há decisão de
  infraestrutura/ambiente de produção registrada em nenhum ADR para esta
  operação. O CI entrega até a imagem Docker construída (sem push);
  publicar e implantar essa imagem depende de uma decisão de arquitetura
  ainda não tomada.
- `docker compose up -d` na porta `3306` padrão, usando exatamente o
  `docker-compose.yml` do repositório: não reexecutado nesta sessão porque
  a porta já estava ocupada por um processo externo ao projeto neste
  ambiente (mesmo achado já registrado por ESPRESSO/ORLA em sessões
  anteriores). A verificação desta etapa rodou a mesma imagem `mysql:8.4`
  numa porta alternativa (`3308`, só nesta sessão, sem alterar
  `docker-compose.yml`) e via Testcontainers (`mvn verify`), que sobe a
  mesma imagem de forma isolada e descartável.
- `mvn org.owasp:dependency-check-maven:12.1.3:check` completo: continua
  não executado em nenhuma sessão local por falta de `NVD_API_KEY` (ver
  nota em "Commitado (infraestrutura — F37)" acima).
- Abertura do app mobile contra este backend real (login na tela, não via
  `curl`): a API ficou de pé e o endpoint respondeu corretamente nesta
  sessão, mas não abri o Expo Go/simulador apontando para ela — mesma
  lacuna já registrada abaixo para o app mobile em geral.

[Não lançado]: #
