# PR — F11: POST /api/v1/servicos (criar serviço)

## O que mudou
- `POST /api/v1/servicos` com `ServicoRequest` (`nome`, `valorPadraoMaoObra`, `tempoEstimadoHoras`) e `ServicoResponse` via MapStruct. Responde 201 com `Location`; o serviço nasce ativo e `ativo` no corpo é ignorado.
- Migration V12: índice único `uk_servicos_nome` (collation ai_ci) e check de nome sem espaços nas pontas. Unicidade contra ativos e inativos (ADR-048).
- Violação do índice e checagem do service viram 409 `SERVICO_NOME_DUPLICADO` com `campo` e `chave`.
- `CodigoErro`: todo erro da API ganha `codigo` estável (ADR-041).
- Tipo JSON estrito (ADR-051): texto em campo numérico e número em campo de texto viram 400 `CORPO_INVALIDO` (achado A1). Vale para toda a API; `VeiculoIT` deixou de afirmar a coerção de `marca: 123`.
- 400 com um erro por campo em `erros[]` (achado A2).

## Por quê
Segunda fatia do catálogo (Sprint 03), sobre a listagem (F05a). Devolução da revisão humana de 27/11: A1, A2 e reordenação dos commits.

## Ordem de integração
Depende do PR 1 (docs: ADR-048 aceito, ADR-051 e 052 propostos). ADR-051 e 052 ainda precisam de aceite. Este ramo está empilhado sobre o commit 97b581b do PR 1. Depois vem a F14 (V13).

## Como verificar
1. `./mvnw verify` em `apps/api` com JDK 21 e Docker (MySQL 8.4 via Testcontainers).
2. `./mvnw spotless:check checkstyle:check`.
3. Com a API no ar: `POST /api/v1/auth/login`, usar o `token` no header `Authorization: Bearer` do `POST /api/v1/servicos`; sem token ou com token inválido responde 401.
4. `/v3/api-docs`: `ErrorResponse.codigo` com enum que contém `CORPO_INVALIDO`, `VALIDACAO_CAMPO` e `SERVICO_NOME_DUPLICADO`.

## Riscos
- ADR-051 é global: clientes e login passam a recusar número em campo de texto.
- 100 emojis dão 400 (limite em unidades UTF-16, ADR-052 proposto).
- Mão de obra zero segue inválida (dúvida 3 aberta com o dono do produto).
