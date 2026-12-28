# Arquitetura — Mecânica São Jorge (op-002)

Visão de arquitetura da operação e índice de decisões (ADRs). Mantido pelo
CARTOGRAFO. Toda decisão difícil de reverter ou que afeta mais de um componente
vira um ADR em `adr/`, listado na tabela **Decisões** abaixo, atualizada no
mesmo commit.

## Estilo e fronteiras

- **Monorepo** ([[adr/ADR-008-monorepo-com-backend-spring-e-mobile-expo]]):
  `apps/api` (Spring Boot 4.1 / Java 21), `apps/mobile` (Expo), `docs/`.
- **Backend em camadas, pacotes por camada** ([[adr/ADR-001-organizar-pacotes-por-camada]]):
  `entity` → `repository`/`mapper` → `service` (regra de negócio) → `controller`;
  transversais em `config`, `security`, `exception`.
- **Nunca expor entidade na API**: entrada `*Request` (Bean Validation), saída
  `*Response`, mapeamento MapStruct ([[adr/ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes]]).
- **Segurança**: Resource Server JWT HS256 stateless, a própria API emite/valida
  ([[adr/ADR-004-autenticacao-stateless-via-jwt-hs256]]); segredos fora de código
  e log ([[adr/ADR-009-configuracao-por-variavel-de-ambiente-e-segredos-fora-do-codigo]]).
- **Persistência**: MySQL via Flyway (migrations aditivas, sem DROP DATABASE),
  `ddl-auto: validate` ([[adr/ADR-003-versionar-schema-com-flyway-migrations-aditivas]]);
  enum como STRING ([[adr/ADR-006-persistir-enum-de-dominio-como-string]]);
  subtotais de item como coluna gerada ([[adr/ADR-005-subtotais-da-os-como-coluna-gerada-no-banco]]).

Diagramas C4 em `diagrams/` (contexto, contêineres, fluxo de login).
Mapa de navegação entre telas (wireframe F24, todas as telas do app, para
evitar fluxo órfão) em [`diagrams/navegacao-wireframe-f24.md`](diagrams/navegacao-wireframe-f24.md).

## Decisões

| ADR | Título | Status | Data |
|---|---|---|---|
| [ADR-001](adr/ADR-001-organizar-pacotes-por-camada.md) | Organizar o backend em pacotes por camada | Aceito | 2026-11-07 |
| [ADR-002](adr/ADR-002-documentar-api-com-springdoc-openapi.md) | Documentar a API com springdoc-openapi, não com Springfox | Aceito | 2026-11-07 |
| [ADR-003](adr/ADR-003-versionar-schema-com-flyway-migrations-aditivas.md) | Versionar o schema com Flyway e nunca reescrever migration aplicada | Aceito | 2026-11-07 |
| [ADR-004](adr/ADR-004-autenticacao-stateless-via-jwt-hs256.md) | Autenticação stateless via JWT HS256 com oauth2-resource-server | Aceito | 2026-11-07 |
| [ADR-005](adr/ADR-005-subtotais-da-os-como-coluna-gerada-no-banco.md) | Subtotais das junções da OS como coluna gerada no banco | Aceito | 2026-11-07 |
| [ADR-006](adr/ADR-006-persistir-enum-de-dominio-como-string.md) | Persistir enum de domínio como STRING | Aceito | 2026-11-07 |
| [ADR-007](adr/ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes.md) | Não expor entidade na API: DTO + MapStruct e convenção de nomes | Aceito | 2026-11-07 |
| [ADR-008](adr/ADR-008-monorepo-com-backend-spring-e-mobile-expo.md) | Monorepo com backend Spring e mobile Expo | Aceito | 2026-11-07 |
| [ADR-009](adr/ADR-009-configuracao-por-variavel-de-ambiente-e-segredos-fora-do-codigo.md) | Configuração por variável de ambiente e segredos fora do código | Aceito | 2026-11-07 |
| [ADR-010](adr/ADR-010-testes-de-integracao-com-testcontainers.md) | Testes de integração com Testcontainers rodando as migrations do zero | Aceito | 2026-11-07 |
| [ADR-011](adr/ADR-011-handler-global-de-erro-e-mapeamento-de-status.md) | Handler global de erro: formato único e mapeamento de status HTTP | Aceito | 2026-11-07 |
| [ADR-012](adr/ADR-012-remover-template-generico-do-backend.md) | Remover o template genérico do backend em vez de adaptá-lo | Aceito | 2026-11-12 |
| [ADR-013](adr/ADR-013-adotar-migrations-flyway-como-fonte-unica-de-verdade-do-schema.md) | Adotar as migrations Flyway como fonte única de verdade do schema | Aceito | 2026-11-12 |
| [ADR-014](adr/ADR-014-adotar-referencia-figma-como-nova-identidade-visual.md) | Adotar o visual do Figma de referência como nova identidade visual do app (aceito na F41: referência FPdB8, cor ajustada para AA, classes de divergência e tabela token Figma × código) | Aceito | 2026-11-16 |
| [ADR-015](adr/ADR-015-separar-rota-tela-e-estilo-no-app-mobile.md) | Separar rota, tela e estilo no app mobile (`app/` só roteia, estilo em `*.styles.ts`) | Proposto | 2026-11-13 |
| [ADR-016](adr/ADR-016-fixar-jdk-21-no-build-com-enforcer-e-maven-wrapper.md) | Fixar o JDK 21 no build da API com maven-enforcer-plugin e Maven Wrapper | Proposto | 2026-11-14 |
| [ADR-017](adr/ADR-017-padronizar-listagem-com-busca-e-paginacao.md) | Padronizar a listagem com busca: termo literal, collation ai_ci fixada por migration e página própria | Aceito (2026-11-27) | 2026-11-14 |
| [ADR-018](adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md) | Guardar CPF e endereço do cliente como colunas opcionais, com endereço em campo único (V4 da F03b) | Proposto | 2026-11-17 |
| [ADR-019](adr/ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md) | Mapear recurso de domínio não encontrado para 404 com exceção dedicada no handler global | Proposto | 2026-11-17 |
| [ADR-020](adr/ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md) | Garantir CPF único com índice no banco e traduzir a violação para 409 no service (F03c; momento de ligar depende de D2/P10) | Proposto | 2026-11-17 |
| [ADR-021](adr/ADR-021-compartilhar-dto-de-entrada-clienterequest-entre-criar-e-editar.md) | Compartilhar um único DTO de entrada `ClienteRequest` entre criar (F09) e editar (F10) | Proposto | 2026-11-17 |
| [ADR-022](adr/ADR-022-normalizar-placa-no-dto-e-garantir-unicidade-pelo-indice-uk-veiculos-placa-da-v7.md) | Normalizar a placa no DTO e garantir unicidade pelo índice `uk_veiculos_placa` da V7 com 409 no ponto único de gravação (F04) | Proposto | 2026-11-19 |
| [ADR-023](adr/ADR-023-reportar-erros-de-campo-com-campo-e-chave-i18n-so-na-validacao-de-veiculo.md) | Reportar erro de campo com campo e chave i18n, só no 400 de validação e no 409 de placa do veículo (F04) | Proposto | 2026-11-19 |
| [ADR-024](adr/ADR-024-vincular-veiculo-ao-cliente-pela-rota-de-criacao-com-dono-imutavel-e-put-total.md) | Vincular o veículo ao cliente pela rota de criação, com dono imutável e edição por PUT total (F04) | Proposto | 2026-11-19 |
| [ADR-025](adr/ADR-025-devolver-historico-de-os-sempre-presente-e-vazio-ate-a-sprint-04.md) | Devolver `historicoOs` sempre presente no detalhe do veículo e vazio até a Sprint 04 (F04) | Proposto | 2026-11-19 |
| [ADR-026](adr/ADR-026-garantir-email-unico-por-indice-na-v8-com-409-no-ponto-unico-de-gravacao.md) | Garantir email único com o índice `uk_clientes_email` na V8 e 409 no ponto único de gravação (F03d; depende da P16) | Proposto | 2026-11-18 |
| [ADR-027](adr/ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) | Responder 409 a deadlock e espera de lock na gravação, sem nova tentativa (F03d, U6) | Proposto | 2026-11-18 |
| [ADR-028](adr/ADR-028-rejeitar-ano-nao-inteiro-com-desserializador-no-campo-e-chave-por-lista-fixa.md) | Rejeitar `ano` não inteiro com desserializador próprio no campo e reportar o campo por lista fixa no handler (F04, D3) | Proposto | 2026-11-19 |
| [ADR-029](adr/ADR-029-navegar-clientes-e-veiculos-em-stack-aninhado-na-aba-clientes.md) | Navegar Clientes e Veículos num Stack aninhado na aba Clientes, com rota que carrega só id (F35) | Proposto | 2026-11-19 |
| [ADR-030](adr/ADR-030-contratar-servico-e-hooks-de-clientes-e-veiculos-sobre-fetch-com-estado-discriminado.md) | Contratar serviço e hooks de Clientes e Veículos sobre `fetch`, com erro tipado e estado de tela discriminado (F35) | Proposto | 2026-11-19 |
| [ADR-031](adr/ADR-031-buscar-clientes-apos-pausa-de-400-ms-com-hook-proprio-e-cancelamento.md) | Buscar clientes depois de uma pausa de 400 ms, com hook próprio e cancelamento da busca anterior (F35) | Proposto | 2026-11-19 |
| [ADR-032](adr/ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md) | Reaproveitar o contrato de listagem do ADR-017 em serviços e peças, com a paginação extraída para `service.Paginacao` (F05a, F17) | Aceito (2026-11-27) | 2026-11-23 |
| [ADR-033](adr/ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md) | Acrescentar `servicos.nome` por migration aditiva V9 com preenchimento provisório, sem tocar nas colunas geradas da OS (F05a) | Aceito (2026-11-27) | 2026-11-23 |
| [ADR-034](adr/ADR-034-listar-pecas-com-busca-em-nome-ou-codigo-sem-filtro-de-ativo-e-sem-custo.md) | Listar peças em `GET /api/v1/pecas` com busca em nome ou código, sem filtro de ativo e sem custo na resposta (F17) | Proposto | 2026-11-23 |
| [ADR-035](adr/ADR-035-calcular-estoque-baixo-no-service-a-cada-leitura-sem-persistir.md) | Calcular `estoqueBaixo` no service a cada leitura (`quantidadeEstoque <= estoqueMinimo`), sem persistir (F17) | Proposto | 2026-11-23 |
| [ADR-036](adr/ADR-036-acrescentar-pecas-nome-por-v10-e-fixar-collation-ai-ci-em-toda-a-tabela.md) | Acrescentar `pecas.nome` pela migration aditiva V10 e fixar a collation `utf8mb4_0900_ai_ci` em toda a tabela, incluindo `codigo` (F17) | Proposto | 2026-11-23 |
| [ADR-037](adr/ADR-037-listar-ordens-de-servico-com-filtro-de-status-e-busca-por-nome-do-cliente-ou-placa-com-join-fetch.md) | Listar ordens de serviço com filtro de status e busca por nome do cliente ou placa, em uma consulta com `join fetch` (F06a) | Proposto (revisão 1, 2026-12-23) | 2026-11-24 |
| [ADR-038](adr/ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md) | Criar `data_abertura` e `data_previsao_entrega` da OS pela migration aditiva V11 da F06a, tirando as duas da F18 | Proposto (revisão 1, 2026-12-23) | 2026-11-24 |
| [ADR-039](adr/ADR-039-representar-data-e-hora-na-api-como-instant-utc-com-fuso-da-conexao-fixado.md) | Representar data e hora na API como `Instant` em UTC (`Z`) e fixar o fuso da conexão JDBC em UTC (F06a, transversal) | Proposto (revisão 1, 2026-12-23) | 2026-11-24 |
| [ADR-040](adr/ADR-040-adotar-contrato-unico-de-paginacao-das-listagens.md) | Adotar um contrato único de paginação nas listagens: `page` base 0, `size` 20 até 100 e envelope `PaginaResponse` (F17, transversal) | Proposto | 2026-11-24 |
| [ADR-041](adr/ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) | Acrescentar `codigo` estável ao corpo de erro do handler global, com catálogo fechado no enum `CodigoErro` (F05a e fatias do Catálogo) | Aceito (2026-11-27) | 2026-11-25 |
| [ADR-042](adr/ADR-042-comparar-nome-de-servico-pela-collation-ai-ci-com-aparo-das-pontas-na-escrita-e-na-busca.md) | Comparar nome de serviço pela collation `utf8mb4_0900_ai_ci`, com aparo das pontas na escrita e na busca e `CHECK` de pontas na V9 (F05a, F11, F12) | Aceito (2026-11-27) | 2026-11-26 |
| [ADR-043](adr/ADR-043-compartilhar-o-contrato-de-listagem-do-catalogo-entre-servicos-e-pecas-e-integrar-a-f17-sobre-a-f05a.md) | Compartilhar o contrato de listagem do Catálogo entre `/servicos` e `/pecas` pelo mesmo código, com a F17 integrada sobre a ponta da F05a (F17) | Proposto | 2026-11-26 |
| [ADR-044](adr/ADR-044-repartir-as-mudancas-de-schema-de-pecas-por-feature-dona-e-confirmar-a-versao-flyway-no-rebase.md) | Repartir as mudanças de schema de `pecas` por feature dona, com a V10 da F17 restrita a `nome` e a versão Flyway confirmada no rebase antes do merge (F17, F14, F16) | Proposto | 2026-11-26 |
| [ADR-045](adr/ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md) | Reservar as versões Flyway do Catálogo por trilha, com `movimentacoes_estoque` criada pela F14 e o usuário guardado só por referência (F05a, F11, F14 a F17) | Proposto | 2026-11-27 |
| [ADR-046](adr/ADR-046-limitar-espera-por-conexao-com-o-banco-a-3-s-no-pool-hikaricp.md) | Limitar a espera por conexão com o banco a 3 s no pool HikariCP (F05a, transversal) | Proposto | 2026-11-27 |
| [ADR-047](adr/ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md) | Serializar toda escrita em `pecas` com lock pessimista na linha da peça e limitar a espera de lock a 3 s (F14, F15, F16, baixa da OS na Sprint 04); revisto em 2026-12-22: lock pessimista reafirmado contra `@Version`, `sessionVariables` ainda não aplicado | Proposto | 2026-11-27 (revisto 2026-12-22) |
| [ADR-048](adr/ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) | Garantir nome de serviço único entre ativos e inativos com o índice `uk_servicos_nome` sobre a collation `utf8mb4_0900_ai_ci` e 409 no ponto único de gravação, com o `CHECK` de pontas do ADR-042 na mesma migration V12 (F11) | Aceito (2026-11-27) | 2026-11-27 |
| [ADR-049](adr/ADR-049-garantir-codigo-de-peca-unico-sem-caixa-e-sem-espaco-nas-pontas-com-uq-pecas-codigo-e-409-no-ponto-unico-de-gravacao.md) | Garantir código de peça único sem diferenciar caixa nem espaço nas pontas, com o índice `uq_pecas_codigo` da V2, aparo no DTO, `CHECK` de pontas e 409 no ponto único de gravação (F14) | Proposto | 2026-11-27 |
| [ADR-050](adr/ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md) | Criar peça e a `ENTRADA` de estoque inicial numa transação única, pelo `MovimentacaoEstoqueService.registrar` que a F16 reaproveita (F14, F16) | Proposto | 2026-11-27 |
| [ADR-051](adr/ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md) | Padronizar o 400 e o 409 das escritas com um erro por campo em `erros[]`, código estável e tipo JSON estrito (sem coerção de escalares) no Jackson (F11, F12, F14, transversal) | Proposto | 2026-11-27 |
| [ADR-052](adr/ADR-052-contar-o-tamanho-de-texto-da-api-em-unidades-utf-16.md) | Contar o tamanho de texto da API em unidades UTF-16, igual ao `maxLength` do app (F11, F36, transversal) | Proposto | 2026-11-27 |
| [ADR-053](adr/ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md) | Registrar a movimentação de estoque como linha imutável com delta com sinal, `quantidade_anterior` e `quantidade_posterior`, `tipo` exato em maiúsculas e correção só por `AJUSTE` (F14, F16; substitui o modelo de movimentação do ADR-050); revisto em 2026-12-22: saldos pela V14 da PR #88 com backfill, risco do ano 2038 | Proposto | 2026-11-27 (revisto 2026-12-22) |
| [ADR-054](adr/ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md) | Identificar o campo no 400 de tipo errado da criação de peça com desserializador estrito que devolve nulo para o Bean Validation (F14, F15, F16; substitui a regra 2 do ADR-051 do ramo da F11 nesses DTOs) | Proposto | 2026-11-27 |
| [ADR-055](adr/ADR-055-fechar-o-contrato-de-erro-das-escritas-do-catalogo-com-campo-e-chave-em-todo-400.md) | Fechar o contrato de erro das escritas do Catálogo com `campo` e `chave` em todo 400 de entrada, inclusive campo não editável (`naoEditavel`) e tipo fora do enum, e com códigos de domínio para 404 e saldo insuficiente (F05a, F12, F15, F16; estende o ADR-054 a todo o Catálogo) | Proposto | 2026-12-22 |
| [ADR-056](adr/ADR-056-iniciar-o-front-de-cada-modulo-so-depois-de-prototipo-de-alta-fidelidade-aprovado-com-versao-nomeada-no-figma.md) | Iniciar o front de cada módulo só depois de protótipo de alta fidelidade aprovado pela pessoa dona do produto, com data e versão nomeada do Figma registradas em `docs/design/figma.md`, exceção registrada e reaprovação dos frames alterados (F25 a F28, F34 a F36, F39, F41, F45; complementa o ADR-014; substitui a citação "ADR-007 do briefing") | Proposto | 2026-12-22 |
| [ADR-057](adr/ADR-057-manter-na-edicao-de-servico-a-unicidade-de-nome-entre-ativos-e-inativos-do-adr-048.md) | Manter na edição de serviço a unicidade de nome entre ativos e inativos do ADR-048, com 409 `SERVICO_NOME_DUPLICADO`, em vez da regra "só ativos" do card da F12 (F12; aplica o ADR-042 e o ADR-048 sem mudá-los) | Aceito | 2026-12-23 |
| [ADR-058](adr/ADR-058-recusar-no-jwtdecoder-token-de-usuario-inativo-ou-inexistente.md) | Recusar no `JwtDecoder`, com 401, token de usuário inativo ou inexistente, com consulta por chave primária a cada requisição (F06a, critério 10; vale para toda rota protegida; complementa o ADR-004; o emissor fica no card F-API-9) | Proposto | 2026-12-23 |
| [ADR-059](adr/ADR-059-fixar-o-contrato-de-detalhe-itens-e-desconto-da-os-com-valor-congelado-do-catalogo.md) | Fixar o contrato de detalhe, itens e desconto da OS com valor congelado do catálogo e detalhe completo como resposta das escritas (F19; bloqueia F20, F21 e F42) | Proposto | 2026-12-24 |
| [ADR-060](adr/ADR-060-serializar-as-escritas-da-os-com-lock-na-os-antes-da-peca-e-recalcular-o-total-na-mesma-transacao.md) | Serializar as escritas da OS com lock na linha da OS antes da peça e recalcular o total na mesma transação da baixa de estoque (F19, F20, F21; complementa o ADR-047) | Proposto | 2026-12-24 |
| [ADR-061](adr/ADR-061-validar-as-transicoes-de-status-da-os-num-mapa-unico-no-service-usado-pelo-patch-e-pelo-get.md) | Validar as transições de status da OS num mapa único no service, usado pelo PATCH e pelo GET, com 422 `OS_TRANSICAO_INVALIDA` (F20; bloqueia F21 e a tela de status) | Proposto | 2026-12-24 |
| [ADR-062](adr/ADR-062-devolver-as-pecas-no-cancelamento-da-os-com-um-ajuste-por-peca-na-mesma-transacao-sob-o-lock-da-os.md) | Devolver as peças no cancelamento da OS com um `AJUSTE` por peça, na mesma transação e sob o lock da OS, sem devolução em dobro (F20; aplica o ADR-047, o ADR-053 e o ADR-060) | Proposto | 2026-12-24 |
| [ADR-063](adr/ADR-063-gravar-data-fechamento-da-os-ao-entrar-em-entregue-ou-cancelada.md) | Gravar `data_fechamento` da OS ao entrar em `ENTREGUE` ou `CANCELADA`, por migration aditiva (F20; responde ao T10 do ADR-061; nada é implementado antes do aceite) | Proposto | 2026-12-24 |
| [ADR-064](adr/ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md) | Gravar pagamento e lançamento financeiro numa transação única, com o `FinanceiroService` como ponto único de escrita em `financeiro` (F22; vale para F23, F31 e F32) | Aceito | 2026-12-24 |
| [ADR-065](adr/ADR-065-serializar-pagamentos-da-parcela-com-lock-pessimista-na-linha-da-parcela.md) | Serializar os pagamentos da parcela com lock pessimista na linha da parcela, como primeira consulta da transação (F22; mesmo mecanismo do ADR-047 e do ADR-060) | Aceito | 2026-12-24 |
| [ADR-066](adr/ADR-066-guardar-o-lancamento-manual-em-financeiro-com-vinculos-opcionais-e-descricao-obrigatoria-sem-pagamento.md) | Guardar o lançamento manual em `financeiro`, com vínculos opcionais e descrição obrigatória quando não há pagamento; a entidade continua `Financeiro` (F32; vale para F22, F23, F31 e F43; complementa o ADR-064) | Proposto | 2026-12-24 |
| [ADR-067](adr/ADR-067-nomear-campos-do-json-em-camelcase-com-o-nome-completo-da-entidade-mais-id.md) | Nomear campos do JSON em camelCase, com o nome completo da entidade mais `Id`: `ordemServicoId`, `pagamentoId`, `lancamentoId` (F32; vale para toda rota nova; complementa o ADR-007) | Proposto | 2026-12-24 |

