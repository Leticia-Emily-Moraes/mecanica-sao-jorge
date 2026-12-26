# Registro de dados pessoais (LGPD) — schema atual da API

Dono: VIGIA (AppSec/LGPD). Criado na F44 (2026-11-13) a partir das migrations
V1 e V2 em `apps/api/src/main/resources/db/migration`. Atualizar a cada
migration que crie ou altere coluna com dado pessoal; a feature que traz a
coluna fecha a linha aqui antes do merge.

Status: a V1 já trazia base legal e retenção no comentário do SQL. A V2
(clientes, veículos e tabelas ligadas a eles) não registrava nada. As linhas
da V2 abaixo são **proposta do VIGIA**, pendente de aprovação da oficina
(controladora) — ver "Decisões pendentes".

Atualizado em 2026-11-17 (F03b, revisão 2 da política de cliente): as colunas
`clientes.cpf` e `clientes.endereco` da V4 da F08 têm a linha aprovada pelo
VIGIA abaixo. A V4 está no ramo `feat/f03b-clientes-detalhe` (PR #22) e ainda não estava na `main` em 2026-11-17 (hoje está: ver a atualização de 2026-11-25)
([ADR-018](../architecture/adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md),
proposto). Detalhe por campo, exposição na API e regras de log de `clientes` e
`veiculos`: `docs/security/politica-dados-pessoais-cliente.md`, que prevalece
se este registro divergir.

Revisão do código da F08 pelo VIGIA em 2026-11-17, no commit `eb62813` do ramo,
com a API real em contêiner (MySQL 8.4, dados fictícios): nenhuma coleta nova,
nenhum destino novo e log sem dado pessoal (seção "Segredos e logs"). Fato
novo para o aceite P8 da política: o token de um usuário com `ativo=0` continuou
lendo o CPF inteiro no detalhe, porque o JWT não é revogado e vale até expirar
(7 dias, ADR-004).

Revisão 3 da política em 2026-11-17 (F03c, card F09, criação de cliente), por
leitura e antes de existir código da F03c: CPF **único quando preenchido**, com
409, que entra antes do primeiro cliente real (a F03c segue provisória, sem
checagem); email, telefone e placa **não únicos**; parecer de CPF **opcional**
na criação, contra o card (pendência P9 da política); telefone obrigatório na
API, com a coluna `NULL` mantida para a anonimização; o POST loga só
`clientes.criar clienteId usuarioId`, sem CPF, telefone ou email, nem
mascarados. Nenhuma coluna nova: a V2 e a V4 já têm todas as colunas da F03c.
Detalhes nas seções 2.1, 2.2, 6.5 e 8.3 da política.

Revisão 4 da política em 2026-11-18 (F09): o CPF único com 409 entra na própria
F03c (a premissa 3 do card cai; decisão registrada no ADR-020). Retenção e
descarte ficam resumidos por dado na seção 3.1, com o registro de auditoria da
anonimização (5 anos, proposta) e a regra de texto livre (R5). No pedido de
eliminação dentro de R1, a placa também é anonimizada na hora. O titular
anonimizado em parte que volta como cliente reusa o cadastro retido (2.3), e
essa interação foi provada em MySQL 8.4 descartável. Nenhuma coleta nova e
nenhum destino novo.

Revisão 5 da política em 2026-11-18 (F04, Veículos): a placa é dado pessoal do dono, e marca, modelo, ano e cor são dado pessoal por associação. A placa passa a ser **única**, com 409, e ganha `CHECK` de formato pela V7 da F04 (revoga o "não é única" da revisão 3). No descarte do cliente, a placa de cada veículo vira `ANON<id>`, porque o `ANONIMO` repetido falha no índice (provado em MySQL 8.4 descartável). O `cliente_id` do veículo é imutável depois da criação. Em log, só a máscara `****D23`, nas linhas da seção 6.6 da política. Nenhuma coluna nova: a F04 passa a gravar placa, marca, modelo, ano e cor e não coleta quilometragem. Destino novo: as quatro rotas de veículo, só para o app. Detalhes nas seções 2.4, 6.2.2, 6.6 e 8.5 da política.

Revisão 6 da política em 2026-11-18 (F10, F03d, edição de cliente): a política já cobria a edição. Finalidade, base legal, prazos e descarte de nome, CPF, telefone, email e endereço não mudam, e a edição não é evento para R1 e R2. O valor anterior é sobrescrito e não fica em log, coluna, tabela de histórico, resposta nem auditoria. Só o backup (backlog) o carrega, por até 35 dias. Histórico de alteração só entra com linha na política (regra R6). O email passa a ser **único quando preenchido**, com 409 `Email ja cadastrado` no POST e no PUT, e é gravado com `strip()` e minúsculas só em ASCII. Isso revoga o "email não único" da revisão 3 e depende do aceite da pessoa (P16 da política). O PUT loga só `clienteId`, `usuarioId` e, no 409, o campo (`cpf` ou `email`), sem valor, nem mascarado. Nenhuma coluna nova. Destino novo: a resposta 200 do `PUT /api/v1/clientes/{id}`, só para o app. Detalhes nas seções 2.5, 6.7 e 8.6 da política.

Revisão 7 da política em 2026-11-19 (F10, depois da revisão humana): coleta, finalidade, base legal, retenção e descarte não mudam. O email passa a ser aparado nas pontas também dos espaços Unicode (NBSP, U+2007 e U+202F) antes da validação, e não só com `strip()`. Caractere de largura zero (U+200B) não é aparado, mas o índice único o ignora: o email de outro cliente com U+200B dá 409 (provado em MySQL 8.4.13 descartável). A linha de log `clientes.editar.conflito ... campo=concorrencia` foi aprovada, sem valor. Ela ainda não existe no código e é condição de merge da F10. Detalhes nas seções 2.5, 6.7 e 8.7 da política.

Atualizado em 2026-11-25 (F45, revisão 9 da política, achado VG-08): este registro estava atrás da `main`. Na `main` `00f3236` estão V1 a V8, as rotas de lista, detalhe, criação e edição de cliente e as quatro de veículo. `clientes.cpf` e `clientes.endereco` são gravados desde a F03c. **O CPF é coletado de todo cliente**, porque a API o exige (`ClienteRequest.java:25`, LG-07), contra a finalidade da linha do CPF e o parecer da P9. Correção na F-API-4, depois da P9 (prazo 2026-12-02). Sondagem com a API real e dado fictício: log e mensagens de erro sem dado pessoal; o token de usuário desativado, de `sub` inexistente ou de outro `iss` segue lendo CPF e endereço até expirar (VG-01 a VG-03, P20 da política). Nenhuma coleta, finalidade, base legal, retenção ou descarte novos. Detalhes em `F45-vigia-auditoria-lgpd-jwt.md`.

Por que aqui e não no SQL: a V2 já está aplicada. Editar comentário de
migration aplicada muda o checksum e o Flyway falha no `validate`
(ADR-003/ADR-013).

## Inventário por tabela

| Tabela (migration) | Dado pessoal | Finalidade | Base legal (LGPD art. 7º) | Quem acessa | Para onde vai | Retenção | Como é apagado |
|---|---|---|---|---|---|---|---|
| `usuarios` (V1) | nome, email, senha_hash (BCrypt), perfil, ativo, datas | Controle de acesso ao sistema interno | V (contrato de trabalho) e IX (legítimo interesse no controle de acesso) | Usuário autenticado; DBA | Resposta do login (`UsuarioResumo`: id, nome, email, perfil; nunca senha_hash). JWT leva só `sub`=id e `perfil` | Enquanto o vínculo estiver ativo; após desligamento, `ativo=false` e anonimizar/remover em até 90 dias | **Sem rotina hoje** (pendência P2) |
| `clientes` (V2, V3) | nome, telefone, email, created_at | Identificar o cliente da OS e contatá-lo sobre orçamento, valor e veículo pronto | V (execução de contrato e procedimentos preliminares, como orçamento); II (obrigação legal fiscal) para o que compõe a OS faturada | Qualquer usuário autenticado (sem RBAC nesta fase, briefing; risco A3 da política) | Só para o app, por HTTPS fora do local: lista `GET /api/v1/clientes` (F03a: id, nome, telefone, email) e detalhe `GET /api/v1/clientes/{id}` (F03b, PR #22, na `main`: os mesmos e mais `cpf` e `endereco`). Resposta 201 da criação (F03c) e 200 da edição (`PUT /api/v1/clientes/{id}`, F03d), no formato do detalhe. Email único quando preenchido (revisão 6, P16). Nenhum terceiro. Nunca em log (política, seção 6) | R1: 5 anos após o último evento do cliente (prescrição do CDC art. 27, Código Civil art. 206, § 5º, I, e CTN arts. 173 e 174); R2: sem OS, 12 meses após o cadastro (política, seção 3). Proposta, P1 | Anonimizar (nome substituído, telefone e email NULL; política, seção 4). `DELETE` físico é inviável com OS ligada (FK sem `ON DELETE`), e a OS precisa ficar para o relatório |
| `clientes.cpf` (V4 da F08, na `main`; aceite do ADR-018 pendente, D-G da F45) | CPF, só dígitos, `VARCHAR(11) NULL` com `CHECK` de 11 dígitos ASCII | Emissão de documento fiscal. Coletado só quando o cliente pedir nota ou a emissão exigir; proibido "por garantia". **Divergência em 2026-11-25:** a API exige CPF de todo cliente (LG-07); correção na F-API-4, depois da P9 | II (obrigação legal fiscal). Sem nota, não se coleta | Qualquer usuário autenticado, só pelo detalhe, inclusive com token de usuário já desativado até o JWT expirar (risco B2 da política, aceite pendente P8; provado de novo na F45, também com `sub` inexistente e outro `iss`: VG-01 a VG-03, P20) | Só no detalhe e na resposta 201 da criação (F03c, eco do que o usuário enviou), completo, para o app, que mascara na tela e não grava em disco. Nunca na lista, em log (nem mascarado), em erro nem em exemplo do OpenAPI com dado real | Segue o cliente (R1 ou R2; R4 da política). Proposta, P1 | NULL na anonimização. A F08 só lê; a primeira escrita é da F09 (F03c), opcional (parecer, P9) e única quando preenchida (índice `uk_clientes_cpf` e 409 já na F03c, revisão 4 da política e ADR-020) |
| `clientes.endereco` (V4 da F08, na `main`; aceite do ADR-018 pendente) | Endereço em texto livre, campo único, `VARCHAR(255) NULL` | Emissão fiscal ou busca e entrega do veículo combinada com o cliente | II (nota) ou V (busca e entrega) | Igual a `clientes.cpf` | Igual a `clientes.cpf` | Segue o cliente (R1 ou R2). Proposta, P1 | NULL na anonimização |
| `veiculos` (V2; a V7 da F04 traz `uk_veiculos_placa` e o `CHECK` de formato) | placa (identifica o dono via DETRAN e via `cliente_id`); marca, modelo, ano e cor por associação; quilometragem não coletada na F04 | Identificar o veículo na abertura e no acompanhamento da OS | V | Qualquer usuário autenticado (sem RBAC; riscos A3 e V7 da política) | Só para o app: criação (`POST /api/v1/clientes/{clienteId}/veiculos`), edição (`PUT /api/v1/veiculos/{id}`), detalhe (`GET /api/v1/veiculos/{id}`, com `clienteId` e `clienteNome`) e lista do cliente (`GET /api/v1/clientes/{id}/veiculos`: id, placa, marca e modelo). Nunca em URL nem em mensagem de erro; em log, só `****D23` (política, 6.6). Placa única | Igual ao cliente dono (R1 ou R2) | A placa vira `ANON<id>` junto com o cliente; demais colunas mantidas; a linha não é apagada (FK da OS). `cliente_id` imutável (política, 2.1 e 2.4) |
| `ordens_servico.descricao_problema` (V15) | Texto livre; pode conter dado pessoal digitado pela oficina | Identificar o serviço pedido | V (execução de contrato) | Usuários autenticados, pela resposta da abertura da OS e, quando a F19 for implementada, pelo detalhe da OS (`GET /api/v1/ordens-servico/{id}`, `POST` de itens e `PATCH` de desconto, ADR-059, proposto), junto com nome do cliente, placa, marca e modelo; fora do log | Nenhum terceiro; só o app | 5 anos após `ENTREGUE`/`CANCELADA` (provisório, confirmar com o contador) | Anonimizar só a descrição; a OS e os valores ficam. Rotina ainda não implementada |
| `ordens_servico`, `parcelas`, `pagamentos`, `financeiro` (V2) | Nenhuma coluna pessoal direta; são dado pessoal por associação (histórico de consumo e pagamento ligado a `cliente_id`) | Execução do serviço, cobrança e controle financeiro | V e II (escrituração fiscal) | Igual a `clientes` | Relatórios internos (futuros) | 5 anos (fiscal) | Mantidos após anonimizar o cliente: deixam de identificar a pessoa |
| `financeiro.descricao` (V18, F23) | Texto livre; pode citar nome de cliente ou de funcionário | Controle financeiro e conferência de recebimentos | V e II (assumida, confirmar) | Usuários autenticados, por `GET /api/v1/financeiro/{id}`; fora do log | Nenhum terceiro; só o app | 5 anos (assumido, confirmar com a contabilidade) | Anonimizar só a descrição; rotina ainda não implementada |
| `movimentacoes_estoque.motivo` (V2) | Texto livre: risco de alguém digitar nome ou placa. Os motivos gerados pela OS (F19, ADR-060, e cancelamento da F20, ADR-062, propostos) são fixos e levam só o id da OS | Auditoria de estoque | — | Igual a `clientes` | — | Igual à OS ligada | Orientar no app a não digitar dado pessoal (pendência P5) |
| `movimentacoes_estoque.usuario_id` (V13 da F14, na `main` pela PR #75; ADR-053 proposto) | id do usuário interno que registrou a movimentação (identifica o funcionário via `usuarios`) | Auditoria de estoque: saber quem deu entrada, saída ou ajuste, para conferir divergência de saldo | IX (legítimo interesse, LIA abaixo); II para a movimentação que compõe a escrituração de estoque | Qualquer usuário autenticado (sem RBAC); DBA | Na F14, nenhuma saída: o 201 não devolve `usuarioId` e o log leva só o id numérico (`estoque.movimentar pecaId tipo quantidade usuarioId`). Na F16, só o nome do autor no histórico, sem email. Nenhum terceiro | 5 anos contados do fim do exercício da movimentação (mesmo prazo fiscal da linha de `ordens_servico`). Proposta, P20 | A linha é imutável (ADR-053); o autor deixa de identificar a pessoa quando `usuarios` é anonimizado (P2). Expurgo das linhas vencidas só por rotina fora da API, das mais antigas de cada peça para as mais novas; a cadeia que sobra segue válida pela `quantidade_anterior` (ADR-053, regra 8) |

**Lista de parcelas (F07a).** `GET /api/v1/parcelas` exibe o nome do cliente a usuário autenticado, sem CPF, telefone nem email. Finalidade: controle de recebimentos e cobrança. Base legal: art. 7º, V, a confirmar. Somente leitura: não grava dado nem muda prazo de retenção. O log leva ids das parcelas e do usuário.

**Registro de pagamento (F22, ADR-064 e ADR-065, aceitos em 2026-12-24).** Nenhuma coleta pessoal nova: valor, forma e data são dado pessoal por associação (parcela, OS, cliente). Finalidade: controlar o recebimento e escriturar o caixa. Base legal: art. 7º, V (execução de contrato) e II (obrigação fiscal), a confirmar. Retenção: 5 anos, a confirmar com a contabilidade; `pagamentos.data_pagamento` (V17) dá a data de início que faltava (achado A6 da política). Rotina de expurgo não implementada. A resposta não traz dado do cliente. O log leva só ids (parcela, pagamento, lançamento, usuário) e o resultado, nunca o valor.

**Parcelas geradas pela OS (F21).** Nenhum dado pessoal novo: a parcela guarda número, total, valor, vencimento e o id da OS. Finalidade: controlar o recebimento. Base legal: art. 7º, V (execução de contrato). Retenção: 5 anos após a quitação. A linha de `parcelas` abaixo cita também V e II (escrituração fiscal); base e prazo aguardam confirmação da controladora (D2). Rotina de expurgo não implementada. O log leva só ids de OS e parcela.

**Seção Garagem do app (F53).** Nenhum dado novo é coletado. O app exibe nome e telefone do cliente (na busca), modelo e placa do veículo e a data de entrada na vaga. Finalidade: saber qual veículo está em cada vaga. Base legal: art. 7º, V, a confirmar. Retenção no app: só em memória, enquanto a tela está aberta; nada é gravado no aparelho nem escrito em log. A retenção no servidor é a da tabela de vagas (F48).

**LIA de `movimentacoes_estoque.usuario_id` (2026-11-27, F14, com o VIGIA).** Finalidade legítima: rastrear quem alterou o estoque, para conferir furo de saldo e erro de digitação. Necessidade: o id é o mínimo; não se grava nome, email nem IP, e o histórico da F16 mostra só o nome. Expectativa do titular: funcionário de oficina espera que o sistema registre quem mexeu no estoque, como no caderno de hoje. Salvaguardas: só usuários internos autenticados veem; log só com id; retenção limitada a 5 anos; anonimização do usuário desligado (P2). Balanço: o impacto é baixo e o interesse é direto do negócio; base IX aceitável, sujeita à aprovação da P20.

Coletado hoje (2026-11-25, `main` `00f3236`): CPF de **todo** cliente, porque a API o exige (LG-07), e endereço quando informado. Texto anterior, de antes da F03c: "Não coletado hoje: CPF e endereço de cliente." As colunas nascem vazias pela V4 da F08 (F03b), que só lê; a coleta começa na F09 (F03c), dentro da finalidade das linhas acima (overview.md, "Fora do script"). Antes, este registro dizia que as colunas entravam pela F09; a F09 depende da F08 no quadro, por isso a V4 foi antecipada.

## Segredos e logs (conferido na F44)

* `JWT_SECRET` vem só de variável de ambiente (`application.yml`, sem default). `JwtConfig` recusa segredo com menos de 32 bytes, e a mensagem de erro não traz o valor. O `.env.example` usa placeholder curto de propósito, para o boot falhar se for copiado sem troca.
* O `toString()` gerado pelo record `JwtProperties` imprimia o segredo em texto claro. Corrigido na F44 (`secret=***`), com teste.
* Na F44 o código de produção da API não tinha nenhuma chamada de log. Desde a F03a (PR #18) tem duas, conferidas em 2026-11-17 na `main` b1f29fc: `clientes.listar qLen page size total usuarioId` no `ClienteService` e o erro inesperado (classe da exceção e caminho) no `GlobalExceptionHandler`. Nenhuma leva dado pessoal de cliente nem segredo; numa execução local com clientes fictícios, o `grep` de nome, telefone e email no log deu 0. A F03b acrescenta só as duas linhas da seção 6.4 da política. O actuator expõe só `health`.
* Conferido de novo em 2026-11-17 no ramo da F08 (`eb62813`), com a API real em contêiner e clientes fictícios: as chamadas de log de produção são `clientes.listar`, `clientes.detalhar` e `clientes.detalhar.naoEncontrado` no `ClienteService`, mais o erro inesperado do `GlobalExceptionHandler`. Depois de chamar o detalhe com 200 (cliente com e sem dados opcionais), 404, 400 (`abc` e `%20`), 401 (sem token e com token inválido) e a lista com busca por telefone, o log teve só cinco linhas de cliente, todas com `clienteId`, `usuarioId` ou `qLen`. O `grep -c` de CPF, telefone (completo, trecho e mascarado), nome, email, endereço e credenciais fictícias no log deu 0. Os `toString()` de `ClienteDetalheResponse`, `ClienteListResponse` e do builder de `Cliente` mostram só o id ou texto fixo, com teste (achado B1 da política, fechado).
* Retenção de log: hoje só na saída padrão do contêiner, sem persistência. Proposta de no máximo 90 dias quando houver coletor (política, seção 7; pendência P7 da política).
* gitleaks nos commits da F44 ainda fora da `main`: sem vazamento.
* Conferido de novo em 2026-11-25 (F45) na API real da `main` `00f3236`, com dado fictício: em 79 linhas de log, 0 ocorrência de nome, telefone (cru, com máscara e em trecho), email, endereço, placa, CPF mascarado, senha, `JWT_SECRET`, token e `Duplicate entry`. Uma ocorrência do número `12345678900`, que veio do id digitado no caminho de um 404 (`clientes.detalhar.naoEncontrado`), não do CPF gravado (VG-07, risco a aceitar).
* Conferido de novo em 2026-11-30 (F45, rodada 4) na API real da `main` `4eb0e13`, depois da refatoração da paginação: em 82 linhas de log, o mesmo resultado de 2026-11-25. O decoder segue aceitando token de usuário desativado, de `sub` inexistente e de outro `iss` (P20). gitleaks em todas as refs (615 commits): sem vazamento. Detalhe na seção 12 da auditoria da F45.

## Decisões pendentes (controladora / pessoa)

* P1: aprovar base legal e prazos propostos para `clientes` e `veiculos` (e o prazo de 1 ano para cliente sem OS). Prazo 2026-12-04 (F45).
* P2: rotina de anonimização (usuário desligado após 90 dias; cliente após o prazo). Hoje não existe. Precisa existir antes de a F03a gravar o primeiro cliente real. Prazo 2026-12-04 (F45).
* P3: canal para o titular pedir acesso, correção ou eliminação (art. 18) e quem responde (encarregado, art. 41). Prazo 2026-12-04 (F45).
* P4: aviso de privacidade ao cliente da oficina no momento do cadastro (art. 9º). Conteúdo mínimo na seção 7 da política; vai no balcão, porque o app é usado pelo funcionário. Bloqueia o primeiro cadastro real, não a F03c (só API). Prazo 2026-12-04 (F45).
* P9 a P19 da política: CPF obrigatório ou opcional; índice único de CPF (decidido na revisão 4: entra na F03c, falta o aceite do ADR-020); regra de troca de dono de veículo na F04 (fechada na revisão 5: `cliente_id` imutável); conduta de recadastro do titular anonimizado em parte; veículo vendido com o dono antigo ativo (P13); limite do marcador `ANON<id>` (P14); bloqueio de veículo de cliente anonimizado e, na revisão 6, da edição de cliente anonimizado (P15); aceite do email único no POST e no PUT (P16); na revisão 8, V7 em cópia de dados reais só com contagem (P17), donos de P13 a P15 (P18) e correção do PRD da F04 que lista placas (P19).
* P5: orientação no app para não digitar dado pessoal em `motivo` e em outros campos de texto livre.
* P9 (CPF opcional ou obrigatório): parecer do VIGIA, opcional; hoje a API exige. Prazo 2026-12-02 (F45).
* P20 da política (F45): token de usuário desativado, de `sub` inexistente ou de outro `iss` aceito até expirar. Card F-API-9, prazo 2026-12-04. Até lá, desligar funcionário inclui trocar o `JWT_SECRET`.
* P20 (2026-11-27, F14): aprovar a base IX com a LIA de `movimentacoes_estoque.usuario_id`, a retenção de 5 anos contados do fim do exercício e a rotina de expurgo fora da API (ADR-053, regra 8). A rotina não existe; precisa existir antes do primeiro expurgo, não antes da F14. Depende da P2 para o autor desligado deixar de identificar a pessoa. O número P20 colide com o P20 da política da linha acima (F45), gravado em paralelo; a renumeração fica para a próxima revisão da política.
