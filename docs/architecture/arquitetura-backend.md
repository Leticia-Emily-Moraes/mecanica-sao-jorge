# Arquitetura do Back-end — Mecânica São Jorge

Complementa o `CLAUDE.md`. Não repete decisões já fechadas lá (stack, modelo de dados, status de OS, segurança) — detalha a estrutura de pastas, responsabilidade de cada uma e o padrão de classes por módulo.

> Nota sobre o pedido original: organização por feature e arquitetura pronta para microsserviços/multi-tenant/filas/cache foram avaliados e **não adotados**, por contrariarem decisões já justificadas no `CLAUDE.md` (pacotes por camada para projeto de uma pessoa só, complexidade proporcional ao porte do negócio). Este documento segue as decisões existentes.
>
> Nota de versão: este documento foi escrito antes da fundação F00 (`apps/api`). A stack real hoje é Java 21 + Spring Boot 4.1.0 e o schema evolui por migrations Flyway em `apps/api/src/main/resources/db/migration` — onde o texto abaixo divergir do código ou dos ADRs em `docs/architecture/adr/`, o código e os ADRs valem. Em especial: a estrutura canônica de pacotes é a do ADR-001 (sem `service/interfaces` + `service/impl`, sem `util`; enums de domínio no pacote `entity`) e a fonte única do schema é o Flyway (ADR-013).

---

## 1. Estrutura de pastas (por camada)

Pacote raiz real do projeto: `br.com.mecanicasaojorge.api` (em `apps/api/src/main/java`).

```
br.com.mecanicasaojorge.api
├── config
├── controller
├── dto
│   ├── request
│   └── response
├── entity
├── repository
├── service
│   ├── interfaces
│   └── impl
├── mapper
├── exception
├── security
├── util
└── enums
```

A pasta `model` que existe hoje no projeto deve ser renomeada para `entity` (mais explícito sobre o papel JPA da classe) quando os controllers genéricos forem reescritos — ver "Pendências conhecidas" no `CLAUDE.md`.

### config

Responsabilidade: configuração de beans do Spring (CORS, OpenAPI/Swagger, JWT filter chain, Jackson, MapStruct se precisar de bean central).

Quando usar: qualquer `@Configuration` ou `@Bean` que não pertença a um domínio específico.

Exemplos: `OpenApiConfig`, `SecurityConfig`, `CorsConfig`.

Pode depender de: `security`, `enums`.
Não pode depender de: `controller`, `service`, `repository` (configuração não conhece regra de negócio).

### controller

Responsabilidade: receber requisição HTTP, validar entrada (via `@Valid`), chamar o service, devolver `ResponseEntity` com o DTO de resposta. Nenhuma regra de negócio.

Exemplos: `ClienteController`, `VeiculoController`, `OrdemServicoController`.

Pode depender de: `service.interfaces`, `dto`, `mapper` (se a conversão DTO↔Entity for feita aqui em casos simples, embora o padrão do projeto prefira fazer isso no service).
Não pode depender de: `repository`, `entity` diretamente.

### dto/request, dto/response

Responsabilidade: contrato público da API. Nunca expor `entity` diretamente (decisão já no `CLAUDE.md`).

Exemplos: `ClienteRequestDTO`, `ClienteUpdateDTO`, `ClienteResponseDTO`, `OrdemServicoResponseDTO` (agregando dados de serviços/peças congelados no momento da venda).

Pode depender de: `enums`, Bean Validation.
Não pode depender de: `entity`, `repository`, `service`.

### entity

Responsabilidade: mapeamento JPA. Reflete o schema criado pelas migrations Flyway (`apps/api/src/main/resources/db/migration`), fonte única de verdade (ADR-013).

Exemplos: `Cliente`, `Veiculo`, `OrdemServico`, `Servico`, `Peca`, `MovimentacaoEstoque`, `Parcela`, `Pagamento`, `Financeiro`, `Usuario`.

Pode depender de: `enums` (ex.: `StatusOrdemServico` com `@Enumerated(EnumType.STRING)`).
Não pode depender de: `dto`, `controller`, `service`.

### repository

Responsabilidade: acesso a dados via Spring Data JPA. Queries derivadas ou `@Query` quando necessário.

Exemplos: `ClienteRepository`, `OrdemServicoRepository`, `ParcelaRepository`.

Pode depender de: `entity`.
Não pode depender de: `dto`, `controller`, `service`.

### service/interfaces, service/impl

Responsabilidade: toda regra de negócio (transições de status de OS, cálculo de status de parcela em runtime, geração de `Financeiro` a cada pagamento real, validações de domínio). Orquestra repositórios e mappers.