**Números 066 e 067 (2026-12-24, F32).** Conferido com `git log --all`: o maior número em qualquer ramo era 065. O 064 e o 065 estão no ramo da F22 e entram neste índice com ela.

**Números 064 e 065 (2026-12-24, F22).** Conferido com `git log --all`: o maior número em qualquer ramo era 063.

**Números 061, 062 e 063 (2026-12-24, F20).** Conferido com `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 060 antes do 061. O 063 foi conferido no mesmo dia e estava livre. O 061 e o 062 foram revistos no mesmo dia, ainda propostos.

**Números 059 e 060 (2026-12-24, F19).** Conferido com `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 058.

**Número 058 (2026-12-23, F06a).** Conferido com `git log --all -- docs/architecture/adr/`: nenhum ramo usava 058 nem 059.

ADR-014 foi trazido de `docs/f39-wireframe-redesenho` (`18efb4e`) pela branch `docs/f41-adr014-referencia-aprovada`, aceito em 2026-11-16 na F41 e levado à `main` pela #16. O ADR-016 chega com a #14 (a F44 usa o número 016; o ADR-012 é a remoção do template, da F38). O ADR-015 entra pela branch `integracao/f40-i2-sobre-pr10`, com a estrutura reaplicada sobre o mobile da `main`.

**Lacuna de numeração fechada (2026-11-19, F04).** O código e o `docs/api/veiculos.md` da F04 já citavam o ADR-022 (placa), o ADR-023 (`erros[]`), o ADR-024 (vínculo e PUT total) e o ADR-025 (`historicoOs`), sem arquivo em nenhuma branch (conferido por `git log --all` em 2026-11-18 e 2026-11-19). A branch `docs/f04-cartografo-adrs` materializa os quatro com os números que o código cita, e a decisão D3 do PRD F04 rev 2 entra como ADR-028, o próximo número livre (a F03d usa 026 e 027). Todos estão `Proposto`: a implementação dos ajustes N1 a N4 da F04 só começa com o aceite formal da pessoa dona do produto.

**Numeração 051 a 054 (2026-11-27, F14).** O ADR-051 (400 e 409 com um erro por campo e tipo JSON estrito) e o ADR-052 (tamanho de texto em UTF-16) existem só no ramo da F11 (`97b581b`) e não entram neste índice até o merge daquele ramo. Conferido por `git log --all` em 2026-11-27: o maior número em qualquer ramo era 052, por isso a F14 usa 053 e 054.

Os ADR-029 a ADR-031 (F35) foram numerados depois de conferir os nomes de ADR no histórico de todos os ramos locais em 2026-11-19.

Os ADR-037 a ADR-039 (F06a) dependem da placa normalizada pela V7 da F04, já na `main`. ADR-041 e ADR-042 estão no ramo `docs/f05a-cartografo-adr042-comparacao-nome` (F05a) e entram nesta tabela no merge do seu ramo; a numeração está reservada (conferido em 2026-11-26 no histórico de todos os ramos: o maior número é 044). O ADR-040 consolida o contrato de página que o ADR-017 e o ADR-032 já fixaram, sem mudá-lo. O ADR-043 junta o contrato de listagem do Catálogo (C1 a C8) e fixa a ordem de integração F05a, F17 e F06a. O ADR-044 reparte o schema de `pecas` por feature dona e fixa a regra de número Flyway (seção "Reserva de versões Flyway").

O ADR-043 junta o contrato de listagem do Catálogo (C1 a C8) e fixa a ordem de integração F05a, F17 e F06a. O ADR-044 reparte o schema de `pecas` por feature dona e fixa a regra de número Flyway (seção "Reserva de versões Flyway").

**Números ADR-041 a ADR-043 da F45 (2026-11-25), corrigido em 2026-11-27 (F11).** A rodada 1 da F45 propôs três ADRs (vínculo do D-C, máscara de CPF na tela e limite de tamanho das capturas) que nunca foram gravados, e a nota da F45 (699268f) reservou os números 041 a 043 como "não usados". No mesmo dia, sem ver essa nota, a F05a gravou o ADR-041 (3739e87, 2026-11-25) e depois o ADR-042 (d0f6737); a F17 gravou o ADR-043 e o ADR-044 (7031f00, 2026-11-26). Como nenhum arquivo da F45 leva esses números e o código da F11 já cita o ADR-041 (`CodigoErro`), os números ficam com os arquivos da F05a e da F17: renumerar quebraria referências em código e em quatro ramos, sem ganho. Os três ADRs da F45 continuam retirados. Regra que segue valendo: o próximo número livre é conferido com `git log --all -- docs/architecture/adr/` antes de cada ADR novo.

Os ADR-043 e ADR-044 (F17) entraram na `main` pelo #68.

Os ADR-049 e ADR-050 (F14, 2026-11-27) foram numerados depois de conferir `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 048. Os dois saem numa só migration da F14, V13 provisória, porque a implementação da F11 (fc27159) já usa a V12. Ela leva também o `CHECK` de pontas de `pecas.nome`, que o ADR-044 previa na V10 e a V10 da `main` não tem (ADR-003 proíbe reescrevê-la).

Os ADR-045 e ADR-046 (F05a, 2026-11-27) foram numerados depois de conferir `git log --all` em todos os ramos: o maior número era 044. O ADR-045 cita o ADR-040, o ADR-043 e o ADR-044, e substitui uma linha da tabela de donos do ADR-044 (`movimentacoes_estoque` sai da F16 e vai para a F14).

O ADR-047 (2026-11-27) foi numerado com o maior número em qualquer ramo igual a 046. O ADR-048 (F11, 2026-11-27), com o maior igual a 047. O ADR-048 aplica a regra 5 do ADR-042 (unicidade) e leva para a migration da F11 o `CHECK` de pontas que o ADR-042 punha na V9, porque a V9 da `main` (#53) entrou sem ele e não pode ser reescrita (ADR-003).

Os ADR-051 e ADR-052 (F11, 2026-11-27) foram numerados depois de conferir `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 050 (F14). Respondem à revisão humana de 27/11 (22:23) da F11: coerção de escalares no Jackson e um erro por campo (ADR-051) e a contagem de tamanho com emoji, achado A4 (ADR-052). Os dois complementam o ADR-011, o ADR-023 e o ADR-041 sem mudá-los.

O ADR-055 (F05a, 2026-12-22) foi numerado depois de conferir `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 054. Responde à revisão humana de 22/12 (D10, D11 e critério 19). Na mesma rodada, o ADR-040, ainda proposto, ganhou a seção "Aplicação ao Catálogo", sem mudar o contrato de página.

O ADR-057 (F12, 2026-12-23) foi numerado depois de conferir `git log --all -- docs/architecture/adr/`: o maior número em qualquer ramo era 056. Ele não decide de novo collation nem normalização (ADR-042 e ADR-048, aceitos); registra o conflito entre o card da F12 ("só ativos", `SERVICO_NOME_EM_USO`) e o ADR-048 aceito ("todos", `SERVICO_NOME_DUPLICADO`), recomenda manter o ADR-048 e lista a reescrita do card para a BUSSOLA. A pessoa dona do produto escolheu manter o ADR-048 (A) em 2026-12-23, e o ADR está `Aceito`.

## Ordem de integração dos ADR-041 a 052 na main

Definida em 2026-11-27 (F11, CARTOGRAFO), a pedido da revisão humana de 27/11 (22:23). Cada PR sai da `main` do momento e é rebaseado antes do merge; nenhum ramo é mergeado com a pilha antiga de documentação (`docs/f11-cartografo-adr048-unicidade-nome-servico`, base 00f3236), que está defasada, apagaria arquivos da F17 e da F06a e reescreve a V9 já aplicada (7436ad6), o que o ADR-003 proíbe.

```mermaid
flowchart LR
  M[main 4eb0e13<br/>V9 V10 V11] --> P1[PR 1 docs<br/>ADR-017 032 033 041 042 aceitos<br/>045 046 047 propostos<br/>048 aceito, 051 052 propostos]
  P1 --> P2[PR 2 F11 código<br/>V12 servicos<br/>ADR-048, 051, 052]
  P2 --> P3[PR 3 F14<br/>ADR-049 050 + código<br/>V13 pecas e movimentacoes]
  M --> F17[ramos da F17<br/>ADR-043 044]
  F17 -.qualquer ordem.-> P2
```

| Ordem | PR | Ramo | Conteúdo | Pré-condição |
|---|---|---|---|---|
| 1 | Documentação | `docs/f11-cartografo-adr048-aceite-e-integracao` | ADR-017, 032 e 033 com o aceite de 27/11; ADR-041 e 042 aceitos; ADR-045, 046 e 047 propostos; ADR-048 aceito; ADR-051 e 052 propostos; este `overview.md` | nenhuma: só documentação |
| 2 | Implementação da F11 | `feat/f11-servicos-criar-main` rebaseado sobre o PR 1 | `CodigoErro` primeiro; depois a migration V12 **no mesmo commit** que a lista de migrations esperada em `ClienteCriarIT` e `VeiculoIT` (hoje separadas em fc27159 e 23aa9e9, o que deixa fc27159 isolado vermelho); depois o `POST`; o ADR-051 (`config.JacksonConfig` e agrupamento por campo no handler) só depois do aceite dele | PR 1 na `main`; aceite do ADR-051 e do ADR-052 para os commits que os implementam |
| 3 | F14 | `docs/f14-cartografo-adr049-050` + implementação | ADR-049 e 050 e a migration V13 | PR 2 na `main` (a V13 pressupõe a V12); se a F14 entrar antes, os números trocam no rebase pela regra 1 do ADR-045 |
| livre | F17 | ramos da F17 | ADR-043 e 044 | não toca `servicos` nem a V12; entra antes ou depois do PR 2 |

Todo commit de cada PR compila e passa os testes sozinho: é o que permite `git bisect` e reverter um commit sem arrastar o vizinho.

## Catálogo: mapa das decisões (F05a, F11, F12, F14 a F17)

Gravado em 2026-11-30 (F05a, CARTOGRAFO), a pedido do comandante: "ADR em MADR cobrindo paginação comum a Serviços e Peças, dona da migration aditiva de `servicos` e `pecas`, collation para busca e unicidade sem caixa e sem acento, e posse da tabela de movimentação".

**Divergência do pedido, registrada: nenhum ADR novo.** As quatro decisões já estão gravadas, com opções comparadas, nos ADRs da tabela abaixo. Um ADR a mais seria a quinta cópia das mesmas regras e quebraria a diretriz "uma decisão por ADR". O ADR-045 já tinha recusado uma quarta cópia da paginação pelo mesmo motivo. Este mapa é só índice e não decide nada. Se alguma linha divergir de um ADR, vale o ADR. Custo de não criar o ADR: quem procura a decisão lê de dois a cinco arquivos. O mapa reduz isso a uma tabela.

| Tema | Regra vigente (resumo) | Onde está decidido | Status em 2026-11-30 | O que falta |
|---|---|---|---|---|
| Paginação comum a serviços, peças e histórico de movimentação | `page` base 0 (`@Min(0)`); `size` de 1 a 100, padrão 20; `size=101` responde **400** e nunca é corrigido em silêncio. Corpo `PaginaResponse` com `itens`, `pagina`, `tamanho`, `totalItens` e `totalPaginas`. **Não existe campo de próxima página**: ela existe quando `pagina + 1 < totalPaginas`. O controller não recebe `Pageable`, que existe só entre `service.Paginacao` e o repository. A ordem é fixa: `nome`, `id` no catálogo e `data_movimento` desc, `id` desc no histórico | ADR-017 e ADR-032 (contrato), ADR-040 (contrato único), ADR-043 (catálogo, ramo da F17), ADR-045 (histórico) | 017 e 032 **aceitos** em 27/11. 040, 043 e 045 **propostos** | Aceite do 040, 043 e 045. Um campo explícito de próxima página (pedido opcional da revisão de 24/11, critério 3) muda o contrato do ADR-017 aceito e exige ADR novo que o substitua. Recomendação: não criar, porque a regra derivada já atende e o app já a usa (`temMais` em `apps/mobile/src/hooks/use-client-list.ts:52`, na `main`) |
| Dona da migration aditiva | Dona é a primeira feature que grava ou lê a coluna. `servicos.nome` é da V9 (F05a) e `pecas.nome` com a collation da tabela é da V10 (F17), as duas na `main`. Unicidade e `CHECK` de pontas de `servicos` ficam na V12 (F11). `CHECK`s de `pecas` e colunas de `movimentacoes_estoque` ficam na V13 (F14). F15 e F16 não têm migration; a F12 tem só a V15 provisória de `CHECK`s recomendada na F05a (2026-12-22). O número definitivo é o maior da `main` + 1, conferido no rebase | ADR-033 (V9), ADR-036 (V10), ADR-044 (regra de número, ramo da F17), ADR-045 (reserva por trilha), ADR-048 (V12), ADR-050 (V13, ramo da F14) | 033 e 048 **aceitos**. 036, 044, 045 e 050 **propostos** | Aceite do 036 (a V10 já entrou na `main` antes dele), 044, 045 e 050. A tabela do ADR-045 dava V12 para a F14 e V13 para a F11, mas a ordem real é a inversa. A regra 1 do próprio ADR-045 cobre a troca e a "Reserva de versões Flyway" abaixo já mostra a ordem real |
| Collation para busca e unicidade sem caixa e sem acento | `utf8mb4_0900_ai_ci` fixada por migration em `clientes` (V3), `servicos.nome` (V9) e `pecas` inteira (V10, inclusive `codigo`). A busca é `LIKE` literal com escape. Como as collations `0900` são `NO PAD`, a unicidade exige aparo das pontas na escrita (`AparoUnicode`) e `CHECK` de pontas no banco. Os índices são `uk_servicos_nome` (V12, ativos e inativos) e `uq_pecas_codigo` (V2, sem mudança, sobre a collation da V10) | ADR-017 (eixo de collation), ADR-036, ADR-042, ADR-048, ADR-049 (ramo da F14) | 017, 042 e 048 **aceitos**. 036 e 049 **propostos** | Aceite do 036 e do 049. A BUSSOLA responde a D-049-1: `ÁBC01` e `ABC01` colidem no código da peça, porque a V10 já está na `main`. Distinguir acento exige uma migration nova com `utf8mb4_0900_as_ci` em `codigo` |
| Posse de `movimentacoes_estoque` | A F14 cria as colunas `quantidade`, `data_movimento` e `usuario_id` na V13 (na `main`, PR #75) e `quantidade_anterior` e `quantidade_posterior` na V14 (PR #88, com backfill pela regra 1a do ADR-053) e grava a `ENTRADA` "Estoque inicial" pelo `MovimentacaoEstoqueService.registrar`, na mesma transação da peça. Esse service é o ponto único de escrita de estoque, e a F16 o reusa: acrescenta os endpoints, `SAIDA` e `AJUSTE`, o lock pessimista e a checagem de saldo, sem migration. O usuário vem do `sub` do JWT e é guardado só como referência | ADR-045, ADR-047 (lock), ADR-050 (transação única), ADR-053 (linha imutável, revisto em 2026-12-22) | Todos **propostos** | Aceite dos quatro. A D3 (estoque inicial gera `ENTRADA`) está com "sim" no PRD rev 3 e precisa da confirmação da pessoa no aceite do ADR-050. A D5 continua aberta. **Conflito aberto:** o ADR-045 registra a retenção do histórico como permanente (premissa 9, D1 fechada em 12/11), e o ADR-053 e a P20 do registro LGPD (ramo da F14) propõem 5 anos com expurgo. A pessoa e o VIGIA decidem antes do aceite do ADR-053, e o ADR perdedor é corrigido enquanto ainda estiver proposto |

```mermaid
flowchart LR
  F05a["F05a GET /servicos<br/>V9 servicos.nome"] --> F11["F11 POST /servicos<br/>V12 uk_servicos_nome"]
  F11 --> F12["F12 PUT /servicos<br/>sem migration"]
  F17["F17 GET /pecas<br/>V10 pecas.nome + collation"] --> F14["F14 POST /pecas<br/>V13 pecas + movimentacoes_estoque<br/>MovimentacaoEstoqueService"]
  F05a -. "service.Paginacao" .-> F17
  F14 --> F15["F15 PUT /pecas<br/>sem migration"]
  F14 --> F16["F16 movimentações<br/>reusa registrar + lock"]
