---
status: proposto
date: 2026-11-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [BUSSOLA (PRD F06a, decisão D7)]
informed: [REGENTE, ESPRESSO, ORLA, ANCORA, CRIVO, PERGAMINHO]
---

# Representar data e hora na API como `Instant` em UTC (`Z`) e fixar o fuso da conexão JDBC em UTC

Histórico de status:

* 2026-11-24: proposto (F06a, etapa do CARTOGRAFO), ramo `docs/f06a-cartografo-adrs`.
* 2026-12-23: revisão 1, ainda proposto, a pedido da revisão humana de 24/11 (23:21), que achou inconclusivo o experimento da regra 4. O experimento foi refeito (seção "Experimento da regra 4"): a regra 4 **fica**, com outra justificativa: o que desloca o instante é o fuso do servidor MySQL, e não o da JVM, como supunha a versão de 2026-11-24. A Confirmação muda, porque a anterior não detectava o erro.

Vínculos: F06a ([PRD](../../product/F06a-os-listar.md), decisão D7), F42 (tela que formata a data), e toda feature futura que exponha data e hora (F18, F20, F22, financeiro). Padrão transversal: complementa o ADR-007 (DTO) e o ADR-009 (configuração). Usado pelo [ADR-037](ADR-037-listar-ordens-de-servico-com-filtro-de-status-e-busca-por-nome-do-cliente-ou-placa-com-join-fetch.md) e pelo [ADR-038](ADR-038-criar-data-abertura-e-data-previsao-entrega-da-os-pela-migration-v11-da-f06a.md).

## Contexto e problema

`dataAbertura` é o primeiro campo de data e hora de um recurso na API. Antes da F06a, `LoginResponse.expiraEm` era `Instant`, `ErrorResponse.timestamp` e `Cliente.createdAt` eram `OffsetDateTime`, e nada fixava o fuso da conexão com o banco. O MySQL guarda `TIMESTAMP` em UTC, mas entrega e recebe o valor no fuso da **sessão**, que por padrão é o do servidor. Com o servidor fora de UTC, a API lê e grava com esse deslocamento, sem erro visível (medido em 2026-12-23, seção "Experimento da regra 4"). O PRD sugere ISO-8601 sem fuso no fuso do servidor. Qual formato a API usa e como garantir que o instante lido do banco é o certo?

## Fatores de decisão

* F1: o mesmo instante aparece igual na API (diferença menor que 1 minuto no teste), seja qual for o fuso do servidor MySQL e o da JVM.
* F2: o app (F42) formata para a hora local sem precisar saber o fuso do servidor.
* F3: coerência com o que já existe na API (`expiraEm`) e nenhuma dependência nova.
* F4: uma regra só, configurada em um lugar, que vale para as features seguintes.

## Opções consideradas

* T1: manter como está: DTO com `OffsetDateTime` e nenhum fuso fixado.
* T2: fixar o fuso da JVM em UTC (`-Duser.timezone=UTC` ou `TZ=UTC` em todo ambiente).
* T3: DTO com `Instant` e fuso da conexão JDBC fixado em UTC pelas propriedades do driver.
* T4: DTO com `Instant` e `hibernate.jdbc.time_zone=UTC`, sem mexer no driver.
* T5: ISO-8601 sem fuso (`LocalDateTime`) no fuso do servidor, sugestão do PRD.

## Resultado da decisão

Opção escolhida: **T3**, porque é a única que fixa os dois lados da conversão (sessão do MySQL e interpretação do driver) em um lugar versionado (F1, F4), sem depender de flag de execução, e porque o `Instant` já é o formato da API em `expiraEm` (F3) e chega ao app com `Z`, que `Intl.DateTimeFormat` converte para a hora local (F2).

Regras:

1. Campo de data e hora em DTO de saída é `Instant`; o JSON sai como ISO-8601 em UTC com `Z`, por exemplo `2026-11-24T12:30:00Z`.
2. Campo só de data é `LocalDate`, sem fuso: `2026-12-01`.
3. A entidade continua com `OffsetDateTime` para `TIMESTAMP` (como `Cliente.createdAt`); o mapper converte com `toInstant()`.
4. No `application.yml`:

```yaml
spring:
  datasource:
    hikari:
      data-source-properties:
        connectionTimeZone: UTC
        forceConnectionTimeZoneToSession: true
```

Com isso a sessão do MySQL fica em UTC, seja qual for o fuso do servidor, e o `TIMESTAMP` que o banco converte para a sessão bate com o que a aplicação interpreta. As duas propriedades andam juntas: só `connectionTimeZone`, sem forçar a sessão, não corrige nada. Se o servidor MySQL recusar o nome `UTC` (sem tabela de fusos carregada), o valor passa a ser `+00:00`, sem nova decisão.

5. `ErrorResponse.timestamp` (`OffsetDateTime`) não muda neste ADR, para não alterar contrato publicado; a regra 1 vale para campos novos.

### Experimento da regra 4 (2026-12-23)

`api.jar` da `main` (Connector/J 26.10.0) contra `mysql:8.4` descartável. Leitura: `dataAbertura` de uma OS criada com o default do banco, comparada com a hora atual. Gravação: `data_movimento` de uma movimentação criada pela API, comparada no banco com `UNIX_TIMESTAMP()`. "Certa" é diferença de até 1 s.