Exemplos: `OrdemServicoService` (interface) / `OrdemServicoServiceImpl`, `ParcelaService` / `ParcelaServiceImpl`.

Pode depender de: `repository`, `entity`, `mapper`, `dto`, `exception`, outros services (ex.: `OrdemServicoService` usa `ClienteService`, `VeiculoService`).
Não pode depender de: `controller`.

### mapper

Responsabilidade: conversão DTO↔Entity via MapStruct. Interfaces com `@Mapper(componentModel = "spring")`.

Exemplos: `ClienteMapper`, `OrdemServicoMapper`.

Pode depender de: `entity`, `dto`.
Não pode depender de: `service`, `controller`, `repository`.

### exception

Responsabilidade: exceções de domínio + handler global.

Exemplos: `RecursoNaoEncontradoException`, `RegraDeNegocioException`, `GlobalExceptionHandler` (`@RestControllerAdvice`), `ApiErrorResponse` (formato padrão de erro).

Padrão de resposta de erro sugerido:

```json
{
  "timestamp": "2026-06-30T10:00:00",
  "status": 404,
  "erro": "Recurso não encontrado",
  "mensagem": "Cliente com id 12 não encontrado",
  "path": "/api/v1/clientes/12"
}
```

### security

Responsabilidade: autenticação JWT (stateless), filtro de autenticação, geração/validação de token, `UserDetailsService`.

Exemplos: `JwtTokenProvider`, `JwtAuthenticationFilter`, `UsuarioDetailsService`.

Pode depender de: `entity` (Usuario), `repository` (UsuarioRepository), `enums` (Perfil).

### util / enums

`util`: classes estáticas de apoio (ex.: formatação de documento, geração de número de OS). Evitar virar "classe lixo" — só o que não tem dono natural em outra camada.

`enums`: `StatusOrdemServico`, `StatusParcela` (calculado em runtime, não persistido — usado só como retorno de DTO), `Perfil`, `TipoMovimentacaoEstoque`, `FormaPagamento`.

---

## 2. Por camada vs. por feature — por que por camada aqui

| Critério | Por camada (adotado) | Por feature/domínio |
|---|---|---|
| Times paralelos | Não traz benefício (1 desenvolvedora) | Vantagem real com vários times |
| Módulos muito acoplados (OS usa Cliente+Veículo+Serviço+Peça) | Imports diretos, sem fricção | Geraria import cruzado entre pastas de feature, anulando o isolamento que a separação prometeria |
| Curva de navegação no IDE | Mais arquivos por pasta, mas previsível | Encapsula melhor por domínio, pior quando domínios se misturam |
| Custo de migrar depois | Baixo — Spring não amarra a isso | N/A |

Conclusão mantida do `CLAUDE.md`: por camada agora; se o projeto crescer para múltiplos desenvolvedores ou virar SaaS multi-tenant, reavaliar nesse momento — não antes, para não pagar custo de complexidade sem benefício atual.

---

## 3. Classes por módulo

### Cliente
`ClienteController`, `ClienteService` (interface), `ClienteServiceImpl`, `ClienteRepository`, `Cliente` (entity), `ClienteMapper`, `ClienteRequestDTO`, `ClienteUpdateDTO`, `ClienteResponseDTO`.

### Veículo
`VeiculoController`, `VeiculoService`/`VeiculoServiceImpl`, `VeiculoRepository`, `Veiculo`, `VeiculoMapper`, `VeiculoRequestDTO`, `VeiculoResponseDTO`. Relaciona-se com `Cliente` (N veículos por cliente).

### Serviço (catálogo)
`ServicoController`, `ServicoService`/`Impl`, `ServicoRepository`, `Servico`, `ServicoMapper`, `ServicoRequestDTO`, `ServicoResponseDTO`.

Entregue na F11 (criação): `ServicoController.criar`, `ServicoService.criar` (consulta `ServicoRepository.existsByNome` e ponto único de gravação `gravar`), `ServicoMapper.toEntity`/`toResponse`, `ServicoRequest` e `ServicoResponse` (os nomes finais, no lugar de `*DTO`), `ServicoNomeDuplicadoException` e `CodigoErro` (ADR-041). Migration `V12__adicionar_indice_unico_e_check_de_pontas_em_nome_de_servicos.sql` (ADR-048): `uk_servicos_nome` e `ck_servicos_nome_sem_espaco_nas_pontas`.

#### Contrato: `POST /api/v1/servicos` (F11, ADR-048)