```

### Respostas à revisão humana de 24/11 (F05a), ponto a ponto da observação geral

1. **PRD e critérios 7 a 29 redistribuídos**: estão na `main` (`docs/product/F05a-servicos-listar.md` e `docs/product/F05a-criterios-redistribuidos.md`). As revisões 3 e 4 do PRD estão na PR #64, e a revisão 5 está no ramo `docs/f05a-bussola-prd-rev5`. As três ainda estão fora da `main`.
2. **Aceite dos ADR-017, 032 e 033**: dado pela pessoa em 27/11, às 20:13, e gravado neste ramo-base (PR #73). Na `main` os três ainda aparecem como `Proposto`, até a PR #73 entrar. Este documento não aceita nada em nome da pessoa.
3. **Tarefa 9**: é ponto do CRIVO e do REGENTE (registro de teste), não de arquitetura. O que dá para conferir por `git`: `ServicoServiceTest`, `PaginacaoTest` e `ServicoListagemIT` estão na `main`, e `ServicoFalhaBancoIT` está só no ramo da PR #65. A afirmação de que não havia teste novo não se sustenta. Nada foi executado nesta etapa.
4. **Checkstyle no `verify` e ordem da V9**: no `apps/api/pom.xml` da `main` (4eb0e13), o `maven-checkstyle-plugin` e o `spotless-maven-plugin` têm o comentário "não atrelado ao ciclo de vida padrão" e não têm `<execution>` com fase. Logo, **o Checkstyle não roda no `mvn verify`**, e a PR #65 também não o liga. O que vale como evidência é rodar `mvn checkstyle:check` e `mvn spotless:check` à parte, ou abrir um ADR da ANCORA para ligar os dois ao `verify`. Quanto à V9, a `main` tem V1 a V11 sem lacuna nem número repetido. Os números 5 a 8, que a revisão citou como reservados em outros ramos, já entraram na `main` antes da V9 (V5 e V6 em 0374554, V7 em 1a0a325, V8 em edacc45; V9 em 6568834), e a preocupação da ordem da V9 está encerrada.


> Nota de materialização: a F00 referenciou ADR-004/006/010/011 em código mas
> não gravou os arquivos (ver `README.md`). Esta entrega da F02 materializa todo
> o conjunto, mantendo os números que o código já cita, e backfilla as decisões
> da F00 (008, 009, 010) para deixar a numeração íntegra e sem referência pendente.

## Modelo de dados (12 entidades)

Convenção ([[adr/ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes]]):
tabela plural snake_case, PK `id` (`BIGINT UNSIGNED AUTO_INCREMENT`), FK
`<singular>_id`, entidade no singular em `entity`.

**Fonte de verdade**: o schema é o que as migrations Flyway criam
([[adr/ADR-013-adotar-migrations-flyway-como-fonte-unica-de-verdade-do-schema]]).
**Divergência registrada**: o script de referência (`docs/script.sql`, local e
fora do git desde `a1d2ddb`, originado do `BD/script.sql` do repo irmão) usa PascalCase e
PK `<tabela>_id` (ex.: `Clientes.cliente_id`). A casa segue o padrão já aplicado
pela F00 (`usuarios`, PK `id`, snake_case). O script é referência de **estrutura**
(colunas, FKs, geradas, enums), não de nomenclatura.

| Entidade | Tabela | Migration | Observações |
|---|---|---|---|
| Usuario | `usuarios` | V1 (F00) | PK `id`; `perfil` VARCHAR+CHECK (enum STRING); `created_at`/`updated_at` |
| Cliente | `clientes` | V2 (+ V3 na F03a; + V4 na F03b, aplicada no ramo `feat/f03b-clientes-detalhe`; + V5 e V6 na F03c, aplicadas no ramo `feat/f03c-clientes-criar`) | nome, telefone, email, created_at; `cpf` e `endereco` opcionais pela V4 ([ADR-018](adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md)); collation `utf8mb4_0900_ai_ci` fixada pela V3 ([ADR-017](adr/ADR-017-padronizar-listagem-com-busca-e-paginacao.md)); `CHECK` de telefone pela V5 da F03c; `UNIQUE` em `cpf` numa V6 ([ADR-020](adr/ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md)), quando D2/P10 decidir o momento |
| Veiculo | `veiculos` | V2 | FK `cliente_id`; placa, modelo, marca, ano, cor, quilometragem |
| Servico | `servicos` | V2 + V9 (F05a, escrita e provada pelo `ServicoNomeMigrationIT`, conforme [ADR-033](adr/ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md), na `main`) + V12 (F11, [ADR-048](adr/ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md), no ramo da F11) | `nome` pela V9 (`VARCHAR(150) NOT NULL`, `CHECK` de preenchimento, collation `utf8mb4_0900_ai_ci`); `CHECK` de pontas e `UNIQUE uk_servicos_nome` pela V12; valor_padrao_mao_obra, tempo_estimado_horas, ativo |
| Peca | `pecas` | V2 (+ V10 na F17, + V13 provisória na F14) | `nome` pela V10 (ADR-036, ADR-044); `codigo` UNIQUE (`uq_pecas_codigo`, sem diferenciar caixa e acento pela collation da V10); custo, preco_venda; `quantidade_estoque` e `estoque_minimo` **inteiros** (`INT`, decisão M do [ADR-045](adr/ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md)); ativo. **`estoqueBaixo` calculado no service, nunca persistido** (ADR-035). Modelo completo no ADR-045 |
| OrdemServico | `ordens_servico` | V2 | FK `cliente_id`, `veiculo_id`; `status` VARCHAR (enum); subtotais/desconto/valor_total **recalculados no service** (colunas comuns) |
| OrdemServicoServico | `ordens_servico_servicos` | V2 | FK `ordem_id`, `servico_id`; valor_cobrado, quantidade; **subtotal = coluna gerada** |
| OrdemServicoPeca | `ordens_servico_pecas` | V2 | FK `ordem_id`, `peca_id`; valor_unitario_cobrado, quantidade; **subtotal = coluna gerada** |
| MovimentacaoEstoque | `movimentacoes_estoque` | V2 + V13 (na `main`) + V14 (PR #88) | FK `peca_id`, `ordem_id?`; `tipo` VARCHAR (enum ENTRADA/SAIDA/AJUSTE, `ck_mov_tipo_exato` pela V14), motivo (`NOT NULL` pela V13); pela V13: `quantidade INT` (delta com sinal), `data_movimento`, `usuario_id` ([ADR-045](adr/ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md)); pela V14: `quantidade_anterior`, `quantidade_posterior`. Linha imutável ([ADR-053](adr/ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md)); escrita sob lock da peça ([ADR-047](adr/ADR-047-serializar-escrita-em-pecas-com-lock-pessimista-e-espera-de-lock-de-3-s.md)) |
| Parcela | `parcelas` | V2 | FK `ordem_id`; numero/total_parcelas, valor_previsto, data_vencimento. **Status calculado em runtime** (não é coluna) |
| Pagamento | `pagamentos` | V2 + V17 (F22) | FK `parcela_id`; valor, `forma_pagamento` VARCHAR (enum); pela V17: `data_pagamento DATE`. Linha imutável; escrita sob lock da parcela ([ADR-065](adr/ADR-065-serializar-pagamentos-da-parcela-com-lock-pessimista-na-linha-da-parcela.md)) |
| Financeiro | `financeiro` | V2 + V17 (F22) + V18 (F23) + V19 (F31) | `descricao VARCHAR(255)?` pela V18; índice `idx_financeiro_data` pela V19; `tipo` VARCHAR (enum ENTRADA/SAIDA); FK `ordem_id?`, `pagamento_id?` (origem do lançamento, único pela V17); pela V17: `valor`, `data_movimento DATE`. Escrita só pelo `FinanceiroService` ([ADR-064](adr/ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md)) |

Enums (todos `@Enumerated(EnumType.STRING)` + VARCHAR):
`Perfil` (ADMIN, FUNCIONARIO) · `StatusOS` (ABERTA, EM_ANALISE, AGUARDANDO_PECA, EM_ANDAMENTO,
FINALIZADA, ENTREGUE, CANCELADA; transições no ADR-061) · `FormaPagamento` (DINHEIRO, PIX, CARTAO, BOLETO) ·
`TipoMovimentacao` (ENTRADA, SAIDA, AJUSTE) · `TipoLancamento` (ENTRADA, SAIDA).

Colunas geradas ([[adr/ADR-005-subtotais-da-os-como-coluna-gerada-no-banco]]):
`ordens_servico_servicos.subtotal = GENERATED ALWAYS AS (valor_cobrado * quantidade) STORED`
e `ordens_servico_pecas.subtotal = GENERATED ALWAYS AS (valor_unitario_cobrado * quantidade) STORED`.
Mapear com `@Column(insertable=false, updatable=false)`.

## Reconciliação do schema com o script de referência

Regra ([[adr/ADR-013-adotar-migrations-flyway-como-fonte-unica-de-verdade-do-schema]]):
o schema do sistema é **o que as migrations criam**. `docs/script.sql` é
insumo histórico de requisito: fica local, fora do git desde `a1d2ddb`, e a
versão lida tem `sha256 d75746d0…afd235aa7`. Esta matriz congela o que o
script tem e a V1/V2 não têm. A V2 é **deliberadamente mínima**: cria as 11
tabelas só com o que a F02 precisa para `ddl-auto: validate`. Cada feature
dona fecha a sua linha **no mesmo PR** da migration aditiva (`V3+`,
[[adr/ADR-003-versionar-schema-com-flyway-migrations-aditivas]]). A entidade
JPA só mapeia a coluna depois que a migration que a cria entrar. Conferido
coluna a coluna por CARTOGRAFO em 2026-11-12, lendo os três arquivos SQL.

### Colunas do script ausentes nas migrations

| Tabela | Colunas no script que faltam em V1/V2 | Feature dona |
|---|---|---|
| `clientes` | nenhuma (só nomes divergem, ver abaixo) | n/a |
| `veiculos` | `data_cadastro` — **fechada na F04: não adotada** (nenhuma tela ou regra da F04 usa; coluna nova só quando a feature de histórico pedir). Linha `veiculos.placa` (UNIQUE + CHECK) fechada pela V7 | F04 |
| `servicos` | `nome VARCHAR(150) NOT NULL` — **fechada na F05a pela V9** ([ADR-033](adr/ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md); `ServicoNomeMigrationIT` verde em 2026-11-27). **Conferido em 2026-12-22 (F05a, CARTOGRAFO), lendo V2, V9 e V12 no HEAD `d6e4e7f`: nenhuma coluna nova é necessária para F05a, F11 ou F12.** `valor_padrao_mao_obra` (`NOT NULL`), `tempo_estimado_horas` (`NULL`) e `ativo` vêm da V2, `nome` da V9, `uk_servicos_nome` e o `CHECK` de pontas da V12. Recomendado para a F12, sem coluna nova: `ck_servicos_valor_padrao_mao_obra_positivo CHECK (valor_padrao_mao_obra > 0)` e `ck_servicos_tempo_estimado_horas_positivo CHECK (tempo_estimado_horas > 0)`, com `NULL` ainda aceito em `tempo_estimado_horas` e contagem prévia de linhas que violariam. Isso é defesa em profundidade do `@Positive` dos DTOs; nenhum critério exige. Resta `descricao VARCHAR(255)`, que nenhum critério pede. Sem coluna de versão, `PUT` concorrente de serviço é last-write-wins | F12 (V16 provisória, só os dois `CHECK`s; era V15 até 2026-12-24); `descricao` só quando uma tela pedir |
| `pecas` | `nome VARCHAR(150) NOT NULL` (especificada na V10 da F17 pelo [ADR-036](adr/ADR-036-acrescentar-pecas-nome-por-v10-e-fixar-collation-ai-ci-em-toda-a-tabela.md); **fechada**: V10 na `main` (86c9bbc), provada pelo `PecaNomeMigrationIT` em 2026-11-24; conferido com `git ls-tree origin/main` em 2026-11-30. `codigo`, `preco_venda`, `quantidade_estoque` e `estoque_minimo`, que a listagem também usa, já estão na V2), `categoria VARCHAR(80)`, `fabricante VARCHAR(100)`, `unidade VARCHAR(20) NOT NULL DEFAULT 'UN'` | F17 (`nome`) / F14 / F15 (`categoria`, `fabricante`, `unidade`, se o formulário pedir) |
| `ordens_servico` | `data_abertura TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` e `data_previsao_entrega DATE NULL` (especificadas na V11 da F06a pelo [ADR-038](adr/ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md); parte fechada: a V11 está na `main` desde 2026-11-26), `descricao_problema TEXT` (fechada pela V15 da F18), `diagnostico TEXT`, `data_fechamento`. **Conferido em 2026-12-24 (F19), lendo V2, V11 e V15 no HEAD `231c370`: a F19 não precisa de coluna nova.** `subtotal_servicos`, `subtotal_pecas`, `desconto` e `valor_total` vêm da V2. `diagnostico` não é pedido por nenhum critério da F19 e fica sem dona até uma tela pedir | F06a (`data_abertura`, `data_previsao_entrega`; antes F18) / F18 / F19 / F20 |
| `ordens_servico_servicos` | nenhuma (conferido em 2026-12-24, F19: valor congelado, quantidade e `subtotal` gerado já estão na V2) | n/a |
| `ordens_servico_pecas` | nenhuma (idem) | n/a |
| `movimentacoes_estoque` | `quantidade INT NOT NULL` (delta com sinal), `data_movimento TIMESTAMP NOT NULL`, `usuario_id` (FK sem `ON DELETE`, fora do script), `motivo NOT NULL` com `CHECK` ([ADR-045](adr/ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md); DDL normativo no [ADR-050](adr/ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md), provado em MySQL 8.4 em 2026-11-27). **Fechada**: conferido em 2026-12-22 (F05a, CARTOGRAFO) nos arquivos do HEAD `d6e4e7f`, que está na `origin/main`. `quantidade`, `data_movimento`, `usuario_id` e `motivo NOT NULL` vêm da V13; `quantidade_anterior` e `quantidade_posterior` vêm da V14 (PR #88) | F14 (era F16 até 2026-11-27); F15 e F16 sem migration |
| `parcelas` | nenhuma (`numero` corresponde a `numero_parcela`) | n/a |
| `pagamentos` | `data_pagamento DATE NOT NULL`, pela V17 ([ADR-064](adr/ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md)) | F22 |
| `financeiro` | `valor DECIMAL(10,2) NOT NULL` e `data_movimento DATE NOT NULL`, pela V17 ([ADR-064](adr/ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md)); `descricao VARCHAR(200)`; `forma_pagamento` **não adotada** (lida pelo `pagamento_id`; a forma de um lançamento manual, se a F32 pedir, é decisão dela) | F22 (`valor`, `data_movimento`); F32 (`descricao`) |
| `usuarios` | nenhuma | n/a |

### Regras de FK, nulidade, default e índice

Estas regras são decididas pela feature dona, com justificativa no PR. Não são
copiadas do script às cegas: `CASCADE` apaga histórico.

| Onde | Script | Migrations hoje | Feature dona |
|---|---|---|---|
| `veiculos.cliente_id` | `ON DELETE CASCADE` | sem ação (bloqueia o delete) — **F04: `CASCADE` não adotado**, apagar cliente não apaga histórico; descarte de cliente anonimiza a placa (`ANON<id>`) | F04 |
| `veiculos.modelo`, `veiculos.marca` | `NULL` | `NOT NULL` (mais restrito) — **F04: mantido**, o DTO exige os dois | F04 |
| `veiculos.placa` | sem índice, sem formato | V7: `UNIQUE uk_veiculos_placa` + `CHECK ck_veiculos_placa_formato` (padrão antigo, Mercosul ou `ANON<1..6 dígitos>`, `REGEXP_LIKE` com `'c'`) | F04 |
| `pecas.codigo` | `NULL`, `UNIQUE` | `NOT NULL`, `UNIQUE uq_pecas_codigo` (V2), collation `utf8mb4_0900_ai_ci` (V10) | F14: aparo no DTO, `ck_pecas_codigo_preenchido` e `ck_pecas_codigo_sem_espaco_nas_pontas` na V13 provisória, 409 `PECA_CODIGO_DUPLICADO` ([ADR-049](adr/ADR-049-garantir-codigo-de-peca-unico-sem-caixa-e-sem-espaco-nas-pontas-com-uq-pecas-codigo-e-409-no-ponto-unico-de-gravacao.md)); a mesma migration traz os `CHECK`s de não negativo de `pecas` e o de pontas de `pecas.nome` |
| `ordens_servico.status` | `VARCHAR(30) DEFAULT 'ABERTA'` | `VARCHAR(20)`, sem default — **F20: mantido** (conferido em 2026-12-24): o maior valor tem 15 caracteres, e a F18 grava `ABERTA` no service | F18 / F20 |
| `ordens_servico_servicos.ordem_id`, `ordens_servico_pecas.ordem_id` | `ON DELETE CASCADE` | sem ação — **F19: `CASCADE` não adotado**; a OS não é excluída, é `CANCELADA`, e apagar item por cascata não estornaria o estoque | F19 |
| `movimentacoes_estoque.ordem_id` | `ON DELETE SET NULL` | sem ação — **F19: `SET NULL` não adotado**; perderia o vínculo da auditoria | F19: OS não é excluída, é `CANCELADA` (ADR-045) |
| `parcelas.ordem_id` | `ON DELETE CASCADE` | sem ação | F21 |
| `parcelas.numero`, `parcelas.total_parcelas` | `DEFAULT 1` | sem default | F21 |
| `pagamentos.parcela_id` | `ON DELETE CASCADE` | sem ação — **F22: `CASCADE` não adotado**; apagar parcela não apaga recebimento | F22 |
| `financeiro.ordem_id`, `financeiro.pagamento_id` | `ON DELETE SET NULL` | sem ação — **F22: `SET NULL` não adotado**; perderia a origem do lançamento | F22 |
| Índices fora de FK: `idx_ordem_status`, `idx_parcela_vencimento`, `idx_financeiro_tipo`, `idx_financeiro_data` | presentes | ausentes, exceto `idx_financeiro_data` (criado pela V19 da F31, sobre `data_movimento`) | F06 / F07 / F31. A F06a não cria `idx_ordem_status` agora: revisitar com volume, candidato `(status, data_abertura, id)` ([ADR-037](adr/ADR-037-listar-ordens-de-servico-com-filtro-de-status-e-busca-por-nome-do-cliente-ou-placa-com-join-fetch.md), Mais informações) |
| `clientes.nome`, `telefone`, `email` (collation) | sem `COLLATE` | sem `COLLATE`; no `mysql:8.4` padrão herdam `utf8mb4_0900_ai_ci` (verificado em 2026-11-14); num servidor com `--character-set-server=latin1` herdam `latin1_swedish_ci` (verificado em 2026-11-17) | F03a: a V3 fixa `utf8mb4_0900_ai_ci` nos dois casos (ADR-017, achado A7) |
| `clientes.telefone` (formato) | `VARCHAR(20)` sem `CHECK` | `VARCHAR(20)` sem `CHECK` | F03c: `V5__adicionar_check_telefone_em_clientes.sql` com `ADD CONSTRAINT ck_clientes_telefone_digitos CHECK (CHAR_LENGTH(telefone) BETWEEN 10 AND 11 AND telefone NOT REGEXP '[^0-9]')`, sem `NOT NULL` (mesmo padrão do `CHECK` de `cpf` do ADR-018; a obrigatoriedade fica no `ClienteRequest`, ADR-021). DDL provado em MySQL 8.4 sobre V1–V4 pelo CARTOGRAFO em 2026-11-17 (achado A8); prova por Flyway é do IT da F03c |
| `clientes.cpf`, `clientes.endereco` | ausentes (não estão no script, ver "Fora do script") | ausentes; a V4 da F08 cria `cpf VARCHAR(11) NULL` com `CHECK` de 11 dígitos e `endereco VARCHAR(255) NULL` ([ADR-018](adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md)) | F08 (F03b) cria. `UNIQUE` em `cpf`: índice `uk_clientes_cpf` em migration própria (hoje V6), conforme o [ADR-020](adr/ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md); entra quando D2/P10 decidir o momento, junto com o código do 409 |
| `clientes.email` (unicidade) | sem índice | sem índice; nenhuma restrição sobre `email` da V2 à V7 (conferido no `information_schema` em 2026-11-18) | F03d (F10): `V8__adicionar_indice_unico_email_em_clientes.sql` com `ADD CONSTRAINT uk_clientes_email UNIQUE (email)`, vários `NULL` aceitos, contagem prévia sem `SELECT email` ([ADR-026](adr/ADR-026-garantir-email-unico-por-indice-na-v8-com-409-no-ponto-unico-de-gravacao.md), DDL provado em MySQL 8.4). Depende da P16 |
| `ordens_servico.data_abertura`, `pagamentos.data_pagamento` | `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | ausentes | F06a (`data_abertura`, pela V11 do [ADR-038](adr/ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md); antes F18) e F22 (`data_pagamento`, pela V17 do ADR-064, como `DATE NOT NULL` **sem default**: o dia vem do service, em `America/Sao_Paulo`). `data_abertura` entra como `NOT NULL DEFAULT CURRENT_TIMESTAMP`. As duas sustentam o prazo R1 da política de dados de cliente (achado A6). A `data_fechamento` da OS (F20) entra no cálculo quando existir |
| `movimentacoes_estoque.quantidade`, `quantidade_anterior`, `quantidade_posterior`, `data_movimento`, `usuario_id`, `motivo` e o `CHECK` de `tipo` | `quantidade` e data previstas no script (o script fica fora do git; não reconferido em 2026-11-27); `quantidade_anterior`, `quantidade_posterior` e `usuario_id` não estão no script | V2 sem `quantidade`, sem data e sem usuário; `motivo` `NULL`; `ck_mov_tipo` aceita `'entrada'` em minúsculas pela collation `ai_ci` (achado B1 do ADR-053, provado em `mysql:8.4.13` em 2026-11-27) | F14, **na `main`** (conferido em 2026-12-22). A V13 cria `quantidade`, `data_movimento`, `usuario_id`, `motivo NOT NULL`, `fk_mov_usuario`, `ck_mov_motivo_preenchido`, `ck_mov_quantidade_conforme_tipo` e `idx_mov_peca_data`. A V14 cria `quantidade_anterior` e `quantidade_posterior` (`NOT NULL`), troca o `CHECK` de tipo por `ck_mov_tipo_exato` (`CAST(tipo AS BINARY)`) e o de quantidade por `ck_mov_quantidade_conforme_tipo_estrito`, e acrescenta `ck_mov_saldo_encadeado` e `ck_mov_saldos_nao_negativos` ([ADR-053](adr/ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md)); a F16 só grava, sem migration |