| Servidor MySQL | JVM | Configuração | Leitura | Gravação |
|---|---|---|---|---|
| UTC | America/Sao_Paulo | regra 4 completa | certa | certa |
| UTC | America/Sao_Paulo | sem a regra 4 | certa | certa |
| UTC | Asia/Tokyo | sem a regra 4 | certa | certa |
| -03:00 | America/Sao_Paulo | regra 4 completa | certa | certa |
| -03:00 | America/Sao_Paulo | sem a regra 4 | 3 h a menos | 3 h a mais |
| -03:00 | America/Sao_Paulo | só `connectionTimeZone: UTC` | 3 h a menos | 3 h a mais |
| -03:00 | UTC | regra 4 completa | certa | certa |
| -03:00 | UTC | sem a regra 4 | 3 h a menos | 3 h a mais |
| -03:00 | Asia/Tokyo | regra 4 completa | certa | certa |
| -03:00 | Asia/Tokyo | sem a regra 4 | 3 h a menos | 3 h a mais |

* O experimento anterior foi inconclusivo porque o contêiner do MySQL roda em UTC, e nesse caso a regra não muda o resultado.
* O fuso da JVM não mudou o resultado em nenhum dos três testados. Explicação provável, não conferida no código: o Hibernate passa ao driver um calendário em UTC.
* A regra fica porque o servidor de produção não está definido, e um MySQL instalado em máquina com horário de Brasília cairia no caso de 3 h.

### Consequências

* Bom, porque a regra vale para todo campo de data futuro e o front tem um formato só para tratar.
* Bom, porque leitura e gravação ficam certas com o servidor MySQL em -03:00 nos três fusos de JVM testados.
* Ruim, porque o horário em UTC no JSON não é legível de cabeça para quem lê a resposta crua (`12:30Z` é 09:30 em Brasília); o app formata.
* Ruim, porque dado gravado sem a regra 4 em servidor MySQL fora de UTC fica deslocado no banco e continua errado depois da mudança. Nos testes não há esse caso (banco do zero, ADR-010); em banco local antigo pode haver.
* Ruim, porque ficam dois tipos de data e hora na API (`OffsetDateTime` no erro e `Instant` nos recursos) até o `ErrorResponse` ser revisto.

### Confirmação

* Teste de integração com o contêiner MySQL iniciado com `--default-time-zone=-03:00`: (a) OS inserida com o default do banco sai na API a menos de 1 minuto do `Instant.now()`; (b) movimentação de estoque gravada pela API fica no banco a menos de 1 minuto de `UNIX_TIMESTAMP()`. Os dois falham por 3 h se a regra 4 sair do `application.yml`. O `argLine` com fuso da JVM, pedido na versão anterior, é dispensado: com o servidor em UTC o teste passa com ou sem a regra. Este teste ainda não existe no repositório.
* Revisão de PR: DTO de saída novo com data e hora usa `Instant`; `LocalDateTime` não aparece em DTO.
* Se o teste falhar com a regra 4 aplicada, o ESPRESSO para e volta ao CARTOGRAFO.

## Prós e contras das opções

### T1: manter como está

* Bom, porque não muda nada.
* Ruim, porque o instante lido e o gravado dependem do fuso do servidor MySQL: 3 horas de erro em -03:00, medido em 2026-12-23.
* Custo de adotar: o deslocamento aparece na F42 ou em relatório de prazo, longe da causa.

### T2: fuso da JVM em UTC

* Bom, porque resolve driver, Jackson e `LocalDateTime` de uma vez.
* Ruim, porque depende de flag em cada forma de executar (Maven, IDE, Docker, servidor); quem esquecer roda com outro comportamento (F4).
* Ruim, porque muda o horário dos logs e de todo `LocalDate.now()` do processo.
* Custo de adotar: mexer no Dockerfile, no README e nas configurações de execução, e conferir cada `now()`.

### T3: `Instant` e fuso da conexão em UTC (escolhida)

* Bom, porque fica em um arquivo versionado e vale em qualquer máquina (F1, F4).
* Neutro, porque usa propriedades documentadas do Connector/J, sem dependência nova.
* Bom, porque a combinação com o Hibernate 7.4 foi verificada na leitura e na gravação com o servidor fora de UTC (experimento de 2026-12-23).
* Ruim, porque, se o MySQL de produção não tiver tabela de fusos, exige o valor `+00:00`.

### T4: `Instant` e `hibernate.jdbc.time_zone`

* Bom, porque é propriedade do Hibernate, também em um lugar só.
* Ruim, porque só ajusta como o Hibernate passa o valor ao driver; a sessão do MySQL continua no fuso do servidor e o `CURRENT_TIMESTAMP` gerado pelo banco pode continuar deslocado na leitura (F1).
* Custo de adotar: uma propriedade e um experimento próprio, porque esta opção não foi medida.

### T5: ISO sem fuso no fuso do servidor (PRD)

* Bom, porque é legível direto (`2026-11-24T09:30:00`).
* Ruim, porque o app precisa saber o fuso do servidor para interpretar (F2), e o valor muda se o servidor mudar de fuso.
* Ruim, porque diverge de `expiraEm`, que já sai com `Z` (F3).
* Custo de adotar: fixar o fuso do servidor como parte do contrato e repetir isso para cada campo novo.

## Mais informações

* D7, recomendação: **manter `Instant` em UTC com `Z`**, contra a sugestão do PRD (T5). O contrato já está na `main` e em `docs/api/ordens-servico.md`; trocar mudaria um contrato publicado e o faria divergir de `expiraEm`. A F42 ainda não tem código, então trocar custa menos antes dela do que depois. A decisão final é da pessoa no aceite deste ADR.
* Avisar a ORLA: a F42 formata `dataAbertura` com `Intl.DateTimeFormat` no fuso do aparelho e `previsaoEntrega` como data pura, sem converter fuso.
* Revisitar quando houver servidor de produção definido (tabela de fusos do MySQL) ou quando o `ErrorResponse` for revisto.