Exige JWT. Corpo: `nome` (1 a 100 caracteres depois de aparar as pontas), `valorPadraoMaoObra` (maior que zero, até 99999999.99, no máximo 2 casas) e `tempoEstimadoHoras` (horas decimais, maior que zero, até 999.99, no máximo 2 casas; 1.5 = 90 minutos). `ativo` e `id` no corpo são ignorados. Resposta 201 com `Location: /api/v1/servicos/{id}` e `ServicoResponse` (`id`, `nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras`, `ativo` sempre `true`). O nome é único entre ativos e inativos, sem diferenciar caixa nem acento (collation `utf8mb4_0900_ai_ci`, a mesma do índice).

Erros no formato padrão, com `codigo` estável e `erros[]` com `campo` e `chave`: 400 `VALIDACAO_CAMPO` (chaves `servico.form.nome.obrigatorio`, `servico.form.nome.tamanho`, `servico.form.valorPadraoMaoObra.invalido`, `servico.form.tempoEstimadoHoras.invalido`), 400 `CORPO_INVALIDO` (JSON malformado ou de tipo errado), 401 `NAO_AUTENTICADO`, 409 `SERVICO_NOME_DUPLICADO` (campo `nome`, chave `servico.form.nome.duplicado`), 409 `GRAVACAO_SIMULTANEA` (deadlock ou espera de lock), 415 `TIPO_CONTEUDO_NAO_SUPORTADO` e 500 `ERRO_INTERNO`.

### Peça (catálogo + estoque)
`PecaController`, `PecaService`/`Impl`, `PecaRepository`, `Peca`, `PecaMapper`, `PecaRequestDTO`, `PecaResponseDTO`. Estoque tratado por `MovimentacaoEstoqueService` (entrada/saída/ajuste), não dentro do próprio `PecaService`, para manter responsabilidade única.

Entregue na F17 (listagem): `PecaController`, `PecaService` (classe concreta, sem interface), `PecaRepository.buscar`, `PecaMapper`, `PecaListResponse` (o nome `PecaResponse` fica livre para a F14) e `service.EstoqueMinimo` (função pura `atingido(quantidade, minimo)`, ADR-035, reaproveitada pela F16). Migration `V10__adicionar_nome_em_pecas.sql` (ADR-036).

#### Contrato: `GET /api/v1/pecas` (F17, ADR-034)

Exige JWT. Parâmetros: `q` (opcional, até 100 caracteres, aparado; trecho de `nome` ou `codigo`, sem diferenciar caixa e acento; `%`, `_` e `!` valem como texto), `page` (base 0, padrão 0, mínimo 0), `size` (padrão 20, de 1 a 100). Ordem por `nome` e depois `id`. Não filtra por `ativo`. Página além do fim devolve 200 com `itens` vazio e o total real.

Exemplos abaixo: respostas reais do `GET /api/v1/pecas` rodando contra MySQL 8.4 (Testcontainers), com duas peças inseridas ("Filtro de óleo", `FO-100`, estoque 5, mínimo 5; "Pastilha de freio", `PF-200`, estoque 10, mínimo 5). Capturadas em 2026-11-24 com um IT temporário, já removido; o JSON foi só reformatado. Só o `timestamp` varia a cada chamada.

Requisição:

```http
GET /api/v1/pecas?page=0&size=20 HTTP/1.1
Authorization: Bearer <token>
```

Resposta 200 (envelope do ADR-017):

```json
{
  "itens": [
    {
      "id": 1,
      "nome": "Filtro de óleo",
      "codigo": "FO-100",
      "precoVenda": 25.00,
      "quantidadeEstoque": 5,
      "estoqueMinimo": 5,
      "estoqueBaixo": true
    },
    {
      "id": 2,
      "nome": "Pastilha de freio",
      "codigo": "PF-200",
      "precoVenda": 25.00,
      "quantidadeEstoque": 10,
      "estoqueMinimo": 5,
      "estoqueBaixo": false
    }
  ],
  "pagina": 0,
  "tamanho": 20,
  "totalItens": 2,
  "totalPaginas": 1
}
```

`estoqueBaixo` = `quantidadeEstoque <= estoqueMinimo`, calculado a cada requisição e nunca gravado. O item não traz `custo` nem `ativo`.

Com `?q=pf-2` a resposta traz só a segunda peça (`totalItens` 1). Sem correspondência, vem `"itens": []` e `"totalItens": 0`, com status 200.

Erros, todos no formato padrão (`timestamp`, `status`, `erro`, `mensagem`, `path`):