Os 8 índices do script que ficam sobre colunas de FK são cobertos pelo índice
que o InnoDB cria sozinho para cada FK. Isso é o comportamento documentado do
MySQL, **não verificado** contra `information_schema` neste banco.

### Divergências aceitas (sem perda de dado)

* Nomes ([[adr/ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes]]):
  PascalCase vira snake_case; PK `<tabela>_id` vira `id` `BIGINT UNSIGNED`;
  `data_cadastro` vira `created_at` (`clientes`, `usuarios`);
  `numero_parcela` vira `numero`.
* Enum STRING com `CHECK` a mais
  ([[adr/ADR-006-persistir-enum-de-dominio-como-string]]):
  `usuarios.perfil` (sem o default `'FUNCIONARIO'`),
  `movimentacoes_estoque.tipo`, `pagamentos.forma_pagamento` (`VARCHAR(20)`
  em vez de 30) e `financeiro.tipo`.
* Larguras maiores: `clientes.nome`/`email`, `usuarios.nome`/`email` e
  `movimentacoes_estoque.motivo` (255 em vez de 200). `usuarios.updated_at`
  existe só nas migrations.

### Fora do script

`clientes.cpf` e `clientes.endereco` **não estão no script**. Vêm da
US-DES-04 do wireframe F24. São coleta nova de dado pessoal e entram pela
**V4 da F08 (F03b)**, não da F09 como este documento dizia até 2026-11-17: a
F09 (F03c) depende da F08 no quadro, e a F08 é a primeira a ler as colunas.
Especificação normativa no [ADR-018](adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md):
`cpf VARCHAR(11) NULL` com `CHECK` de 11 dígitos ASCII e `endereco VARCHAR(255) NULL`
em campo único (DDL provado em MySQL 8.4 pelo CARTOGRAFO em 2026-11-17). A
F08 só lê; a primeira escrita é da F09, que também decide `UNIQUE` em `cpf`.
Condição: o VIGIA aprova as linhas de `cpf` e `endereco` da política (seção 2)
e do registro LGPD antes do merge da V4, e a pessoa aceita o ADR-018 (D-B).
**Estado da linha em 2026-11-17: V4 escrita e aplicada do zero em MySQL 8.4 pelo
`ClienteDetalheIT` (ESPRESSO), no ramo `feat/f03b-clientes-detalhe`.** Fecha de
vez quando a V4 entrar na `main`.

**Risco residual**: a matriz é documento, e nenhum teste a compara com o
banco. Se uma feature esquecer a coluna ou não fechar a linha, só a revisão de
PR (CARTOGRAFO/CORRENTE) pega. O `FlywayMigrationIT` garante só o conjunto
exato de tabelas.

## Reserva de versões Flyway

Regra do ADR-044 (ramo da F17), aplicada ao Catálogo pelo [ADR-045](adr/ADR-045-reservar-versoes-flyway-do-catalogo-por-trilha-com-movimentacoes-estoque-criada-pela-f14.md). O número é provisório enquanto o ramo está aberto. O definitivo é o maior da `main` + 1, conferido no rebase. Nenhum ramo copia migration de outro. Toda feature que cria migration altera esta tabela no mesmo PR.

| Versão | Feature | Tabela | Conteúdo | Estado em 2026-11-27 |
|---|---|---|---|---|
| V9 | F05a | `servicos` | `nome` e collation ([ADR-033](adr/ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md)); sem o `CHECK` de pontas que o ADR-042 previa | na `main` |
| V10 | F17 | `pecas` | `nome` e collation ([ADR-036](adr/ADR-036-acrescentar-pecas-nome-por-v10-e-fixar-collation-ai-ci-em-toda-a-tabela.md)); sem o `CHECK` de pontas de `nome`, que vai para a V13 da F14 | na `main` |
| V11 | F06a | `ordens_servico` | datas da OS ([ADR-038](adr/ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md)) | na `main` |
| V12 | F11 | `servicos` | aparo prévio, `ck_servicos_nome_sem_espaco_nas_pontas` e `uk_servicos_nome` ([ADR-048](adr/ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md), aceito); `descricao` fica livre, a F11 não a pede | definitiva pela regra "maior da `main` + 1" (V11 + 1), escrita em `feat/f11-servicos-criar-main` (fc27159); **na `main`** (conferido em 2026-12-22) |
| V13 | F14 | `pecas`, `movimentacoes_estoque` | `CHECK`s de `pecas` (ADR-049) e colunas de movimentação (ADR-045; modelo do ADR-053, que substitui o bloco de `movimentacoes_estoque` do ADR-050) | DDL normativo no ADR-053, provado em MySQL 8.4 em 2026-11-27; o arquivo do ramo `feat/f14-pecas-criar` (`26eebe9`) ainda não tem `quantidade_anterior`, `quantidade_posterior` nem `ck_mov_tipo_exato`; **na `main`** (conferido em 2026-12-22), e o que faltava veio pela V14 |
| V14 | F14 | `movimentacoes_estoque` | `quantidade_anterior`, `quantidade_posterior`, `ck_mov_tipo_exato`, `ck_mov_quantidade_conforme_tipo_estrito`, `ck_mov_saldo_encadeado` e `ck_mov_saldos_nao_negativos` ([ADR-053](adr/ADR-053-registrar-movimentacao-de-estoque-como-linha-imutavel-com-delta-e-saldo-anterior-e-posterior.md)), com pré-condição de tabela vazia | **na `main`** pelo PR #88 (`d6e4e7f`) e imutável desde então (ADR-003); ver o achado V14 na seção "Conferência da F05a em 2026-12-22" |
| V15 | F18 | `ordens_servico` | `descricao_problema TEXT` | no ramo da F18, base desta branch (HEAD `231c370`, conferido em 2026-12-24) |
| V16 | F21 | `parcelas` | `uk_parcelas_ordem_numero` | no ramo da F21, base desta branch (conferido em 2026-12-24) |
| V17 | F22 | `pagamentos`, `financeiro` | `data_pagamento`; `valor`, `data_movimento`, `uk_financeiro_pagamento` e `CHECK` de valor positivo nas duas ([ADR-064](adr/ADR-064-gravar-pagamento-e-lancamento-financeiro-numa-transacao-unica-pelo-financeiroservice.md)) | arquivo criado, número provisório até o rebase; DDL normativo no ADR-064, provado em MySQL 8.4 em 2026-12-24. Conferido em 2026-12-24: a `origin/main` (`7411689`) vai até a V15, a V16 está no ramo da F21 e nenhum ramo tem V17 |
| V18 | F23 | `financeiro` | `descricao VARCHAR(255) NULL` (tamanho do ADR-066, proposto na branch da F32; substitui os 200 da matriz acima) | criada na F23, que já exibe o campo. A F32 não recria a coluna: só acrescenta os `CHECK`s do ADR-066, em versão posterior |
| V19 | F31 | `financeiro` | só o índice `idx_financeiro_data` em `(data_movimento)`, sem coluna nova | criada na F31, para o filtro por período e a ordenação da listagem |
| a definir | F12 | `servicos` | só `ck_servicos_valor_padrao_mao_obra_positivo` e `ck_servicos_tempo_estimado_horas_positivo`, sem coluna nova (recomendação da F05a na matriz de reconciliação) | sem número reservado (era V15, depois V16; a F18 e a F21 usaram esses números); o número definitivo é o maior da `main` + 1 no rebase da F12 |
| nenhuma | F19 | n/a | sem migration (ADR-059 e ADR-060) | conferido em 2026-12-24 |
| nenhuma | F20 | n/a | sem migration (ADR-061 e ADR-062); `data_fechamento` da OS à espera do aceite do ADR-063: se aceito, usa o maior número da `main` mais 1 | conferido em 2026-12-24 |
| V20 | F48 | `vagas` | tabela nova, `uk_vagas_veiculo`, `ck_vagas_ocupacao` e as 3 vagas livres ([ADR-068](adr/ADR-068-guardar-na-vaga-o-veiculo-com-data-de-entrada-do-servidor.md)) | era V17 no ramo; renumerada em 2026-12-26 porque V17 a V19 ficaram com F22, F23 e F31. Entra na `main` depois da F31 (PR da F32) |
| V21 | F43 | `financeiro` | `chave_idempotencia VARCHAR(36)` única e `hash_conteudo VARCHAR(64)`, nulos sem o cabeçalho `Idempotency-Key` | criada na F43, com o `POST /financeiro` |
| V22 | F43 | `pagamentos` | `chave_idempotencia VARCHAR(36)` única, `hash_conteudo VARCHAR(64)` e `status_resposta VARCHAR(10)` | criada na F43 |
| a definir | F32 | `financeiro` | `descricao VARCHAR(255) NULL` (já criada pela V18), `ck_financeiro_tipo_exato` e `ck_financeiro_manual_com_descricao` ([ADR-066](adr/ADR-066-guardar-o-lancamento-manual-em-financeiro-com-vinculos-opcionais-e-descricao-obrigatoria-sem-pagamento.md), proposto). `valor` e `data_movimento` são da V17 da F22, e a F32 não os recria | DDL provado em MySQL 8.4 em 2026-12-24, sem arquivo criado; usa o maior número da `main` mais 1 depois da F22. O mesmo PR fecha a linha `financeiro` da matriz de reconciliação |

Ordem de merge fechada em 2026-11-27 com o aceite do ADR-048: V12 (F11) antes da V13 (F14), conforme a seção "Ordem de integração dos ADR-041 a 052 na main".

## Conferência da F05a em 2026-12-22: matriz, ADR-055 e corte da F12

Feita por CARTOGRAFO a pedido do comandante sobre dois pontos: o HEAD `d6e4e7f` desta branch (`feat/f05-f05a-servicos-listar-com-busca`), que está na `origin/main`, e o commit `c13343a`. Esse commit está nos ramos `feat/f14-saldos-movimentacao-estoque` e `feat/f05a-servicos-listar-verificacao`, fora da `main`. A leitura foi por `git show`, `git grep` e `git merge-tree`, sem rodar teste.

### Linhas da matriz que a "migration aditiva" da F05a precisa fechar

Nenhuma. As três linhas da tarefa 1 do cartão já estão fechadas por migrations na `main`, e a F05a não escreve migration nova.

| Linha da tarefa 1 | Migration que fecha | Onde conferir | Estado |
|---|---|---|---|
| `servicos.nome` | V9 (F05a) | `V9__adicionar_nome_em_servicos.sql:5-9` | na `main`, fechada |
| `pecas.nome` | V10 (F17) | `V10__adicionar_nome_em_pecas.sql:6-10` | na `main`, fechada |
| `movimentacoes_estoque.quantidade` | V13 (F14), com os saldos da V14 (F14) | `V13__...:17-25`, `V14__...:6-15` | na `main`, fechada |

O enum de tipo é persistido como `STRING`: `MovimentacaoEstoque.java:52` tem `@Enumerated(EnumType.STRING)`, e a V14 acrescenta `ck_mov_tipo_exato`. Mappers MapStruct no HEAD: `ServicoMapper` e `PecaMapper`. O `MovimentacaoEstoqueMapper` só existe em `c13343a` (F16).

### Achado V14: arquivo alterado depois de entrar na `main`

O commit `509f85c` ("backfill de saldos na V14") está em `c13343a`, fora da `main`. Ele reescreve a `V14__registrar_saldos_e_endurecer_checks_em_movimentacoes_estoque.sql`, que já entrou na `main` pelo PR #88. Isso viola o ADR-003 e o ADR-013. Se o ramo for mergeado, o `validate` do Flyway falha por checksum em todo banco que já aplicou a V14 da `main`.

| Opção | Custo |
|---|---|
| A. Reverter a mudança da V14 no ramo da F16 e manter a pré-condição "tabela vazia" da V14 da `main` (**recomendada**) | Um banco que ficou na V13 com movimentações gravadas não sobe para a V14 sem intervenção manual. O uso é interno e não há produção conhecida, mas isso não foi verificado |
| B. Manter a reescrita e rodar `flyway repair` em cada banco que já aplicou a V14 | Quebra a regra de migration imutável, pede ação manual em cada ambiente e tira a divergência do histórico |
| C. Fazer o backfill numa V15 nova | Não resolve: num banco com linhas na V13, a V14 da `main` falha antes de a V15 rodar |

Dono: ESPRESSO, no ramo da F16. O `MovimentacaoEstoqueSaldosMigrationIT` do mesmo commit passa a provar a V14 da `main` ou sai.

### ADR-055 contra o código

O ADR-055 (proposto, 2026-12-22) só existe em `c13343a`. Nesta branch não há o arquivo nem a linha na tabela "Decisões". Ele entra na `main` com o PR que trouxer F12, F15 e F16, e não com a F05a, que só lista serviços. Divergências conferidas em `c13343a`:

| # | Ponto | Código em `c13343a` | ADR-055 | Encaminhamento |
|---|---|---|---|---|
| DC1 a DC3 | saldo insuficiente, `tipo` fora do enum e campo não editável no `PUT` de peça | resolvidas: `EstoqueInsuficienteException` estende `CampoInvalidoException`, `tipo` usa `TipoMovimentacaoEstritoOuNuloDeserializer` e `PecaAtualizarRequest` tem 4 componentes `JsonNode` com `@Null` | regras 4, 6 e 7 | nenhum |
| DC5 | desserializador estrito nos DTOs de serviço | `ServicoRequest` e `ServicoAtualizarRequest` sem nenhum `@JsonDeserialize`; `ativo` é `Boolean` simples | regra 3: todo componente escalar com desserializador estrito e `ativo` com `BooleanoEstritoOuNuloDeserializer`, migrados no PR da F12 | ESPRESSO, no PR da F12, troca as 2 asserções do `ServicoCriarIT` de `CORPO_INVALIDO` para `VALIDACAO_CAMPO`. Se a F12 sair sem isso, CARTOGRAFO corrige o ADR enquanto ele estiver proposto |
| DC6 | nome do desserializador de enum | `TipoMovimentacaoEstritoOuNuloDeserializer` (específico) | `EnumEstritoOuNuloDeserializer` (genérico) | muda só o texto do ADR; o comportamento é o mesmo |
| DC7 | `GET /servicos/{id}` | não existe em nenhum ramo | a regra 8 cita `GET/PUT /servicos/{id}` | tirar o `GET` da regra 8, porque nenhum critério o pede |
| DC8 | retenção do usuário da movimentação | não se aplica | o parágrafo de dado pessoal diz "anonimização em até 90 dias após o desligamento" | conflita com a premissa 9 (histórico permanente) e com a D5, que está aberta. VIGIA e a pessoa decidem, e o ADR perdedor é corrigido antes do aceite |
| DC9 | numeração das regras | não se aplica | ordem 9, 11, 10 | renumerar para 9, 10 e 11 |

### Critério 5 nesta branch

Nesta branch não existem `PUT /pecas/{id}` nem as rotas de movimentação, que vêm com F15 e F16. O `SecurityConfig.java:38` tem `anyRequest().authenticated()`, então uma requisição sem token responde 401 antes do roteamento, mesmo em rota que não existe. Por isso a parte "401 sem token" das três famílias de rota pode ser provada aqui. Com token, `GET /pecas/{id}/movimentacoes` responde 404 `RECURSO_NAO_ENCONTRADO`, porque a rota não existe nesta branch. Não sai 2xx nem `PECA_NAO_ENCONTRADA`, e essa parte só se prova no ramo que tiver o código da F16. O `CatalogoFluxosCriticosIT` (`4c43e45`) está só nos ramos `feat/f05a-servicos-listar-verificacao` e `feat/f14-saldos-movimentacao-estoque`. Esta conclusão vem da leitura da configuração, sem teste rodado.

### Corte F05a × F12 em `ServicoService` e `ServicoAtualizarRequest`

O `PUT /servicos/{id}` está inteiro e isolado no commit `4f2eed3` ("editar e inativar servico", 10 arquivos, +332):

* Nenhum commit seguinte até `c13343a` altera esses arquivos: `git diff 4f2eed3 c13343a` sai vazio nos cinco arquivos de `main/java`.
* `git merge-tree --write-tree --merge-base 4f2eed3^ HEAD 4f2eed3` não mostra conflito sobre o HEAD desta branch.
* As dependências já estão no HEAD: `AparoUnicode`, `RecursoNaoEncontradoException(CodigoErro, String)`, `ServicoService.gravar` e `conflito`.

| Arquivo (pacote `br.com.mecanicasaojorge.api`) | Pertence a | O que é |
|---|---|---|
| `dto/ServicoAtualizarRequest` | F12 (inteiro) | record de edição com `ativo` obrigatório |
| `service/ServicoService.atualizar` | F12 | 404, unicidade que ignora o próprio id, gravação pelo `gravar` que já existe |
| `service/ServicoService.listar` | F05a | já está no HEAD, sem mudança |
| `service/ServicoService.criar`, `gravar` e `conflito` | F11 | já estão no HEAD; a F12 reusa sem alterar |
| `controller/ServicoController.atualizar` (`@PutMapping("/{id}")`) | F12 | rota de edição |
| `mapper/ServicoMapper.atualizar` (`@MappingTarget`) | F12 | cópia dos 4 campos editáveis |
| `repository/ServicoRepository.existsByNomeAndIdNot` | F12 | unicidade na edição |
| `exception/ServicoNaoEncontradoException`, `CodigoErro.SERVICO_NAO_ENCONTRADO` e as linhas no `CodigoErroTest` e em `docs/api/erros.md` | F12 | código novo da regra 9 do ADR-055 |
| `integration/ServicoAtualizarIT` | F12 | critérios 9 e 10 |

Recomendação: a F05a não recebe nada do `4f2eed3`. A F12 nasce da `main` com `git cherry-pick 4f2eed3` e, no mesmo PR, recebe a DC5 do ADR-055 e a V15 provisória da matriz.

## Contrato de API — Login (F02)

`POST /api/v1/auth/login` — público (fora de `authenticated()`).

Request (`LoginRequest`):
```json
{ "email": "usuario@oficina.com", "senha": "segredo" }
```
Validação (Bean Validation): `email` `@NotBlank @Email`; `senha` `@NotBlank`.
Ausência de campo → **400** com os campos listados ([[adr/ADR-011-handler-global-de-erro-e-mapeamento-de-status]]).

Resposta 200 (`LoginResponse`):
```json
{
  "token": "<jwt-hs256>",
  "tipo": "Bearer",
  "expiraEm": "2026-11-14T00:00:00Z",
  "usuario": { "id": 1, "nome": "Fulano", "email": "usuario@oficina.com", "perfil": "ADMIN" }
}
```
Nunca inclui `senha`/`senha_hash`.