| Status | Quando | Requisição | Corpo real |
|---|---|---|---|
| 400 | `size` fora de 1–100, `page` negativo ou não numérico ou acima do limite de `int`, `q` com mais de 100 caracteres | `GET /api/v1/pecas?size=101` | `{"timestamp":"2026-11-24T12:31:59.04266-03:00","status":400,"erro":"Bad Request","mensagem":"Parametro invalido: size","path":"/api/v1/pecas"}` |
| 401 | sem token ou com token inválido | `GET /api/v1/pecas` sem `Authorization` | `{"timestamp":"2026-11-24T12:31:59.056578-03:00","status":401,"erro":"Unauthorized","mensagem":"Nao autenticado","path":"/api/v1/pecas"}` |
| 500 | falha na consulta | `GET /api/v1/pecas` com falha de banco simulada | `{"timestamp":"2026-11-24T12:31:59.087169-03:00","status":500,"erro":"Internal Server Error","mensagem":"Erro interno inesperado","path":"/api/v1/pecas"}` |

A mensagem do 400 nomeia o parâmetro (`size`, `page` ou `q`) e nunca repete o valor enviado. O 500 não traz stack trace nem texto do banco; ambos são conferidos no `PecaListagemIT`.

O 401 de token presente mas inválido (malformado, assinado por outra chave, expirado) é coberto por `shouldReturnUnauthorizedInStandardFormatWhenTokenIsInvalid` no `PecaListagemIT`. Não coberto: `alg: none`, cabeçalho sem `Bearer` e token vazio.

O 500 da tabela acima é **simulado** no service (`doThrow`), não uma falha real do MySQL. A prova com o banco parado é o cenário US-CAT-17c do PRD (`docs/product/F17-pecas-listar.md`), ainda não executado.

Os critérios da F17 foram reescritos com os nomes do contrato (`itens`, `totalItens`, `totalPaginas`) na revisão de 2026-11-26. Para textos antigos: `content` = `itens`, `totalElements` = `totalItens`, `totalPages` = `totalPaginas`.

### Ordem de Serviço
`OrdemServicoController`, `OrdemServicoService`/`Impl`, `OrdemServicoRepository`, `OrdemServico` (+ entidades de junção `OrdemServicoServico`, `OrdemServicoPeca` que congelam valor no momento da venda), `OrdemServicoMapper`, `OrdemServicoRequestDTO`, `OrdemServicoResponseDTO`, `AtualizarStatusOrdemServicoDTO`. Validação de transição de status fica no service (`StatusOrdemServico`), nunca no controller.

Entregue na F06a (listagem): `OrdemServicoController`, `OrdemServicoService` (classe concreta), `OrdemServicoRepository.buscar` (`join fetch` de cliente e veículo, com contagem própria), `OrdemServicoMapper`, `OrdemServicoListResponse` (o card pedia `OrdemServicoResumoResponse`; vale o nome do ADR-037), `ClienteResumo` e `VeiculoResumo`. Migration `V11__adicionar_datas_em_ordens_servico.sql` (ADR-038). Referência completa com exemplos reais: [`docs/api/ordens-servico.md`](../api/ordens-servico.md).

#### Contrato: `GET /api/v1/ordens-servico` (F06a, ADR-037)

Exige JWT. Parâmetros: `status` (nome exato de `StatusOS`), `q` (até 100 caracteres; trecho do nome do cliente ou da placa, sem diferenciar caixa, hífen da placa ignorado), `page` (base 0, padrão 0) e `size` (padrão 20, de 1 a 100). Ordem fixa: `dataAbertura` e depois `id`, ambos decrescentes. Resposta 200 no envelope do ADR-017 (`itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`). Cada item traz `id`, `status`, `dataAbertura` (UTC), `previsaoEntrega` (`null` sem previsão), `valorTotal`, `cliente {id, nome}` e `veiculo {id, placa, modelo}`. Erros no formato padrão: 400 (`Parametro invalido: <nome>`), 401 e 500.

### Financeiro / Pagamentos
`ParcelaController`, `ParcelaService`/`Impl`, `ParcelaRepository`, `Parcela`, `ParcelaResponseDTO` (com `StatusParcela` calculado em runtime, não persistido).

Entregue na F07a (listagem): `ParcelaController`, `ParcelaService` (classe concreta), `CalculoStatusParcela`, `ParcelaRepository.buscarPorSituacao`, `ParcelaSaldo` (projeção), `ParcelaListResponse` (o `ParcelaResponse` é a saída da geração, F21) e `StatusParcela` no pacote `entity`. Sem migration.

#### Contrato: `GET /api/v1/parcelas` (F07a)

Exige JWT. Parâmetros: `status` (`PENDENTE`, `PARCIAL`, `PAGO`, `ATRASADO`; sem ele vêm só as em aberto), `page` (base 0, padrão 0) e `size` (padrão 20; acima de 100 é reduzido a 100, diferente das demais listagens, que respondem 400). Ordem fixa: `vencimento` e `id`, crescentes. Resposta 200 no envelope do ADR-017 (`itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`). Cada item traz `id`, `ordemServicoId`, `clienteNome`, `numeroParcela`, `totalParcelas`, `vencimento`, `valorPrevisto`, `valorPago`, `saldo` e `status`. Erros no formato padrão: 400, 401 e 500.

Status, nesta ordem de precedência: `PAGO` (pago >= previsto), `ATRASADO` (vencimento anterior a hoje em `America/Sao_Paulo`), `PARCIAL` (pago > 0), `PENDENTE`. `saldo = max(previsto - pago, 0)`. A precedência existe só em `CalculoStatusParcela`; o banco calcula os três fatos e filtra pelos códigos que o service informa. Um estorno futuro (sem card) terá de ignorar pagamentos cancelados na subconsulta de `ParcelaRepository`.

`GET /api/v1/parcelas/resumo` (F52, `docs/api/parcelas.md`): totais das parcelas em aberto por consulta agregada (`ParcelaRepository.somarPorSituacao`, projeção `ParcelaSomas`), sobre o mesmo recorte e relógio da listagem. O saldo é calculado só em `CalculoStatusParcela.saldo`. Uma futura rota `/parcelas/{id}` não captura `resumo`: o Spring prioriza o trecho literal.

Implementado na F22 (registro de pagamento): `ParcelaPagamentoController`, `PagamentoService` e `FinanceiroService` (classes concretas), `PagamentoRepository`, `FinanceiroRepository`, `ParcelaRepository.buscarParaAtualizar`, `PagamentoCreateRequest`, `PagamentoResponse` e `PagamentoMapper`. Reusa `Pagamento`, `FormaPagamento`, `Financeiro`, `TipoLancamento` e `CalculoStatusParcela`. O cálculo de `saldo` fica em `CalculoStatusParcela`, num lugar só. Migration V17 (ADR-064).

#### Contrato: `POST /api/v1/parcelas/{id}/pagamentos` (F22, ADR-064 e ADR-065)

Exige JWT. Transação única com o lançamento (ADR-064) e lock na parcela (ADR-065).

| Campo de entrada | Regra |
|---|---|
| `valor` | obrigatório, número JSON maior que zero, até 8 inteiros e 2 casas. Zero à direita conta como casa: `10.000` é recusado |
| `formaPagamento` | obrigatório, texto exato: `DINHEIRO`, `PIX`, `CARTAO` ou `BOLETO`. `forma_pagamento` também é aceito |
| `data` | opcional, `AAAA-MM-DD`; ausente ou `null` é hoje em `America/Sao_Paulo`; não pode ser futura; ano a partir de 1000, o mínimo do `DATE` do MySQL |

Resposta 201 (exemplo ilustrativo):

```json
{
  "id": 7,
  "valor": 60.00,
  "formaPagamento": "PIX",
  "data": "2026-12-24",
  "lancamentoId": 12,
  "parcela": {"id": 3, "valorPrevisto": 100.00, "valorPago": 60.00, "saldo": 40.00, "status": "PARCIAL"}
}
```

`parcela` traz o estado depois do pagamento. Os nomes seguem o `GET /api/v1/parcelas`: o `total_pago` do card é `valorPago`, e o `saldo_restante` é `saldo`.

Cabeçalho opcional `Idempotency-Key` (F43): UUID no formato `8-4-4-4-12`. Mesma chave com o mesmo conteúdo (parcela, `valor`, `formaPagamento` e `data` como enviada) devolve 201 com o corpo original, sem gravar, mesmo com a parcela já quitada. Outro conteúdo ou outra parcela devolve 422 `CHAVE_IDEMPOTENCIA_REUTILIZADA`; chave fora do formato, 400 `VALIDACAO_CAMPO` no campo `Idempotency-Key`. A chave fica em `pagamentos` com índice único (V22) e só é gravada quando o envio dá certo.

| Status | Código | Quando | Mensagem |
|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | `valor` zero ou negativo | Valor do pagamento deve ser maior que zero |
| 400 | `VALIDACAO_CAMPO` | `valor` ausente ou que não é número | Informe um valor válido |
| 400 | `VALIDACAO_CAMPO` | `valor` com mais de 2 casas ou mais de 8 inteiros | Valor do pagamento deve ter no máximo 8 dígitos inteiros e 2 casas decimais |
| 400 | `VALIDACAO_CAMPO` | `formaPagamento` ausente | Forma de pagamento é obrigatória |
| 400 | `VALIDACAO_CAMPO` | `formaPagamento` fora da lista, em outra caixa ou de outro tipo | Forma de pagamento inválida |
| 400 | `VALIDACAO_CAMPO` | `data` futura | Data do pagamento não pode ser futura |
| 400 | `CORPO_INVALIDO` | JSON ilegível; `data` fora do formato `AAAA-MM-DD`, inclusive `""`, número ou data e hora | a que já existe |
| 401 | `NAO_AUTENTICADO` | sem token ou token inválido | a que já existe |
| 404 | `PARCELA_NAO_ENCONTRADA` (novo) | parcela inexistente | Parcela não encontrada |
| 409 | `GRAVACAO_SIMULTANEA` | espera do lock passou de 3 s, ou deadlock | a que já existe |
| 422 | `PARCELA_QUITADA` (novo) | saldo zero antes do pagamento | Parcela já está quitada |
| 422 | `PAGAMENTO_EXCEDE_SALDO` (novo) | `valor` maior que o saldo | Valor do pagamento excede o saldo da parcela |