JWT (HS256): `sub` = id do usuário; `perfil`; `iss` = `mecanica-sao-jorge-api`;
`iat`; `exp` = `iat + 7 dias` (`jwt.expiration-minutes=10080`, configurável).

Erros:
- **401** credencial inválida (email inexistente **ou** senha incorreta),
  mensagem genérica única ("Credenciais inválidas"), sem distinguir os casos.
- **401** rota protegida sem/with token inválido/expirado, via
  `AuthenticationEntryPoint`, no mesmo formato de corpo.
- Corpo de erro sempre: `{timestamp, status, erro, mensagem, path}`.

## Contrato de API — Clientes listar (F03a)

Contrato normativo no [ADR-017](adr/ADR-017-padronizar-listagem-com-busca-e-paginacao.md): `GET /api/v1/clientes` com `q` (até 100 caracteres contados no valor bruto, antes do `strip`), `page` (de 0 a 2.147.483.647) e `size` (1 a 100, padrão 20), ordem por `nome` e `id`, corpo `PaginaResponse<ClienteListResponse>` com `itens`, `pagina`, `tamanho`, `totalItens` e `totalPaginas`. Cada item traz só `id`, `nome`, `telefone` e `email`. O telefone só é consultado quando o termo é numérico (dígitos ASCII, `(`, `)`, `-`, `.`, `+` e espaço, com pelo menos um dígito; ADR-017, eixo 5). Página além do fim devolve 200 com `itens` vazio e total real, inclusive quando `page * size` passa de 2.147.483.647 (ADR-017, eixo 6). Erros 400, 401, 404, 405 e 500 seguem o formato do ADR-011. A sessão com o banco fica em `utf8mb4` pelo padrão do Connector/J, afirmada no teste de integração, e todo script manual roda com `mysql --default-character-set=utf8mb4` (ADR-017, eixo 4). A F35 consome exatamente esse formato, e mudança nele exige alinhar com a F35 (premissa P6).

Pontos de integração da F03a:

* `controller.ClienteController` chama `service.ClienteService`, que chama `repository.ClienteRepository` sobre a tabela `clientes`.
* `mapper.ClienteMapper` (MapStruct) converte `Cliente` em `ClienteListResponse`; `dto.PaginaResponse<T>` monta a página.
* `exception.GlobalExceptionHandler` ganha os handlers de 400 para parâmetro inválido (achado A1) e, na revisão 2 do ADR-017, os de 404 e 405 (RH-A3), sem log de erro inesperado nem eco da query string.
* `security.MascaraDadoPessoal`: utilitário único de máscara de telefone e CPF para log (seção 6.2 da política de dados). Classe `final` com métodos estáticos, sem bean, com teste unitário para entrada nula, curta e com formatação. Ver a divergência 8.

## Contrato de API — Serviços listar (F05a)

Contrato normativo no [ADR-032](adr/ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md), que herda o do ADR-017 sem mudá-lo: `GET /api/v1/servicos` com `q` (até 100, busca por trecho só em `nome`), `page` (base 0), `size` (1 a 100, padrão 20; 400 acima) e `ativo` opcional (ausente lista todos; valor não booleano responde 400). Ordem por `nome` e `id`, corpo `PaginaResponse<ServicoListResponse>` com itens `id`, `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras` e `ativo`. A guarda de deslocamento do ADR-017 (O3) sai do `ClienteService` para `service.Paginacao`, usada por clientes, serviços e peças (F17). A coluna `nome` e a collation de `servicos` vêm da V9 ([ADR-033](adr/ADR-033-acrescentar-servicos-nome-por-migration-aditiva-v9-sem-tocar-nas-colunas-geradas.md)). Status: **proposto**; o ESPRESSO só começa depois do aceite dos dois ADRs.

## Contrato de API — Serviços criar (F11)