Leitura do corpo:

- **`data`:** desserializador próprio, que aceita só texto no formato exato `AAAA-MM-DD` e lança erro no resto (vazio, espaços, data e hora, número, lista, dia inexistente, ano menor que 1000). Não usa os `...OuNulo` nem o leitor padrão do Jackson: um nulo aqui viraria "hoje" sem avisar.
- **`formaPagamento`:** no DTO é `String`, para separar as duas mensagens. Ausente ou `null` cai no `@NotNull` ("obrigatória"); outro texto cai no `@Pattern` ("inválida"). Valor que não é texto é lido como texto vazio, e por isso também é "inválida". A conversão para o enum fica no mapper. Um teste percorre `FormaPagamento.values()` para o padrão não se afastar do enum.
- **`valor`:** `DecimalEstritoOuNuloDeserializer`, que já existe, com `@NotNull`.
- **Mensagens:** texto em português direto na anotação, como em `OrdemServicoCreateRequest` (F18), sem catálogo novo. `erros[]` leva o `campo` e a `chave` nula. A data futura é julgada no service, por uma subclasse de `CampoInvalidoException` com o campo `data`.

#### Ameaças e dado pessoal (F22)

| Ameaça | Controle | Resíduo |
|---|---|---|
| Registrar pagamento sem estar autenticado | JWT na rota; 401 antes do controller; usuário inativo recusado (ADR-058) | nenhum identificado |
| Funcionário registra pagamento indevido | log com o id do usuário | sem perfil de permissão nesta fase e sem autor no banco |
| Pagar acima do saldo com requisições simultâneas | lock na parcela (ADR-065) | pagamento parcial idêntico que cabe no saldo é aceito |
| Enumerar ids de parcela | 404 com texto fixo, sem dado do cliente | quem está autenticado já lista as parcelas |
| Valor ou data hostil | `@Digits(integer = 8, fraction = 2)`, tipos estritos e `CHECK` no banco | data muito antiga é aceita |

Dado pessoal: **entra** só por associação (valor, forma e data ligados a parcela, OS e cliente); **circula** entre `pagamentos` e `financeiro`; **sai** na resposta a quem está autenticado, sem nome, CPF ou telefone. O log leva ids de parcela, pagamento, lançamento e usuário e o resultado, nunca o valor.


`FinanceiroController`, `FinanceiroService`, `FinanceiroRepository`, `Financeiro` — aceita lançamento manual sem OS associada (despesas).

#### Contrato: `GET /api/v1/financeiro` (F31)

Exige JWT. Somente leitura, paginado.

| Parâmetro | Regra |
|---|---|
| `dataInicio`, `dataFim` | opcionais, `yyyy-MM-dd`, inclusivos, ano de 1 a 9999 |
| `tipo` | opcional, `ENTRADA` ou `SAIDA`, aplicado no banco antes de paginar (F43); vazio não filtra |
| `page` | padrão 0, a partir de 0 |
| `size` | padrão 20, de 1 a 100 |

Ordem fixa: `data` decrescente, depois `id` decrescente.

```json
{"itens":[{"id":12,"tipo":"ENTRADA","valor":60.00,"data":"2026-11-12","descricao":null,
 "pagamentoId":7,"ordemServicoId":12,"clienteId":3,"clienteNome":"Maria Souza","parcela":{"numero":1,"total":3}}],
 "pagina":0,"tamanho":20,"totalItens":1,"totalPaginas":1}
```

`pagamentoId`, `ordemServicoId`, `clienteId`, `clienteNome` e `parcela` são `null` em lançamento manual. A origem sai do caminho pagamento, parcela, OS e cliente, numa única consulta, mais a de contagem. Erros: 400 `PARAMETRO_INVALIDO` (data ou `tipo` fora do formato, período invertido, `page` ou `size` fora do limite) e 401. O log leva só o período, o tipo e a quantidade de itens.