Unicidade e migration no [ADR-048](adr/ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (**aceito** em 2026-11-27), sobre o [ADR-042](adr/ADR-042-comparar-nome-de-servico-pela-collation-ai-ci-com-aparo-das-pontas-na-escrita-e-na-busca.md) (comparação) e o [ADR-041](adr/ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (`codigo`). Forma do 400 e do 409 no [ADR-051](adr/ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md) e contagem de tamanho no [ADR-052](adr/ADR-052-contar-o-tamanho-de-texto-da-api-em-unidades-utf-16.md), os dois **propostos**: o ESPRESSO implementa o que depende deles só depois do aceite.

`POST /api/v1/servicos`, autenticado (sem token ou com token inválido: 401 `NAO_AUTENTICADO`, nada gravado). A prova de ponta a ponta usa um JWT real obtido em `POST /api/v1/auth/login` e enviado em `Authorization: Bearer`, com o comando registrado sem o token nem a senha.

Request (`ServicoRequest`, sem `id` nem `ativo`; se vierem, são ignorados e o serviço nasce ativo):

```json
{ "nome": "Troca de óleo", "valorPadraoMaoObra": 150.00, "tempoEstimadoHoras": 1.5 }
```

| Campo | Tipo JSON aceito | Validação (sobre o valor depois do aparo) | Chave em `erros[]` |
|---|---|---|---|
| `nome` | string (número, booleano, objeto ou lista: 400 `CORPO_INVALIDO`, ADR-051) | aparado por `AparoUnicode` no construtor; `@NotBlank`; `@Size(max = 100)` em unidades UTF-16 (emoji fora do BMP conta 2, ADR-052) | `servico.form.nome.obrigatorio` ou `servico.form.nome.tamanho` |
| `valorPadraoMaoObra` | número (inteiro ou decimal; string, mesmo `"150.00"`, é 400 `CORPO_INVALIDO`) | `@NotNull`, `@Positive`, `@Digits(integer = 8, fraction = 2)`, `@DecimalMax("99999999.99")` | `servico.form.valorPadraoMaoObra.invalido` |
| `tempoEstimadoHoras` | número (horas decimais; string é 400 `CORPO_INVALIDO`) | `@NotNull`, `@Positive`, `@Digits(integer = 3, fraction = 2)`, `@DecimalMax("999.99")` | `servico.form.tempoEstimadoHoras.invalido` |

Resposta 201 com `Location: /api/v1/servicos/{id}` e corpo `ServicoResponse` `{id, nome, valorPadraoMaoObra, tempoEstimadoHoras, ativo}`, com `ativo = true` sempre. O `GET /api/v1/servicos/{id}` ainda não existe (F12); a F11 prova a gravação pelo `GET /api/v1/servicos?q=`.

Erros (corpo do ADR-011 com `codigo` do ADR-041, forma do ADR-051):

| Status | `codigo` | Quando | `erros[]` |
|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | Bean Validation | **um item por campo** inválido, `{campo, chave}`; três campos inválidos dão três itens |
| 400 | `CORPO_INVALIDO` | JSON malformado, corpo ausente, tipo JSON errado em qualquer campo | vazio; mensagem fixa, sem detalhe do Jackson nem eco do valor |
| 401 | `NAO_AUTENTICADO` | sem token, token inválido ou expirado | vazio |
| 409 | `SERVICO_NOME_DUPLICADO` | nome equivalente a outro serviço, ativo ou inativo (ADR-048) | `[{campo: "nome", chave: "servico.form.nome.duplicado"}]` |
| 409 | `GRAVACAO_SIMULTANEA` | deadlock ou espera de lock na gravação (ADR-027) | vazio |

Pontos de integração da F11:

* `controller.ServicoController.criar` → `service.ServicoService.criar` → `repository.ServicoRepository` (`existsByNome`, `saveAndFlush`) sobre `servicos`; a violação de `uk_servicos_nome` na corrida vira o mesmo 409.
* `mapper.ServicoMapper`: `ServicoRequest` → `Servico` (sem `id` e `ativo`) e `Servico` → `ServicoResponse`.
* `exception.ServicoNomeDuplicadoException` (subclasse de `ConflitoException`) e a constante `SERVICO_NOME_DUPLICADO` em `CodigoErro`.
* `config.JacksonConfig` (novo, ADR-051) e o agrupamento por campo em `exception.GlobalExceptionHandler` (ADR-051). Os dois valem para toda a API, não só para serviços.
* `entity.Servico` não muda.

Dado pessoal: nenhum. `servicos` guarda só catálogo; o log não imprime o corpo (`ServicoRequest.toString()` não mostra conteúdo).

Dúvidas da F11 fechadas em 2026-11-27 (revisão humana de 27/11, 22:23):

1. **Unicidade entre ativos e inativos**: vale para **todos** (ADR-048, regra 1). Confirmada pela BUSSOLA, que ajusta o texto da F12 para reativar e renomear respeitarem o mesmo índice.
2. **Tetos numéricos**: mantidos em `99999999.99` (mão de obra, `DECIMAL(10,2)` da V2) e `999.99` horas (`DECIMAL(5,2)` da V2). Subir exige migration; nenhuma tela pede mais.
3. **Mão de obra zero**: segue **maior que zero** nesta entrega, como pede o critério 4 do card (zero dá 400). A BUSSOLA propôs aceitar zero (`>= 0`) para serviço cobrado só pelas peças; a decisão é da pessoa dona do produto. Trocar custa a anotação (`@PositiveOrZero`), a description do `@Schema`, um teste e a referência da API; não exige migration, porque a V2 não tem `CHECK` de positivo em `valor_padrao_mao_obra`.
4. **Nomes dos campos**: ficam `valorPadraoMaoObra` e `tempoEstimadoHoras`, iguais ao `GET` da F05a já publicado ([ADR-032](adr/ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md), aceito). O PRD escrevia `valorPadrao` e `tempoEstimado`; usar esses nomes obrigaria a F36 e a F12 a converter nomes entre o `GET` e o `POST`. A BUSSOLA corrige o texto do PRD.
5. **Número como texto** (`"150.00"`) e **texto como número** (`nome: 123`): eram aceitos por coerção do Jackson (achado A1 da revisão); passam a 400 `CORPO_INVALIDO` pelo ADR-051.
6. **100 emojis no nome** (achado A4): 400 `servico.form.nome.tamanho` é o comportamento esperado; o limite é de 100 unidades UTF-16, igual ao `maxLength` do campo no app (ADR-052).

## Contrato de API — Peças criar (F14)

Decisões no [ADR-049](adr/ADR-049-garantir-codigo-de-peca-unico-sem-caixa-e-sem-espaco-nas-pontas-com-uq-pecas-codigo-e-409-no-ponto-unico-de-gravacao.md) (unicidade do código) e no [ADR-050](adr/ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md) (transação única com a `ENTRADA` inicial e migration), sobre o ADR-041 (`codigo`), o ADR-045 (colunas de movimentação) e o ADR-047 (criação sem lock). Status: **proposto**; o ESPRESSO só começa depois do aceite dos dois.

`POST /api/v1/pecas`, autenticado (sem token ou com token inválido: 401 `NAO_AUTENTICADO`, nada gravado).

Request (`PecaRequest`, sem `id`, `ativo`, saldo nem usuário):

```json
{ "nome": "Filtro de óleo", "codigo": "FO-123", "custo": 18.50, "precoVenda": 32.90, "quantidadeInicial": 10, "estoqueMinimo": 2 }
```

| Campo | Tipo | Validação (sobre o valor depois do aparo) |
|---|---|---|
| `nome` | string | aparado por `AparoUnicode` no construtor; `@NotBlank`, `@Size(max = 120)` (coluna 150) |
| `codigo` | string | aparado por `AparoUnicode`; `@NotBlank`, `@Size(max = 50)`; único sem caixa, acento nem pontas (ADR-049) |
| `custo` | número (`BigDecimal`) | `@NotNull`, `@Positive`, `@Digits(integer = 8, fraction = 2)` |
| `precoVenda` | número (`BigDecimal`) | `@NotNull`, `@Positive`, `@Digits(integer = 8, fraction = 2)` |
| `quantidadeInicial` | inteiro (`Integer`) | `InteiroEstritoOuNuloDeserializer` (ADR-054); `@NotNull`, `@PositiveOrZero` |
| `estoqueMinimo` | inteiro (`Integer`) | `InteiroEstritoOuNuloDeserializer` (ADR-054); `@NotNull`, `@PositiveOrZero` |

Resposta 201 com `Location: /api/v1/pecas/{id}` e corpo `PecaResponse` `{id, nome, codigo, custo, precoVenda, quantidadeEstoque, estoqueMinimo, ativo, estoqueBaixo}`, com `ativo = true`, `quantidadeEstoque = quantidadeInicial` e `estoqueBaixo` pela mesma regra do `PecaListResponse` da F17. Com `quantidadeInicial > 0`, grava na mesma transação uma `ENTRADA` com motivo `Estoque inicial`, `usuario_id` do `sub` e `data_movimento` do `Clock`; com 0, nenhuma movimentação.

Erros (corpo do ADR-011 com `codigo` do ADR-041):

| Status | `codigo` | Quando | `erros[]` |
|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | Bean Validation, inclusive tipo JSON errado ou número fracionado em qualquer campo, que o desserializador do ADR-054 converte em nulo (ex.: `custo: "abc"` → `peca.form.custo.invalido`; `estoqueMinimo: 1.5` → `peca.form.estoqueMinimo.invalido`), reportado junto com os demais campos | `{campo, chave}` por violação; chaves `peca.form.<campo>.obrigatorio`, `peca.form.<campo>.tamanho` e `peca.form.<campo>.invalido` |
| 400 | `CORPO_INVALIDO` | JSON malformado, corpo ausente ou corpo que não é objeto (única exceção ao `erros[].campo`, ADR-054) | vazio; mensagem fixa, sem detalhe do Jackson |
| 401 | `NAO_AUTENTICADO` | sem token, token inválido ou expirado | vazio |
| 409 | `PECA_CODIGO_DUPLICADO` | código equivalente a outra peça, ativa ou inativa (ADR-049) | `[{campo: "codigo", chave: "peca.form.codigo.duplicado"}]` |
| 409 | `GRAVACAO_SIMULTANEA` | deadlock ou espera de lock na gravação (ADR-027) | vazio |

Pontos de integração da F14:

* `controller.PecaController.criar` → `service.PecaService.criar` (`@Transactional`) → `repository.PecaRepository` (`existsByCodigo`, `saveAndFlush`) e `service.MovimentacaoEstoqueService.registrar` → `repository.MovimentacaoEstoqueRepository.save` e `repository.UsuarioRepository.getReferenceById`.
* `mapper.PecaMapper` (da F17) ganha `PecaRequest` → `Peca` (sem `id`, saldo 0, `ativo = true`) e `Peca` → `PecaResponse`.
* `exception.PecaCodigoDuplicadoException` (subclasse de `ConflitoException`) e a constante `PECA_CODIGO_DUPLICADO` em `CodigoErro` (reservada no ADR-041).
* `entity.MovimentacaoEstoque` ganha `quantidade` (delta com sinal), `quantidadeAnterior`, `quantidadePosterior`, `dataMovimento` e `usuario`; `motivo` passa a obrigatório; a entidade é `@Immutable`, sem setter, e `MovimentacaoEstoqueRepository` estende `Repository` só com `save` (ADR-053). `entity.Peca` não muda.
* `dto.TextoEstritoOuNuloDeserializer`, `dto.DecimalEstritoOuNuloDeserializer` e `dto.InteiroEstritoOuNuloDeserializer` nos seis campos de `PecaRequest` (ADR-054).
* Migration `V13__completar_pecas_e_movimentacoes_estoque_para_criacao_de_peca.sql` (na `main` pela PR #75): bloco de `pecas` no ADR-050 regra 1, com a pré-checagem da regra 2; parte do bloco de `movimentacoes_estoque` do ADR-053.
* Migration `V14__registrar_saldos_e_endurecer_checks_em_movimentacoes_estoque.sql` (PR #88): o restante do bloco do ADR-053, com o backfill da regra 1a.

Threat model e mapa do dado pessoal: seções "Ameaças" do ADR-049, do ADR-050 e do ADR-053. Dado pessoal novo: `movimentacoes_estoque.usuario_id` (finalidade: rastrear quem alterou o estoque; base legal: LGPD art. 7, IX, com LIA, e II para a movimentação que compõe a escrituração; retenção: 5 anos contados do fim do exercício, com expurgo fora da API; autor anonimizado pela rotina da P2; registro LGPD, linha própria e pendência P20).

Divergências e pontos abertos desta seção:

1. **Quantidade fracionada** (dúvida 1 do PRD): `INT` até a BUSSOLA responder; se for sim, migration nova para `DECIMAL(10,3)` em `pecas` e nas três colunas de quantidade de `movimentacoes_estoque`, e novo ADR (ADR-053, Mais informações).
2. **Acento no código**: `ÁBC01` e `ABC01` colidem pela collation (ADR-049, D-049-1). A BUSSOLA decide se restringe o código a ASCII imprimível. Sem decisão, o comportamento não muda e um teste do `PecaCriarIT` documenta a colisão (revisão humana de 2026-11-27, critério 6).
3. **Limite de `nome`**: 120 no DTO (premissa 5), 150 na coluna. Sem migration.
4. **Seção de dado pessoal do PRD da F14**: dizia "não aplicável"; com `usuario_id` passa a aplicável. BUSSOLA e VIGIA revisam; a linha do registro LGPD entra no PR da F14.
5. **`CodigoErro`** ainda não está na `main` (vem com a F11): a F14 rebaseia depois do merge da F11.
6. **Ano 2038** (2026-12-22, V14-8 do ADR-053): `data_movimento TIMESTAMP` recusa instante depois de `2038-01-19 03:14:07` UTC, como toda coluna `TIMESTAMP` do schema. Fica para um ADR transversal (`TIMESTAMP` para `DATETIME` em UTC), a decidir antes de 2033.

## Contrato de API — Peças listar (F17)

Contrato normativo no [ADR-034](adr/ADR-034-listar-pecas-com-busca-em-nome-ou-codigo-sem-filtro-de-ativo-e-sem-custo.md), que herda o do ADR-017 e o do ADR-032 sem mudá-los: `GET /api/v1/pecas` com `q` (até 100, trecho em `nome` ou `codigo`, literal), `page` (base 0) e `size` (1 a 100, padrão 20; 400 acima). Sem parâmetro `ativo`. Ordem por `nome` e `id`, corpo `PaginaResponse<PecaListResponse>` com itens `id`, `nome`, `codigo`, `precoVenda`, `quantidadeEstoque`, `estoqueMinimo` e `estoqueBaixo`; nunca `custo` nem `ativo`. `estoqueBaixo = quantidadeEstoque <= estoqueMinimo`, calculado no service a cada leitura e nunca persistido ([ADR-035](adr/ADR-035-calcular-estoque-baixo-no-service-a-cada-leitura-sem-persistir.md)). A coluna `nome` e a collation de `pecas` (inclusive `codigo`) vêm da V10 ([ADR-036](adr/ADR-036-acrescentar-pecas-nome-por-v10-e-fixar-collation-ai-ci-em-toda-a-tabela.md), revisada no [ADR-044](adr/ADR-044-repartir-as-mudancas-de-schema-de-pecas-por-feature-dona-e-confirmar-a-versao-flyway-no-rebase.md)). Os critérios da F17 que citam `content`, `totalElements` e `totalPages` leem-se como `itens`, `totalItens` e `totalPaginas`. O contrato é o mesmo de `/servicos` (linhas C1 a C8 do [ADR-043](adr/ADR-043-compartilhar-o-contrato-de-listagem-do-catalogo-entre-servicos-e-pecas-e-integrar-a-f17-sobre-a-f05a.md)): o termo passa pelo `AparoUnicode` e, se o ADR-041 for aceito, o erro traz `codigo`. Status: **proposto**. O código da F17 já existe em ramo `docs/f17-*`, fora da `main`. O merge depende do aceite dos ADR-034, 035, 036, 040, 043 e 044 e do merge da F05a (`service.Paginacao`, `TermoBusca` e V9), na ordem do ADR-043.

## Contrato de API — Ordens de Serviço listar (F06a)

Contrato normativo no [ADR-037](adr/ADR-037-listar-ordens-de-servico-com-filtro-de-status-e-busca-por-nome-do-cliente-ou-placa-com-join-fetch.md), que herda o do ADR-017 e o do ADR-032 sem mudá-los: `GET /api/v1/ordens-servico` com `status` opcional (`StatusOS`; valor fora do enum responde 400 `Parametro invalido: status` pelo handler que já existe), `q` (até 100, trecho do nome do cliente ou da placa; na placa ignora hífen, espaço e caixa), `page` (base 0) e `size` (1 a 100, padrão 20). Ordem fixa por `dataAbertura` desc e `id` desc. Corpo `PaginaResponse<OrdemServicoListResponse>` com itens `id`, `status`, `dataAbertura` (ISO-8601 UTC com `Z`, [ADR-039](adr/ADR-039-representar-data-e-hora-na-api-como-instant-utc-com-fuso-da-conexao-fixado.md)), `previsaoEntrega` (`AAAA-MM-DD` ou `null`), `valorTotal`, `cliente` (`id`, `nome`) e `veiculo` (`id`, `placa`, `modelo`). Uma consulta com `join fetch` de cliente e veículo mais a contagem, com o mesmo `where`. As colunas de data vêm da V11 ([ADR-038](adr/ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md)). Log sem `q`, nome nem placa; STRIDE e fluxo de dado pessoal no ADR-037. Erros com `codigo` e, no 400 e no 401, `erros` vazio. Token de usuário inativo ou inexistente deve receber 401 pela regra do [ADR-058](adr/ADR-058-recusar-no-jwtdecoder-token-de-usuario-inativo-ou-inexistente.md), implementada pelo `UsuarioAtivoValidator` (`b4c78a1`, na `main`; conferido em 2026-12-24). Status: código na `main` desde 2026-11-26 (#57), depois das V5 a V10; os ADR-037, 038 e 039 seguem **propostos**, à espera do aceite da pessoa dona do produto.

## Contrato de API — Ordens de Serviço: detalhe, itens e desconto (F19)

Contrato normativo no [ADR-059](adr/ADR-059-fixar-o-contrato-de-detalhe-itens-e-desconto-da-os-com-valor-congelado-do-catalogo.md); transação, locks e total no [ADR-060](adr/ADR-060-serializar-as-escritas-da-os-com-lock-na-os-antes-da-peca-e-recalcular-o-total-na-mesma-transacao.md). Status: **proposto**; o ESPRESSO só começa depois do aceite dos dois.

| Método e rota (sob `/api/v1/ordens-servico`) | Corpo | Sucesso |
|---|---|---|
| `GET /{id}` | nenhum | 200, detalhe |
| `POST /{id}/itens-servico` | `{servicoId, quantidade}` | 201, detalhe |
| `POST /{id}/itens-pecas` | `{pecaId, quantidade}` | 201, detalhe |
| `DELETE /{id}/itens-servico/{itemId}` | nenhum | 204 |
| `DELETE /{id}/itens-pecas/{itemId}` | nenhum | 204 |
| `PATCH /{id}/desconto` | `{desconto}` | 200, detalhe |

* O preço vem sempre do catálogo e fica congelado no item. Valor enviado no corpo é ignorado.
* Itens e desconto só mudam em `ABERTA`, `EM_ANALISE`, `AGUARDANDO_PECA` e `EM_ANDAMENTO`; nos demais, 409 `OS_STATUS_NAO_EDITAVEL`.
* Toda escrita trava a OS como primeira consulta e só depois a peça. Item, saldo, movimentação e total confirmam ou desfazem juntos.
* F20 e F21 usam a mesma porta de entrada (`OrdemServicoRepository.buscarParaAtualizar`).

## Contrato de API — Ordens de Serviço: status (F20)

Matriz, contrato e erros no [ADR-061](adr/ADR-061-validar-as-transicoes-de-status-da-os-num-mapa-unico-no-service-usado-pelo-patch-e-pelo-get.md); devolução de peças no [ADR-062](adr/ADR-062-devolver-as-pecas-no-cancelamento-da-os-com-um-ajuste-por-peca-na-mesma-transacao-sob-o-lock-da-os.md). Status: **proposto**; o código depende do aceite dos dois.

| Método e rota (sob `/api/v1/ordens-servico`) | Corpo | Sucesso |
|---|---|---|
| `PATCH /{id}/status` | campo `status` | 200, detalhe (ADR-059) |
| `GET /{id}/transicoes` | nenhum | 200, array de status permitidos agora; vazio em `ENTREGUE` e `CANCELADA` |

* As duas rotas leem o mesmo mapa (`service.TransicoesStatusOS`). O `GET` só orienta a tela; quem decide é o `PATCH`, sob o lock da OS.
* Transição recusada: 422 `OS_TRANSICAO_INVALIDA`. Corpo de zero byte, status ausente ou fora do enum: 400 com `erros[].campo` = `status`.
* O log `resultado=ACEITA` só sai depois do commit (ADR-061, regra 10).
* Cancelar grava um `AJUSTE` positivo por peça distinta, pelo `MovimentacaoEstoqueService.registrar`, na mesma transação do status.
* Sem dependência externa, contêiner ou migration nova: o C4 de contêineres não muda.

## Contrato de API — Clientes detalhe (F03b)

Decisões em [ADR-018](adr/ADR-018-guardar-cpf-e-endereco-do-cliente-como-colunas-opcionais.md) (colunas) e [ADR-019](adr/ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md) (404); PRD em `docs/product/F03b-clientes-detalhe.md`. Status: **proposto**, o ESPRESSO só começa depois do aceite dos dois ADRs.

`GET /api/v1/clientes/{id}` — autenticado (fora de `PUBLIC_PATHS`).

* `id`: `@PathVariable @Positive Long id`. Não numérico ou acima de `Long.MAX_VALUE` responde 400 por `MethodArgumentTypeMismatchException`; zero ou negativo responde 400 por `HandlerMethodValidationException`. Nos dois, `mensagem` é "Parametro invalido: id", sem o valor. Os handlers já existem; não há handler novo para o 400.
* Resposta 200, `dto.ClienteDetalheResponse` (record), exatamente 6 campos:

| Campo | Tipo | Nulo? | Regra |
|---|---|---|---|
| `id` | `Long` | não | chave técnica |
| `nome` | `String` | não | como gravado; cliente anonimizado sai "Cliente anonimizado" |
| `cpf` | `String` | sim | 11 dígitos, sem máscara (garantido pelo `CHECK` da V4). A máscara é da tela (D-C do PRD) |
| `telefone` | `String` | sim | só dígitos, como gravado; a formatação é da tela |
| `email` | `String` | sim | como gravado |
| `endereco` | `String` | sim | texto livre, campo único (ADR-018, D-B) |

* Campo nulo sai como `null`, presente no JSON. O projeto não configura `spring.jackson.default-property-inclusion` (lido em `application.yml` em 2026-11-17), então vale o padrão do Jackson, que inclui nulos. **Suposição** até o teste da US-CLI-DET-14 provar.
* Não saem `createdAt` nem `veiculos`. Veículos do cliente vêm de chamada própria da F04 (`GET /api/v1/clientes/{id}/veiculos`, rota já prevista em `arquitetura-backend.md`), decisão D-E do PRD, confirmada aqui: o detalhe não depende do módulo de veículos e não faz `JOIN`.
* `Cache-Control` com `no-store`: vem dos cabeçalhos padrão do Spring Security; o `SecurityConfig` não chama `headers()` (lido em 2026-11-17). O teste de controller afirma o cabeçalho (US-CLI-DET-02).

Exemplo (dados fictícios; CPF com dígito verificador inválido de propósito):

```json
{ "id": 7, "nome": "Ana Exemplo", "cpf": "12345678900", "telefone": "11912345678", "email": "ana@example.com", "endereco": "Rua Modelo, 100 - Jardim Exemplo" }
```

Erros, todos no formato do ADR-011:

| Status | Quando | Quem responde | `mensagem` |
|---|---|---|---|
| 400 | `id` não numérico, zero, negativo ou acima de `Long.MAX_VALUE` | handlers existentes | "Parametro invalido: id" |
| 401 | sem token, token malformado ou expirado | `RestAuthenticationEntryPoint`, antes do controller (o repositório não é consultado) | a do entry point |
| 404 | id numérico que não existe | `ClienteNaoEncontradoException` (ADR-019) | "Cliente nao encontrado" |
| 405 | `POST`, `PUT`, `PATCH` ou `DELETE` em `/api/v1/clientes/{id}` enquanto a F03d não existir | handler do ADR-017, com `Allow: GET` | "Metodo nao permitido" |
| 500 | falha inesperada | handler genérico; loga só a classe e o `path` | "Erro interno inesperado" |

Log (política, seções 6.1 e 6.3): uma linha INFO no service, depois de achar o cliente, exatamente `clientes.detalhar clienteId={} usuarioId={}` (`usuarioId` é o `sub` do JWT, como na F03a). Nunca nome, CPF (nem mascarado), telefone, e-mail, endereço, DTO ou entidade. O 404 não gera linha nesta proposta, igual ao 404 de rota (ADR-017). **O VIGIA decide** se a linha do 200 fica e se o 404 também deve gerar `clientes.detalhar.naoEncontrado clienteId={} usuarioId={}` para detectar varredura de ids. A máscara de `MascaraDadoPessoal` não é usada aqui, porque nenhum dos dois campos vai para o log.

Pontos de integração da F03b (todos em pacotes já existentes, ADR-001):

* `controller.ClienteController.detalhar(Long id, Jwt jwt)`: fino; chama o service e devolve `ResponseEntity.ok(...)`. OpenAPI com `@Operation` e `@ApiResponse` para 200 (`ClienteDetalheResponse`), 400, 401, 404 e 500 (`ErrorResponse`); `@Parameter` declara `id` inteiro positivo. O `@SecurityRequirement` da classe já cobre o Bearer.
* `service.ClienteService.detalhar(Long id, String usuarioId)`: `@Transactional(readOnly = true)`; `clienteRepository.findById(id)`, `orElseThrow(ClienteNaoEncontradoException::new)`, mapper e a linha de log.
* `repository.ClienteRepository`: sem método novo; `findById` vem do `JpaRepository` e é consulta parametrizada pela chave.
* `mapper.ClienteMapper.toDetalheResponse(Cliente)`: MapStruct. `toListResponse` não muda e continua sem `cpf` e `endereco`.
* `entity.Cliente`: ganha `cpf` e `endereco` depois da V4 (ADR-018, regra 5).
* `exception.RecursoNaoEncontradoException` (abstrata), `exception.ClienteNaoEncontradoException` e um handler 404 no `GlobalExceptionHandler` (ADR-019).
* App (F35 ou F08, conforme D-A): consome o contrato acima; a máscara do CPF na tela e o "Não informado" são da camada de apresentação. Mudança neste contrato exige alinhar com a F35 e com a F03d, que pré-preenche a edição com o CPF inteiro (G3 da F26).

## Contrato de API — Clientes criar (F03c)

Decisões em [ADR-021](adr/ADR-021-compartilhar-dto-de-entrada-clienterequest-entre-criar-e-editar.md) (DTO de entrada, validação e normalização) e [ADR-020](adr/ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md) (unicidade do CPF). Política de dados: `docs/security/politica-dados-pessoais-cliente.md` (revisão 3 do VIGIA). Status: **proposto**. O ESPRESSO só começa depois do aceite dos dois ADRs. O ramo depende da V4, que ainda não está na `main` (vem de `feat/f03b-clientes-detalhe`).

`POST /api/v1/clientes`, autenticado (fora de `PUBLIC_PATHS`), `Content-Type: application/json`.

* Corpo `dto.ClienteRequest` (record), 5 campos. Validação e normalização normativas na tabela do ADR-021. Em resumo: `nome` obrigatório, até 120; `telefone` obrigatório, 10 ou 11 dígitos, com ou sem máscara; `cpf` **obrigatório** (implementado assim, conforme o critério 2 do card; a P9 segue aberta para a pessoa confirmar, verificado na F09 pelo QA: sem `cpf` a API responde 400 `cpf e obrigatorio`), 11 dígitos, com ou sem máscara; `email` opcional, até 120, formato de e-mail; `endereco` opcional, até 255. Campo em branco vira `null` antes da validação. O banco recebe só dígitos em `cpf` e `telefone`.
* Campo desconhecido no JSON (ex.: `id`, `createdAt`) é ignorado, porque o record não o tem e o mapper não o lê (ADR-021, regra 4, achado E4). O id é sempre do `AUTO_INCREMENT`.
* Resposta 201 com `dto.ClienteDetalheResponse` (os mesmos 6 campos do detalhe da F03b, valores já normalizados), cabeçalho `Location: /api/v1/clientes/{id}` **relativo** e `Cache-Control` com `no-store` (padrão do Spring Security, como na F03b). Relativo porque o URI absoluto seria montado a partir do `Host` da requisição, que o cliente controla.
* CPF repetido: **409** com `mensagem` fixa `CPF ja cadastrado`, por decisão do VIGIA em 2026-11-18 (ADR-020, ainda "proposto" até o aceite da pessoa). Implementado na F03c com a `V6` (`uk_clientes_cpf`). Se a pessoa recusar o ADR-020, volta o 201 provisório: remover a V6, o `catch` do `ClienteService.gravar` e o handler do 409.
* Não idempotente: dois `POST` iguais criam dois clientes (com CPF vazio ou enquanto o índice não existir). A proteção contra toque duplo é da F35 (`docs/product/F35-recebido-da-F03c-criar-cliente.md`).

Exemplo (dados fictícios; CPF com dígito verificador inválido de propósito):

```json
{ "nome": "  Ana Exemplo ", "cpf": "123.456.789-00", "telefone": "(11) 91234-5678", "email": "ana@example.com", "endereco": "" }
```

Resposta 201:

```json
{ "id": 7, "nome": "Ana Exemplo", "cpf": "12345678900", "telefone": "11912345678", "email": "ana@example.com", "endereco": null }
```

Erros, todos no formato do ADR-011:

| Status | Quando | Quem responde | `mensagem` |
|---|---|---|---|
| 400 | campo inválido no `ClienteRequest` | `handleValidation` existente | mensagens fixas do ADR-021, unidas por "; ", sem ordem garantida e sem o valor rejeitado (ex.: "telefone deve ter 10 ou 11 digitos") |
| 400 | corpo ausente, JSON malformado ou tipo errado num campo | **handler novo** de `HttpMessageNotReadableException`, sem log | "Corpo da requisicao invalido" (fixa: a mensagem do Jackson ecoa trecho do corpo) |
| 401 | sem token, token malformado ou expirado | `RestAuthenticationEntryPoint`, antes do controller | a do entry point |
| 409 | CPF já cadastrado (ativo desde a F03c, ADR-020; verificado contra a API real) | `CpfJaCadastradoException` (ADR-020), sem log | "CPF ja cadastrado" |
| 415 | `Content-Type` diferente de JSON | **handler novo** de `HttpMediaTypeNotSupportedException`, sem log | "Tipo de conteudo nao suportado" |
| 500 | falha inesperada, inclusive violação de `CHECK` que escapou da validação | handler genérico; loga só a classe e o `path` | "Erro interno inesperado" |

Sem os dois handlers novos, JSON malformado e `Content-Type` errado caem hoje no handler genérico e respondem 500 com log de erro (lido no `GlobalExceptionHandler` em 2026-11-17). Os dois seguem o ADR-011 (mapeamento de status), do mesmo jeito que o ADR-017 acrescentou 404 e 405, sem ADR novo.

Log (política, revisão 3): uma linha INFO no service, depois do `saveAndFlush`, exatamente `clientes.criar clienteId={} usuarioId={}` (`usuarioId` é o `sub` do JWT). Nunca nome, CPF (nem mascarado), telefone, e-mail, endereço, `ClienteRequest` ou entidade. O 400 e o 409 não geram linha. `ClienteRequest.toString()` devolve só o nome do tipo (ADR-021, regra 5).

Pontos de integração da F03c (todos em pacotes já existentes, ADR-001):

* `controller.ClienteController.criar(@Valid @RequestBody ClienteRequest, Jwt)`: fino; chama o service e devolve `ResponseEntity.created(URI.create("/api/v1/clientes/" + id)).body(...)`. OpenAPI com `@ApiResponse` para 201, 400, 401, 409, 415 e 500.
* `service.ClienteService.criar(ClienteRequest, String usuarioId)`: `@Transactional`; mapper, método privado de gravação com `saveAndFlush` (ADR-020, regra 3, compartilhado com a F10), mapper de saída e a linha de log.
* `mapper.ClienteMapper.toEntity(ClienteRequest)`: com `unmappedTargetPolicy = ERROR`, ignora `id` e `createdAt`; métodos `@Named` `somenteDigitos` e `aparado` (ADR-021, regras 3 e 4).
* `repository.ClienteRepository`: sem método novo (`saveAndFlush` vem do `JpaRepository`); sem `existsByCpf` nem `findByCpf` (ADR-020, regra 6).
* `exception.GlobalExceptionHandler`: handlers de 400 (corpo ilegível) e 415; o de 409 (`ConflitoException`) só com o ADR-020.
* Migrations `V5__adicionar_check_telefone_em_clientes.sql` e `V6__adicionar_indice_unico_cpf_em_clientes.sql` (matriz acima). O logger `org.hibernate.orm.jdbc.error` fica em `OFF` no `application.yml`, porque o Hibernate loga o `Duplicate entry '<cpf>'` do MySQL. Nada muda no diagrama C4 de contêineres: a F03c não cria contêiner, fila nem dependência externa.
* App (F35): consome o contrato acima. Os pontos de tela que a F03c deixa para a F35 estão em `docs/product/F35-recebido-da-F03c-criar-cliente.md` (tarefa 17).

## Contrato de API — Clientes editar (F03d)

Decisões: [ADR-021](adr/ADR-021-compartilhar-dto-de-entrada-clienterequest-entre-criar-e-editar.md) (DTO e semântica de substituição inteira), [ADR-019](adr/ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md) (404), [ADR-020](adr/ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md) (CPF), [ADR-026](adr/ADR-026-garantir-email-unico-por-indice-na-v8-com-409-no-ponto-unico-de-gravacao.md) (email) e [ADR-027](adr/ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (deadlock). Política: `docs/security/politica-dados-pessoais-cliente.md`, revisão 6 (2.5, 6.7, seção 7 "API, edição" e 8.6). Status: **proposto**. O código de email espera a P16, e o resto do PUT não depende dela.

Referência de uso com requisições e respostas reais capturadas da API rodando: `docs/api/clientes.md`.

`PUT /api/v1/clientes/{id}`, autenticado (fora de `PUBLIC_PATHS`), `Content-Type: application/json`.

* `id`: `@PathVariable @Positive Long`, como no detalhe. É o único id que vale. `id`, `createdAt` ou qualquer outra propriedade do corpo é ignorada (o `ClienteRequest` não tem `id`).
* Corpo: o mesmo `dto.ClienteRequest` do POST, com as mesmas validações, sem DTO paralelo (ADR-021). Substituição inteira: opcional omitido ou em branco grava `NULL`.
* Resposta 200 com `dto.ClienteDetalheResponse` já com os valores gravados e `Cache-Control: no-store`.
* O contrato do POST não muda de formato. Com a P16 aceita, o POST passa a responder 409 `Email ja cadastrado` para email de outro cliente e grava o email com `A` a `Z` em minúsculas (ADR-026, "O que o cliente da API percebe no POST").

Erros, todos no formato do ADR-011 (`timestamp, status, erro, mensagem, path, erros[]`):

| Status | Quando | Quem responde | `mensagem` |
|---|---|---|---|
| 400 | campo inválido no `ClienteRequest`, `id` não positivo ou não numérico, corpo ilegível | handlers existentes | as do POST; sem o valor rejeitado |
| 401 | sem token, token malformado, expirado, de outra chave ou `alg: none` | `RestAuthenticationEntryPoint`, antes do controller | a do entry point |
| 404 | `id` sem cliente | `ClienteNaoEncontradoException` (ADR-019) | "Cliente nao encontrado" |
| 409 | CPF de outro cliente | `CpfJaCadastradoException` (ADR-020) | "CPF ja cadastrado" |
| 409 | email de outro cliente, sem diferença de caixa, acento ou espaço nas pontas | `EmailJaCadastradoException` (ADR-026) | "Email ja cadastrado" |
| 409 | deadlock ou espera de lock na corrida | handler de `PessimisticLockingFailureException` (ADR-027) | "Conflito de gravacao simultanea, tente novamente" |
| 415 | `Content-Type` diferente de JSON | handler existente | "Tipo de conteudo nao suportado" |

Nenhum 409 traz `erros[]` preenchido, o valor em conflito ou o id do outro cliente.

Pontos de integração da F03d (todos em pacotes já existentes, ADR-001):

* `controller.ClienteController.atualizar(@PathVariable @Positive Long id, @Valid @RequestBody ClienteRequest, Jwt)`: fino; `ResponseEntity.ok(clienteService.atualizar(id, request, jwt.getSubject()))`. OpenAPI com `@ApiResponse` para 200, 400, 401, 404, 409, 415 e 500. O exemplo de telefone troca para DDD que não existe (U9).
* `service.ClienteService.atualizar(Long id, ClienteRequest, String usuarioId)`: `@Transactional`. Faz `findById` (ausente: log `clientes.editar.naoEncontrado` e 404), copia os campos com `clienteMapper.atualizar(request, cliente)`, grava pelo mesmo `gravar` do ADR-020 e emite as linhas da 6.7. Nunca `new Cliente` nem `toEntity` com `setId` (U1).
* `mapper.ClienteMapper.atualizar(ClienteRequest, @MappingTarget Cliente)`: `unmappedTargetPolicy = ERROR`, ignora `id` e `createdAt`, e usa os mesmos `@Named` do `toEntity`, com `email` em `emailNormalizado` (ADR-026, regra 5).
* `exception.EmailJaCadastradoException` (ADR-026) e o handler de `PessimisticLockingFailureException` (ADR-027).
* Migration `V8__adicionar_indice_unico_email_em_clientes.sql` (matriz acima).
* Nada muda no diagrama C4 de contêineres: a F03d não cria contêiner, fila nem dependência externa.

## Contrato de API — Veículos (F04)

Decisões: [ADR-022](adr/ADR-022-normalizar-placa-no-dto-e-garantir-unicidade-pelo-indice-uk-veiculos-placa-da-v7.md) (placa), [ADR-023](adr/ADR-023-reportar-erros-de-campo-com-campo-e-chave-i18n-so-na-validacao-de-veiculo.md) (`erros[]` com chave), [ADR-024](adr/ADR-024-vincular-veiculo-ao-cliente-pela-rota-de-criacao-com-dono-imutavel-e-put-total.md) (vínculo e PUT total), [ADR-025](adr/ADR-025-devolver-historico-de-os-sempre-presente-e-vazio-ate-a-sprint-04.md) (`historicoOs`), [ADR-028](adr/ADR-028-rejeitar-ano-nao-inteiro-com-desserializador-no-campo-e-chave-por-lista-fixa.md) (`ano` estrito), mais ADR-019 (404) e ADR-027 (deadlock). Política: `docs/security/politica-dados-pessoais-cliente.md`, revisão 8 (seção 2.6). PRD: `docs/product/F04-veiculos.md` rev 2. Status: **proposto**. Referência de uso: `docs/api/veiculos.md`.

Schema conferido em 2026-11-19: `veiculos` vem da `V2__criar_schema_oficina.sql` e ganha `uk_veiculos_placa` e `ck_veiculos_placa_formato` na `V7__adicionar_indice_unico_e_check_de_placa_em_veiculos.sql`. A `V1__criar_tabela_usuarios.sql` não cria tabela de OS; `ordens_servico` vem da V2, sem coluna de data e sem código que grave nela.

| Rota (autenticada) | Corpo | Sucesso |
|---|---|---|
| `POST /api/v1/clientes/{clienteId}/veiculos` | `VeiculoRequest` (JSON) | 201, `VeiculoResponse`, `Location` relativa `/api/v1/veiculos/{id}` |
| `GET /api/v1/clientes/{clienteId}/veiculos` | nenhum | 200, lista de `VeiculoListResponse` (`id`, `placa`, `marca`, `modelo`) por `placa` e `id` |
| `GET /api/v1/veiculos/{id}` | nenhum | 200, `VeiculoDetalheResponse` com `clienteId`, `clienteNome` e `historicoOs: []` até a Sprint 04 |
| `PUT /api/v1/veiculos/{id}` | `VeiculoRequest` (JSON), substituição inteira | 200, `VeiculoResponse` |

`VeiculoRequest`: `placa` obrigatória, normalizada (sem hífen e espaço, `a`-`z` em maiúscula) e validada no padrão antigo ou Mercosul; `marca` e `modelo` obrigatórios, aparados, até 100; `ano` inteiro JSON obrigatório, de 1900 até o ano corrente + 1; `cor` opcional, aparada, até 40, e ausente ou em branco grava `NULL`. Não há campo de cliente nem de quilometragem; se vierem no corpo, são ignorados.

| Status | Quando | `mensagem` | `erros[]` |
|---|---|---|---|
| 400 | campo inválido no `VeiculoRequest` | chaves unidas por `; ` | um item por violação, com `campo` e `chave` `veiculo.form.*` (ADR-023) |
| 400 | `ano` não inteiro (`2015.9`, `2015.0`, `"2015"`, booleano, objeto, array, estouro) | `veiculo.form.ano.tipo` | um item, `campo` = `ano` (ADR-028) |
| 400 | corpo ilegível por outro motivo; id do caminho não positivo ou não numérico | texto fixo | vazio |
| 401 | sem token ou token inválido | a do entry point | vazio |
| 404 | cliente do caminho ou veículo inexistente | texto fixo (ADR-019) | vazio |
| 405, 415 | método ou `Content-Type` errados | texto fixo | vazio |
| 409 | placa de outro veículo | `veiculo.form.placa.duplicada` | um item, `campo` = `placa` (ADR-022) |
| 409 | deadlock ou espera de lock | texto fixo (ADR-027) | vazio |

Os erros de rota (400 de parâmetro, 404, 405 e 415) viram chave constante por tipo só se a F35 pedir, em ADR novo (ADR-023, regra 5). Nenhum erro devolve placa, valor rejeitado, id ou dono de outro veículo.

Pontos de integração (pacotes existentes, ADR-001): `controller.VeiculoController`, `service.VeiculoService` (`gravar` com tradução de `uk_veiculos_placa`), `repository.VeiculoRepository` (só `findByClienteIdOrderByPlacaAscIdAsc`, sem `existsByPlaca`), `mapper.VeiculoMapper` (`ReportingPolicy.ERROR`), `dto.VeiculoRequest`, `dto.VeiculoChaves`, `dto.AnoInteiroDeserializer` (novo, ADR-028), `exception.PlacaJaCadastradaException` e `exception.GlobalExceptionHandler` (mapa fixo do ADR-028). Nada muda no C4 de contêineres: sem contêiner, fila ou dependência externa nova.

## Threat model — detalhe, itens e desconto da OS (STRIDE, F19)

Onde o dado pessoal entra, circula e sai: nenhum entra, porque os corpos levam só ids, quantidade e desconto. Nome do cliente, placa e descrição do problema são lidos do banco, passam pelo service e pelo mapper e saem no corpo do `GET`, do `POST` e do `PATCH`, só para o app. Nunca vão para log, mensagem de erro nem motivo de movimentação. Base legal e retenção: `docs/security/lgpd-registro-dados-pessoais.md`.

| Ameaça (STRIDE) | Vetor | Mitigação | Risco residual |
|---|---|---|---|
| Spoofing | Chamar sem token, com token expirado ou de usuário inativo | Rotas fora de `PUBLIC_PATHS`; 401 antes do controller; `UsuarioAtivoValidator` recusa usuário inativo ou inexistente (ADR-058, código na `main`) | Token vazado de usuário ativo vale até expirar (ADR-004) |
| Tampering | Mandar `valorCobrado` ou `subtotal` no corpo; quantidade negativa para aumentar o saldo; `itemId` de outra OS | Preço lido do catálogo; `@Positive` com desserializador estrito; item buscado por `id` e `ordem.id`, com 404 | Quem edita o catálogo muda o preço dos itens futuros |
| Tampering (concorrência) | Duas requisições para passar do saldo ou deixar o desconto maior que a soma | Lock na OS e na peça, checagem sob lock (ADR-060) | Refatoração que leia antes do lock; coberta por IT |
| Repudiation | Negar baixa, remoção ou desconto | Movimentação imutável com autor e OS; log com `ordemId`, valores e `usuarioId` | Remoção de serviço e desconto só ficam no log, sem persistência |
| Information disclosure | Nome, placa ou descrição em log ou erro; custo da peça na resposta | DTO fechado sem custo; `toString()` só com id; mensagens fixas; `Cache-Control: no-store` | Descrição é texto livre e pode trazer dado que a API não detecta |
| Denial of service | Segurar o lock da mesma OS com muitas requisições; quantidade gigante | Espera de 3 s por lock e 409; limite de valor com 422 | Até 6 s por conexão do pool; sem rate limiting (backlog) |
| Elevation of privilege | FUNCIONARIO dar desconto em qualquer OS | Não se aplica: perfis sem diferença nesta fase (CLAUDE.md) | Aceito; reavaliar o desconto quando houver permissão por perfil |

## Threat model — status e cancelamento da OS (STRIDE, F20)

Tabelas STRIDE na seção "Ameaças e dado pessoal" do ADR-061 (rotas e log) e do ADR-062 (estoque). Nenhum dado pessoal novo entra. O detalhe da OS sai para o app como na F19, e a movimentação do cancelamento grava `usuario_id`, já inventariado. O log da transição leva só id da OS, origem, destino e resultado. Risco residual principal: transição sem cancelamento de peças não guarda autor.

## Threat model — veículos (STRIDE, F04)

Onde o dado pessoal entra, circula e sai. **Entra:** placa, marca, modelo, ano e cor pelo corpo do POST e do PUT, por HTTPS fora do ambiente local, digitados no balcão. A placa é dado pessoal do dono, e marca, modelo, ano e cor são dado pessoal por associação (política rev 8, base legal art. 7º, V; retenção pelo cliente dono, R1 ou R2; descarte com placa `ANON<id>`). **Circula:** só em memória, do `VeiculoRequest` (normalização e `strip` no construtor, `toString` fixo) para a entidade e para o `INSERT` ou `UPDATE` parametrizado. **Sai:** para o MySQL (`veiculos`) e de volta ao app no corpo do 201 ou do 200; o detalhe leva também `clienteNome`. Em log só vão `veiculoId`, `clienteId`, `usuarioId`, `total`, `placaAlterada` e a placa mascarada (`MascaraDadoPessoal.placa`). Nunca vão para log marca, modelo, ano, cor, nome do dono, corpo ou `getMessage()`. A placa nunca vai em URL.

```mermaid
flowchart LR
  app[App Expo F35] -- POST ou PUT JSON com Bearer JWT via HTTPS --> sec[Spring Security: 401 sem token]
  sec --> jk[Jackson: AnoInteiroDeserializer só no ano]
  jk --> dto[VeiculoRequest: normaliza placa, strip em marca, modelo e cor]
  dto --> val[Bean Validation: chaves veiculo.form.*]
  val --> svc[VeiculoService.gravar: log com placa mascarada]
  svc --> db[(MySQL veiculos: uk_veiculos_placa e ck_veiculos_placa_formato na V7)]
  svc -- 201 ou 200 com o veículo gravado --> app
```

| STRIDE | Ameaça | Controle | Risco residual |
|---|---|---|---|
| Spoofing | Chamar sem token ou com token inválido | Rotas fora de `PUBLIC_PATHS`; 401 antes do controller | Token vazado vale até expirar (ADR-004) e lê ou edita qualquer veículo |
| Tampering | Dono no corpo; id do corpo; quilometragem; placa fora do formato direto no banco; `ano` decimal ou texto | Dono e id só do caminho, mapper com `ReportingPolicy.ERROR` (ADR-024); `@Pattern` e `CHECK` com `'c'` (ADR-022); desserializador no `ano` (ADR-028) | Caractere de controle em marca, modelo e cor passa (Y3, backlog) |
| Tampering (corrida) | Dois cadastros simultâneos com a mesma placa; dois PUT do mesmo veículo | `uk_veiculos_placa` e 409 no `gravar` (ADR-022); deadlock vira 409 (ADR-027) | Última gravação vence entre PUT do mesmo veículo (sem `@Version`, V10) |
| Repudiation | Negar cadastro ou troca de placa | Linhas `veiculos.criar` e `veiculos.editar` com `usuarioId` e `placaAlterada` | Log não é trilha imutável; não guarda a placa anterior, por desenho |
| Information disclosure | Placa em log, no 409, na causa (1062 do MySQL), em URL, no `toString`; texto do Jackson refletido no 400 | Placa mascarada; 409 sem causa nem dono; rotas só com ids; `toString` fixos; handler do ADR-028 lê só o caminho e usa lista fixa | O 409 confirma que a placa existe na base (V7 da política, aceite nominal pendente); o 1062 da V7 no boot escreve a placa no log se houver duplicada (Y5, P17) |
| Denial of service | Corpo grande; inteiro gigante no `ano`; laço de cadastro | `@Size` nos textos; estouro do `ano` vira 400, nunca 500 (ADR-028); volume pequeno | Sem rate limiting (backlog, igual ao login) |
| Elevation of privilege | FUNCIONARIO editar placa de qualquer cliente | Não se aplica: perfis sem diferença nesta fase | A3 aceito |

## Threat model — edição de cliente (STRIDE, F03d)

Onde o dado pessoal entra, circula e sai: nome, CPF, telefone, email e endereço entram pelo corpo do `PUT`, por HTTPS fora do ambiente local. Circulam só em memória, do `ClienteRequest` para a entidade carregada. Saem para o MySQL, sobrescrevendo o valor anterior, que não fica guardado em lugar nenhum (política 2.5), e voltam ao app no corpo do 200. Nenhum vai para log: só `clienteId`, `usuarioId` e, no 409, `campo` (6.7). Base legal, finalidade e retenção: política, seções 2, 2.5 e 3.

| STRIDE | Ameaça | Controle | Risco residual |
|---|---|---|---|
| Spoofing | Editar sem token ou com token inválido | Rota fora de `PUBLIC_PATHS`; 401 antes do controller, sem tocar o banco | Token vazado ou de usuário desativado vale até expirar (ADR-004) e edita qualquer cliente (U5, P8); a parte do usuário desativado fecha com o ADR-058, proposto |
| Tampering | Id do corpo diferente do id do caminho; atribuição em massa (`createdAt`); PUT montado como entidade nova | Id só do caminho; record sem `id`; `findById` com `@MappingTarget` e `ReportingPolicy.ERROR` (U1) | `FAIL_ON_UNKNOWN_PROPERTIES` ligado no futuro muda a resposta para 400; o teste de ataque quebra e avisa |
| Tampering (corrida) | Duas edições simultâneas gravam o mesmo CPF ou email | Índices `uk_clientes_cpf` e `uk_clientes_email` (ADR-020, ADR-026); deadlock vira 409 (ADR-027) | Última gravação vence entre edições do mesmo cliente (sem `@Version`, fora do escopo) |
| Repudiation | Troca de contato sem rastro | Linha `clientes.editar clienteId usuarioId` depois do `saveAndFlush` | Sem valor anterior e sem lista de campos alterados, por desenho (R6 da política): a linha diz quem editou, não o que mudou |
| Information disclosure | CPF ou email no 409, no log ou na causa; 1062 com o valor | Exceções sem causa e com mensagem fixa; tradução pelo nome da restrição; loggers JDBC em `OFF`; corpo nunca logado | O 409 confirma que o valor já é de algum cliente (U8, P8) |
| Denial of service | Edições repetidas ou concorrentes | Volume pequeno; deadlock responde 409 e não 500 | Sem rate limiting (backlog, igual ao login) |
| Elevation of privilege | FUNCIONARIO editando CPF | Sem diferença de perfil por decisão do briefing | Revisar quando entrar permissão por perfil (U5) |


## Threat model — criação de cliente (STRIDE, F03c)

Onde o dado pessoal entra, circula e sai. **Entra:** é a primeira rota da API que grava dado pessoal de terceiro. Nome, telefone, CPF, e-mail e endereço chegam no corpo JSON por HTTPS, digitados no balcão pelo funcionário. O titular é o cliente da oficina, que não usa o app. **Circula:** só em memória. Passa pelo Jackson, pelo `ClienteRequest` (o `toString` não imprime campos), pelo Bean Validation (as mensagens não levam o valor), pelo mapper (normalização) e pela entidade `Cliente` (o builder também tem `toString` fixo, achado B1), e então vai para o `INSERT` parametrizado do Hibernate. **Sai:** grava no MySQL (`clientes`). Volta inteiro uma única vez, no corpo do 201, para o app que acabou de enviá-lo. Não sai em log (só `clienteId` e `usuarioId`), em mensagem de erro, no `Location` nem em exemplo do OpenAPI com dado real. Base legal, retenção e descarte: `docs/security/politica-dados-pessoais-cliente.md`, seção 2 (nome, telefone e e-mail: art. 7º, V; CPF: II, só com nota fiscal; endereço: II ou V). Retenção pelas regras R1 e R2 da seção 3 (proposta, P1). O aviso de privacidade no balcão (P4) continua pendente.

```mermaid
flowchart LR
  app["App Expo (F35)<br/>formulario, sem rascunho em disco"] -- "POST /api/v1/clientes<br/>Bearer JWT, HTTPS, JSON" --> sec["Spring Security<br/>401 sem token"]
  sec --> ctl["ClienteController<br/>@Valid ClienteRequest<br/>400 e 415 com mensagem fixa"]
  ctl --> svc["ClienteService.criar<br/>log: clienteId, usuarioId"]
  svc --> map["ClienteMapper.toEntity<br/>so digitos em cpf e telefone"]
  svc --> repo["ClienteRepository.saveAndFlush"]
  repo --> db[("MySQL clientes<br/>CHECK cpf V4, CHECK telefone V5<br/>UNIQUE uk_clientes_cpf V6")]
  svc -- "201 ClienteDetalheResponse<br/>Location relativo, no-store" --> app
```

| Ameaça (STRIDE) | Vetor na criação | Mitigação | Risco residual |
|---|---|---|---|
| Spoofing | Criar sem token, com token malformado ou expirado | Rota fora de `PUBLIC_PATHS`; 401 pelo entry point antes do controller | Token vazado vale até 7 dias (ADR-004) e grava em nome do usuário; token de usuário desativado continua valendo até expirar (E6), até o ADR-058, proposto, ser implementado |
| Tampering | Injeção SQL pelos campos; mass assignment de `id`/`createdAt`; dígito não ASCII ou separador estranho no CPF ou telefone; CPF ou telefone fora do formato direto no banco | `INSERT` parametrizado; record sem `id` e mapper com `unmappedTargetPolicy = ERROR`; regex fechada `[ .-]` ou `[ ().-]` com `[0-9]` ASCII, normalização só depois da validação (E3), provada em jshell no ADR-021; `CHECK` da V4 e da V5 como última barreira | `@Email` do Hibernate Validator é permissivo (aceita domínio sem ponto); nome só com NBSP passa o `@NotBlank` (ADR-021, riscos) |
| Repudiation | Negar ter cadastrado o cliente | Linha `clientes.criar clienteId usuarioId` | Log não é trilha de auditoria imutável nem persistida (fora de escopo); a tabela não tem `created_by` |
| Information disclosure | Dado pessoal em log, `toString`, mensagem de validação, erro do MySQL (1062 e 3819 ecoam valor ou nome de constraint), `Location` absoluto, cache | Log só com ids; `toString` fixos; mensagens do ADR-021 sem valor; 500 sem `getMessage()`; 400 de corpo ilegível com mensagem fixa; 409 sem causa anexada (ADR-020); `Location` relativo; `no-store` | Com o 409 ligado, o 409 confirma que um CPF existe na base (enumeração por usuário autenticado; ADR-020, riscos); o 201 devolve CPF inteiro a quem acabou de digitá-lo |
| Denial of service | Corpo enorme; criação em laço | `@Size` em todos os campos de texto; regex linear (200 mil caracteres em cerca de 10 ms, jshell) | O corpo é lido inteiro antes do `@Size`; limite de tamanho do corpo e rate limiting ficam fora de escopo (backlog, igual ao login), **não verificado** o limite padrão do Jackson 3 |
| Integridade (duplicidade) | Toque duplo, rede lenta ou repetição criam o mesmo cliente duas vezes | Botão desabilitado e trava no hook (F35); índice `uk_clientes_cpf` (V6, ADR-020) barra CPF repetido com 409 | Toque duplo com o mesmo CPF vira 409 na segunda chamada; resposta perdida depois do `INSERT` ainda leva a novo envio e a 409, sem duplicata |
| Elevation of privilege | FUNCIONARIO criar cliente | Não se aplica: perfis sem diferença nesta fase | A3 aceito |

## Threat model — detalhe de cliente (STRIDE, F03b)

Onde o dado pessoal entra, circula e sai. **Entra:** nesta fatia nada pessoal entra pela API; só o `id` (chave técnica) pelo caminho. CPF e endereço só passam a ser gravados pela F09 (F03c). **Circula:** do MySQL para a entidade `Cliente` em memória, dentro de uma transação só de leitura, e dela para o `ClienteDetalheResponse`. **Sai:** só no corpo da resposta 200, por HTTPS, para o app, que não grava em disco e mascara o CPF na tela. Não sai em log, em mensagem de erro, na lista da F03a nem em exemplo do OpenAPI com dado real. É a única rota da API que devolve CPF inteiro. Base legal, retenção e descarte: `docs/security/politica-dados-pessoais-cliente.md` (CPF com base II, obrigação fiscal; endereço II ou V).

```mermaid
flowchart LR
  app["App Expo (F35)<br/>mascara CPF na tela"] -- "GET /api/v1/clientes/{id}<br/>Bearer JWT, HTTPS" --> sec["Spring Security<br/>401 sem token"]
  sec --> ctl["ClienteController<br/>@Positive Long id"]
  ctl --> svc["ClienteService.detalhar<br/>log: clienteId, usuarioId"]
  svc --> repo["ClienteRepository.findById"]
  repo --> db[("MySQL clientes<br/>cpf, endereco (V4)")]
  svc -- "ClienteDetalheResponse<br/>6 campos, Cache-Control no-store" --> app
```

| Ameaça (STRIDE) | Vetor no detalhe | Mitigação | Risco residual |
|---|---|---|---|
| Spoofing | Chamar sem token, com token malformado ou expirado | Rota fora de `PUBLIC_PATHS`; 401 pelo entry point antes do controller, sem consultar o banco | Token vazado vale até 7 dias (ADR-004) e lê CPF inteiro |
| Tampering | `id` manipulado: texto, negativo, estouro, injeção | `Long` tipado e `@Positive`; `findById` parametrizado; 400 sem eco do valor | Nenhum relevante |
| Repudiation | Negar ter lido o CPF de alguém | Linha `clientes.detalhar clienteId usuarioId` (se o VIGIA mantiver) | Log não é trilha de auditoria imutável nem persistida (fora de escopo) |
| Information disclosure | CPF em log, em `toString`, em erro, em cache intermediário, em DTO largo | DTO com 6 campos; entidade sem `@ToString`; 404 com mensagem fixa (ADR-019); 500 sem `getMessage()`; `Cache-Control: no-store`; erro de `CHECK` do MySQL sem o valor (provado no ADR-018) | CPF inteiro chega a qualquer usuário autenticado (A3); captura de tela no aparelho está fora do controle da API |
| Information disclosure (enumeração) | Ids sequenciais: 200 contra 404 revela quais existem | Nenhuma específica | Não amplia exposição: a F03a já lista todos para qualquer token (A3) |
| Denial of service | Varredura de ids em laço | Consulta por chave primária, barata; volume pequeno | Sem rate limiting (backlog, igual ao login e à busca) |
| Elevation of privilege | FUNCIONARIO ler CPF | Não se aplica: perfis sem diferença nesta fase | A3 aceito; reavaliar o CPF inteiro no detalhe quando houver permissão por perfil (dúvida 3 do card) |

## Threat model — busca de clientes (STRIDE, F03a)

Onde o dado pessoal entra, circula e sai: o termo `q`, que pode ser nome, telefone ou email de um terceiro, entra pela query string por HTTPS. Ele circula só em memória no service e como parâmetro ligado no JPQL, e nunca vai para log nem para mensagem de erro. Nome, telefone e email dos clientes saem só no corpo da resposta 200, para o app, que não os grava em disco. Base legal, retenção e descarte: `docs/security/politica-dados-pessoais-cliente.md`.

| Ameaça (STRIDE) | Vetor na busca | Mitigação | Risco residual |
|---|---|---|---|
| Spoofing | Chamar sem token ou com token expirado | Rota fora de `PUBLIC_PATHS`; 401 pelo entry point | Token vazado vale até 7 dias (ADR-004) |
| Tampering | Injeção pelo termo; curinga para ampliar o resultado | JPQL com parâmetro ligado; escape com `!` e `ESCAPE` explícito; barra invertida literal, sem escape (ADR-017, achado A2 fechado com o VIGIA) | Cláusula `like` nova sem `ESCAPE` deixa curinga passar; coberto por `grep` e por um teste por cláusula |
| Repudiation | Negar extração da base | Linha de log `clientes.listar` com `usuarioId`, `total`, `page` e `size` | Sem auditoria persistida (fora de escopo) |
| Information disclosure | Termo em log, access log ou proxy; DTO largo; 500 com SQL; 404 ou 405 com detalhe | Log sem o termo; access log desligado ou só com `%U`; DTO com 4 campos; 500 com mensagem fixa; 404 e 405 com mensagem fixa e `path` sem query; sem token, toda rota responde 401 | Termo na query string fora da aplicação (A4) |
| Denial of service | `size` enorme; termo longo; varredura repetida; `page` gigante | `size` e `q` limitados a 100, com 400; volume pequeno (P2); `page` com deslocamento acima de 2.147.483.647 responde 200 só com a contagem (ADR-017, O3) | Sem rate limiting (backlog, igual ao login) |
| Elevation of privilege | FUNCIONARIO listar tudo | Não se aplica: perfis sem diferença nesta fase | A3, risco aceito: qualquer token percorre a base |

## Threat model — fluxo de login (STRIDE)

Onde o dado pessoal entra, circula e sai: `email`+`senha` entram pelo app via
HTTPS; `senha` é comparada em memória com `senha_hash` (BCrypt) e **nunca** é
gravada em claro nem logada; `senha_hash` repousa só no MySQL; o token sai para
o dispositivo e vive lá (logout local). Base legal/retenção na tabela LGPD do
PRD da F02.

| Ameaça (STRIDE) | Vetor no login | Mitigação nesta fatia | Risco residual |
|---|---|---|---|
| Spoofing | Enumeração de usuário; força bruta/credential stuffing | 401 genérico idêntico p/ email inexistente e senha errada; BCrypt | **Sem rate limiting/lockout** nesta fatia → força bruta possível. Backlog (VIGIA/ANCORA) |
| Tampering | Forjar/alterar JWT | HS256 validado por JwtDecoder (assinatura + exp); segredo ≥256 bits fora de código | Vazamento do segredo permite forjar token (mitigar: rotação = invalida todos) |
| Repudiation | Negar ação | Log de tentativa de login sem senha/segredo | Sem auditoria rica (fora de escopo) |
| Information disclosure | Vazar PII/segredo em log ou erro | Nunca logar senha/segredo/token; erro sem stack trace; DTO sem `senha_hash` | VIGIA valida mascaramento de log |
| Denial of service | Flood no /login | — | **Sem proteção** nesta fatia; backlog |
| Elevation of privilege | FUNCIONARIO agir como ADMIN | N/A — perfis sem diferença de permissão nesta fase (briefing) | Quando houver RBAC, revisitar (nova fatia) |

Transporte (HTTPS/TLS) é responsabilidade de infraestrutura (ANCORA); o threat
model assume terminação TLS antes da API. VIGIA valida este modelo na etapa
dele.

## Divergências do briefing / texto da fatia (registradas)

1. **"11 entidades" → 12**: o schema tem 12 tabelas; `Usuario` é necessária ao
   login. Ao final da F02, `entity` tem 12 classes ([[adr/ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes]]).
2. **"Migration V1" → V2 aditiva**: a V1 (usuarios) já foi aplicada pela F00; o
   schema da oficina entra como V2 para não quebrar o checksum do Flyway
   ([[adr/ADR-003-versionar-schema-com-flyway-migrations-aditivas]]).
3. **jjwt → oauth2-resource-server**: troca de biblioteca de JWT, pois a jjwt da
   F00 nunca foi usada e a fatia pede JwtEncoder/JwtDecoder
   ([[adr/ADR-004-autenticacao-stateless-via-jwt-hs256]]).
4. **Validação 422 → 400**: handler global passa a devolver 400 para Bean
   Validation ([[adr/ADR-011-handler-global-de-erro-e-mapeamento-de-status]]).
5. **Telas de Login/Perfil não entram na F02**: o backend (fundação + endpoint
   de login) é da F02; as telas são da **F30** (depende de F02 + F25), conforme
   o grafo de dependências do panorama. Decisão alinhada ao PRD (BUSSOLA já
   descopou as telas) e ao PRUMO. Não é um ADR (decisão de produto/planejamento,
   não técnica difícil de reverter).
6. **Schema V2 mínimo/incremental vs schema de referência completo**: a V2 não
   reproduz todas as colunas de `docs/script.sql` de uma vez; cria o esqueleto e
   deixa cada feature adicionar suas colunas por migration aditiva (matriz na seção
   "Reconciliação do schema com o script de referência"; fonte de verdade no
   [[adr/ADR-013-adotar-migrations-flyway-como-fonte-unica-de-verdade-do-schema]]). Aplicação direta de [[adr/ADR-003-versionar-schema-com-flyway-migrations-aditivas]];
   não abre ADR novo, mas fica registrado por afetar todas as features de negócio.
7. **Guia da casa (hexagonal) vs pacotes por camada**: o guia de convenções
   descreve arquitetura hexagonal (`domain`/`application`/`adapters`) como
   referência; o briefing da OP-002 restringe a "pacotes por camada e não por
   feature". Seguimos o briefing e o padrão já aplicado no repo
   ([[adr/ADR-001-organizar-pacotes-por-camada]], Opção C compara e descarta o
   hexagonal pelo custo desproporcional a uma oficina de pequeno porte). Divergência
   consciente do guia, registrada conforme a própria regra da casa.
8. **Utilitário de máscara em `security`**: o ADR-001 descreve `security` como autenticação JWT. A máscara de dado pessoal em log (F03a) entra no mesmo pacote, como controle transversal de proteção de dado, em vez de abrir um pacote `util` fora da estrutura canônica. A classe é fácil de mover e não muda fronteira de módulo, por isso não abre ADR.
9. **`arquitetura-backend.md` desatualizado em dois pontos do módulo Clientes** (achado na F03b, 2026-11-17). O exemplo de erro mostra a mensagem `Cliente com id 12 não encontrado`, e o ADR-019 manda mensagem fixa, sem o id. A lista de rotas inclui `DELETE /api/v1/clientes/{id}`, e a política de dados descarta cliente por anonimização, nunca por exclusão. Os ADRs e a política prevalecem (CLAUDE.md). A correção do texto fica com o PERGAMINHO ou o CARTOGRAFO numa entrega de documentação; não bloqueia a F03b.
14. **F17: nomes do envelope de página e dependência oculta da F05a** (achado na F17, 2026-11-24; os números 10 a 13 estão reservados aos itens do ramo `docs/f06a-cartografo-adrs`). A premissa 1 e os critérios 2, 4 e 5 da F17 usam `content` e `totalElements` e dizem que a F03a não foi entregue; vale o envelope `PaginaResponse` da F03a, lido pela tabela de correspondência do [ADR-040](adr/ADR-040-adotar-contrato-unico-de-paginacao-das-listagens.md) (DV1). O código da F17 usa `service.Paginacao`, que só existe no ramo da F05a (57bca0d): a F17 depende da F05a sem que o panorama mostre isso, e a tarefa 1 da F17 (branch a partir da `main`) só é cumprível depois desse merge (DV2). F03a e F05a não foram alteradas; as lacunas de teste de cada uma estão no ADR-040 (DV3, DV4).

10. **Tarefa 2 da F04 pede `existsByPlaca` e `existsByPlacaAndIdNot`; o repositório não tem** (2026-11-19). A unicidade é garantida só pelo índice `uk_veiculos_placa` da V7, com tradução no `gravar` (ADR-022, opções B e C descartadas pela corrida). O `UPDATE` da própria linha com a mesma placa não viola o índice, então o PUT não precisa se excluir.
11. **Pacote `exception` importa `dto` para o 400 de tipo do `ano`** (2026-11-19). O mapa fixo `VeiculoRequest.class` para `ano` e `VeiculoChaves.ANO_TIPO` fica no `GlobalExceptionHandler` (ADR-028), porque a lista fixa no código é condição do VIGIA (Y1). O ADR-001 não proíbe essa dependência, mas até aqui o handler não conhecia DTO. Campo novo com regra de tipo exige editar o mapa e o ADR-028.
12. **Caracteres de controle em marca, modelo e cor** (achado Y3 da política rev 8, 2026-11-19). O `strip()` do ADR-024 apara só as pontas; caracteres de controle no meio passam. Vai para o backlog técnico (validação comum de texto livre para cliente e veículo), sem bloquear a F04.
13. **Nome do esquema de segurança no OpenAPI** (F45, 2026-11-25, ARQ-10). O ADR-002, linha 44, cita `bearer-jwt`; o código usa `bearerAuth` (`OpenApiConfig.java:14`). A decisão (springdoc com esquema Bearer do ADR-004) não muda, e o ADR-002 é aceito e imutável. Vale o nome do código; quem citar o esquema usa `OpenApiConfig.BEARER_AUTH`.
14. **ADR-015 a 031 `Proposto` com o código já na `main`** (F45, 2026-11-25, ARQ-14). A regra da casa diz que nenhuma feature que depende de ADR começa com `Proposto`; o código das F03b a F04 e da F35 está na `main` (`00f3236`). Aceite ou rejeição de cada um é da pessoa dona do produto, com registro de data nesta tabela, até 2026-11-30. Enquanto não houver aceite, a F-API-5 (409 de cliente com `erros[]`) não começa.
15. **Código da F35 entrou na `main` por PR de documentação** (F45, 2026-11-25, ARQ-15). A #36 (`feat/f35-front-clientes-veiculos`) foi mesclada em `docs/f35-cartografo-adrs`, que entrou na `main` pela #34. Fica como ressalva do PO; os próximos ramos de feature abrem PR contra a `main`. Detalhe em `F45-conformidade-adr-clientes-veiculos.md`.
16. **F06a, nome do DTO**: o card e o PRD dizem `OrdemServicoResumoResponse`; vale `OrdemServicoListResponse`, padrão de `ClienteListResponse`, `ServicoListResponse` e `PecaListResponse` (ADR-037, como o ADR-034 fez na F17).
17. **F06a, handler de `status` inválido**: as tarefas 4 e 6 do card pedem tratamento próprio; o `MethodArgumentTypeMismatchException` já responde 400 só com o nome do parâmetro, então não há handler novo, só teste (ADR-037).
18. **F06a, decisões D7 e D8 do PRD**: D7 sugeria data e hora sem fuso no fuso do servidor; o ADR-039 propõe `Instant` em UTC com `Z`. D8 sugeria converter a collation de `veiculos`; o ADR-037 não converte, porque a placa já chega em maiúsculas ASCII nos dois lados (V7 da F04). Recomendação do CARTOGRAFO em 2026-12-23: manter as duas como estão na `main`. As duas ficam para o aceite da pessoa.
19. **F06a, normalização da placa**: o PRD pede escapar o padrão de placa; o ADR-037 aceita só `[A-Z0-9]` depois de tirar hífen e espaço, o que dá o mesmo resultado para toda placa que a V7 aceita e dispensa o escape.
20. **F19, número do ADR de subtotal** (2026-12-24): o card cita o ADR-003 para a coluna gerada; a decisão está no ADR-005. Vale o ADR-005.
21. **F19, `ESTOQUE_INSUFICIENTE` com dois status** (2026-12-24): 400 em `POST /pecas/{id}/movimentacoes` (ADR-055, regra 7) e 422 na inclusão de peça na OS (critério 8 da F19). O código é o mesmo; o status depende da rota (ADR-059, regra 9).
22. **F19, 400 com texto em vez de chave** (2026-12-24): o critério 22 pede mensagem em pt-BR; a OS segue o padrão da F18, com `erros[].chave` nula, diferente do Catálogo (ADR-055). O app decide por `codigo` e `campo` (ADR-059, regra 5).
23. **F19, erro fora do card** (2026-12-24): `OS_VALOR_ACIMA_DO_LIMITE` (422) evita um 500 quando a soma passa de `DECIMAL(10,2)`. A BUSSOLA pode recusar no aceite do ADR-059.
24. **F19, `StatusOS` completo antes da Sprint 04 fechar o fluxo** (2026-12-24): o enum ganha os sete status na F19 porque a trava de edição precisa deles; as transições continuam na F20. O filtro `status` da F06a passa a aceitar os cinco novos.
25. **F20, cancelar OS `FINALIZADA`** (2026-12-24): o card recusa; o CLAUDE.md e o protótipo F28 (D2) permitem. Vale o card até a pessoa dona do produto responder (ADR-061, T1). O CLAUDE.md e o F28 não foram alterados.
26. **F20, `data_fechamento` sem dona efetiva** (2026-12-24): o ADR-038 e a matriz de reconciliação a atribuem à F20, mas o card não a pede. Sem ela, a retenção de 5 anos após `ENTREGUE` ou `CANCELADA` não é calculável, e a data não se recupera depois. Decidir antes do merge: proposta no ADR-063.
27. **F20, "chave de mensagem"** (2026-12-24): o card pede chave; a API não tem `MessageSource`. Vale o `codigo` do erro como chave estável e o texto numa constante única (ADR-061).
28. **F20, log sem `usuarioId`** (2026-12-24): o card limita a linha a quatro campos, ao contrário das escritas da F19 (ADR-061, risco residual 1).
29. **F20, "corpo vazio" do STS-03** (2026-12-24): definido na revisão humana. Corpo de zero byte deve responder 400 `VALIDACAO_CAMPO` com `erros[].campo` = `status`, só nesta rota (ADR-061, regra 6). As outras rotas seguem com `CORPO_INVALIDO`.
30. **Log de estoque antes do commit** (2026-12-24): `estoque.movimentar` (F16) sai mesmo quando a transação é desfeita. Não afeta o banco; correção em card próprio (ADR-062, risco residual 4).

## Sem Springfox

Não há Springfox neste repositório ([[adr/ADR-002-documentar-api-com-springdoc-openapi]]);
a documentação é springdoc desde a F00. A restrição do briefing ("Springfox
2.9.2 sai do pom") refere-se ao repositório de referência externo, não a
`op-002/apps/api`.