Diferenças em relação ao card: o envelope é o do ADR-040 (`itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`, no lugar de `content`, `page`, `size`, `totalElements`, `totalPages`) e a OS sai como `ordemServicoId` (ADR-067), não `osId`.

#### Contrato: `GET /api/v1/financeiro/{id}` (F23)

Exige JWT. Somente leitura: `PUT`, `PATCH` e `DELETE` respondem 405.

```json
{"id":12,"tipo":"ENTRADA","valor":60.00,"descricao":null,"data":"2026-11-05",
 "origem":{"pagamentoId":7,"ordemServicoId":12,"parcela":{"numero":1,"total":3}}}
```

`tipo` é `ENTRADA` ou `SAIDA`. `origem` é `null` em lançamento manual; no gerado por pagamento, vem do caminho pagamento, parcela e OS. `descricao` pode ser `null`. Erros: 400 `PARAMETRO_INVALIDO` (id não numérico ou não positivo), 401, 404 `LANCAMENTO_NAO_ENCONTRADO`. O log leva só o id e o status (200 ou 404).

Os nomes dos campos seguem o ADR-067 (proposto, na branch da F32). Diferença: aqui `pagamentoId` e `ordemServicoId` ficam dentro de `origem`, como pede o card da F23, e não soltos como no `LancamentoResponse` da F32.

#### Contrato: `POST /api/v1/financeiro` (F32, ADR-066 e ADR-067, propostos; implementado na F43)

Exige JWT. Aceita o cabeçalho opcional `Idempotency-Key` (UUID no formato `8-4-4-4-12`): mesma chave com o mesmo `tipo`, `valor`, `data` e `descricao` devolve 201 com o lançamento original, sem gravar; outro conteúdo devolve 422 `CHAVE_IDEMPOTENCIA_REUTILIZADA`; chave fora do formato, 400 `VALIDACAO_CAMPO` no campo `Idempotency-Key`. A chave fica em `financeiro` com índice único (V21).

| Campo de entrada | Regra | Leitura |
|---|---|---|
| `tipo` | obrigatório, texto exato `ENTRADA` ou `SAIDA` | desserializador novo, no molde de `TipoMovimentacaoEstritoOuNuloDeserializer`, com `@NotNull` |
| `valor` | obrigatório, número JSON maior que zero, até 8 inteiros e 2 casas | `DecimalEstritoOuNuloDeserializer`, com `@NotNull`, `@Positive` e `@Digits(integer = 8, fraction = 2)` |
| `descricao` | obrigatória, 1 a 255 caracteres depois de aparar as pontas | `TextoEstritoOuNuloDeserializer`, `AparoUnicode.aparar`, `@NotBlank` e `@Size(max = 255)` |
| `data` | obrigatória, `AAAA-MM-DD`, dia existente, ano a partir de 1000, não futura em `America/Sao_Paulo` | desserializador novo que devolve nulo, com `@NotNull`; futura é julgada no service |

O `DataIsoEstritaDeserializer` da F22 não serve: ele lança erro e o 400 sai como `CORPO_INVALIDO`, sem campo. O critério 07 pede o campo `data`. A interpretação do texto deve ser a mesma nos dois, num método só.

Qualquer outro campo no corpo, inclusive `ordemServicoId` e `pagamentoId`, é ignorado.

Resposta 201, com `Location: /api/v1/financeiro/{id}`. Exemplo ilustrativo:

```json
{
  "id": 12,
  "tipo": "SAIDA",
  "valor": 1500.00,
  "descricao": "Aluguel de novembro",
  "data": "2026-11-05",
  "ordemServicoId": null,
  "pagamentoId": null
}
```

| Status | Código | Campo | Quando | Mensagem |
|---|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | `tipo` | ausente, outra caixa, outro texto ou outro tipo | O tipo deve ser ENTRADA ou SAIDA |
| 400 | `VALIDACAO_CAMPO` | `valor` | ausente ou que não é número | Informe um valor válido |
| 400 | `VALIDACAO_CAMPO` | `valor` | zero ou negativo | O valor deve ser maior que zero |
| 400 | `VALIDACAO_CAMPO` | `valor` | mais de 2 casas ou de 8 inteiros | O valor deve ter no máximo 8 dígitos inteiros e 2 casas decimais |
| 400 | `VALIDACAO_CAMPO` | `descricao` | ausente, vazia, só espaços ou que não é texto | Informe a descrição |
| 400 | `VALIDACAO_CAMPO` | `descricao` | mais de 255 caracteres | A descrição deve ter no máximo 255 caracteres |
| 400 | `VALIDACAO_CAMPO` | `data` | ausente, fora do formato ou dia inexistente | Informe uma data válida no formato AAAA-MM-DD |
| 400 | `VALIDACAO_CAMPO` | `data` | futura | A data não pode ser futura |
| 400 | `CORPO_INVALIDO` | nenhum | JSON ilegível | a que já existe |
| 401 | `NAO_AUTENTICADO` | nenhum | sem token, inválido ou expirado | a que já existe |
| 500 | `ERRO_INTERNO` | nenhum | banco fora do ar | a que já existe |

Data futura só é reportada quando os outros campos estão certos, porque o service roda depois do Bean Validation. Log: `financeiro.criar lancamentoId= tipo= usuarioId=`, só depois do commit, sem valor nem descrição.

| Pacote | Classe | Mudança |
|---|---|---|
| `controller` | `FinanceiroController.criar` | método novo |
| `dto` | `LancamentoManualRequest`, `LancamentoResponse` | já existiam |
| `mapper` | `FinanceiroMapper.toLancamentoManual` | método novo |
| `service` | `FinanceiroService.criarManual` e `Idempotencia` | sem `@Transactional`: um único insert, e a corrida da chave é resolvida pelo índice único; o construtor ganha `Clock` |
| `entity` | `Financeiro.chaveIdempotencia` e `hashConteudo` | campos novos |
| `exception` | `DataLancamentoFuturaException`, `ChaveIdempotenciaInvalidaException`, `ChaveIdempotenciaReutilizadaException` | novas |

Os `CHECK`s do ADR-066 (`ck_financeiro_tipo_exato` e `ck_financeiro_manual_com_descricao`) não foram criados.

### Vagas da garagem (F48)
`VagaController`, `VagaService`, `VagaRepository`, `Vaga`, `VagaMapper`, `OcupacaoVagaRequest`, `VagaResponse`, `VeiculoVagaResponse`. 3 linhas fixas criadas na migration; a ocupação bloqueia a linha da vaga e `uk_vagas_veiculo` impede o mesmo veículo em duas (ADR-068).

### Usuário / Autenticação
`AuthController` (`/api/v1/auth/login`), `UsuarioService`/`Impl`, `UsuarioRepository`, `Usuario`, `Perfil` (enum), `LoginRequestDTO`, `LoginResponseDTO` (token JWT). Sem `UsuarioController` de CRUD público por ora — fora do escopo até existir tela de gestão de funcionários.

---

## 4. API REST — convenção de rotas

```
POST   /api/v1/auth/login
GET    /api/v1/clientes
POST   /api/v1/clientes
GET    /api/v1/clientes/{id}
PUT    /api/v1/clientes/{id}
DELETE /api/v1/clientes/{id}
GET    /api/v1/clientes/{id}/veiculos

GET    /api/v1/veiculos
POST   /api/v1/veiculos
GET    /api/v1/veiculos/{id}

GET    /api/v1/servicos
POST   /api/v1/servicos

GET    /api/v1/pecas
POST   /api/v1/pecas
GET    /api/v1/pecas/{id}/movimentacoes-estoque

GET    /api/v1/ordens-servico
POST   /api/v1/ordens-servico
GET    /api/v1/ordens-servico/{id}
PATCH  /api/v1/ordens-servico/{id}/status

GET    /api/v1/ordens-servico/{id}/parcelas
GET    /api/v1/parcelas
GET    /api/v1/parcelas/resumo
POST   /api/v1/parcelas/{id}/pagamentos

GET    /api/v1/financeiro
POST   /api/v1/financeiro

GET    /api/v1/vagas
PUT    /api/v1/vagas/{id}/ocupacao
DELETE /api/v1/vagas/{id}/ocupacao
```

Substantivos no plural, recursos aninhados só quando expressam hierarquia real (ex.: parcelas de uma OS). `PATCH` reservado para mudança de status (operação semântica diferente de update completo).

---

## 5. Testes

Seguir a mesma separação por camada em `src/test/java`: testes de service com Mockito (regra de negócio é o que mais vale testar — transições de status, cálculo de status de parcela, geração de Financeiro), testes de repository com `@DataJpaTest`, testes de controller com `@WebMvcTest` ou `MockMvc` + Spring Security test support para os endpoints protegidos por JWT.

---

## 6. O que fica fora por enquanto (não é esquecimento, é escopo)

Cache, filas, multi-tenant, microsserviços e painel de permissões granular não são endereçados nesta arquitetura porque o `CLAUDE.md` já decidiu isso conscientemente: a stack atual (Spring Boot + MySQL + JWT stateless) não impede evoluir para SaaS depois, mas implementar essas camadas agora seria custo sem benefício para uma oficina com um usuário só. Reavaliar quando houver demanda real (mais de uma oficina usando o sistema, ou volume que justifique fila assíncrona).
