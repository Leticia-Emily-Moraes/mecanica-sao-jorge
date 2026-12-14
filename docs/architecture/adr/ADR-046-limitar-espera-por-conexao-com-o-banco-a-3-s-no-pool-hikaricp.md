---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [ANCORA (revisão pendente)]
informed: [REGENTE, ESPRESSO, CRIVO, PERGAMINHO]
---

# Limitar a espera por conexão com o banco a 3 s no pool HikariCP

Histórico de status:

* 2026-11-27: proposto (F05a, critério 6 da revisão humana de 26/11), ramo `docs/f05a-cartografo-adr045-046-catalogo`. Revisão do ANCORA pendente.

Vínculos: PRD da F05a revisão 3 (critério 6, casos 06a e 06b do QA), [ADR-032](ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md) (contrato da listagem), ADR-039 (ramo da F06a, `data-source-properties` com UTC; este ADR soma chaves ao mesmo bloco). Padrão transversal: vale para todos os endpoints, não só para `GET /api/v1/servicos`.

## Contexto e problema

No QA da F05a, com o MySQL pausado, `GET /api/v1/servicos` respondeu 500 "Erro interno inesperado" depois de cerca de 30 s. O corpo e o log estão corretos (o handler global loga só a classe da exceção e o caminho), mas o tempo não. O app mobile fica com a tela de carregamento meio minuto, e cada requisição segura uma thread do Tomcat esse tempo todo.

Causa provável, **suposta e não medida**: `application.yml` não configura o pool, então vale o padrão do HikariCP, `connection-timeout` de 30000 ms. Quando o banco não responde, `getConnection()` espera os 30 s inteiros antes de lançar `SQLTransientConnectionException`. Qual teto de espera a API deve ter, e onde ele fica?

## Fatores de decisão

* T1. Banco indisponível responde 500 em no máximo 5 s de ponta a ponta (06a), medido no IT.
* T2. Banco de volta responde 200 sem reiniciar a API (06b).
* T3. Banco lento mas vivo, no porte da oficina, não vira 500 falso: o teto fica muito acima da espera normal por conexão, que é de milissegundos com um usuário por vez.
* T4. Só configuração: nenhuma dependência e nenhum código novo.
* T5. Ajustável por ambiente sem rebuild.

## Opções consideradas

* A. Manter como está: padrão de 30 s do HikariCP.
* B. `spring.datasource.hikari.connection-timeout` de 3000 ms (ajustável por `DB_CONNECTION_TIMEOUT_MS`), `validation-timeout` de 1000 ms e `connectTimeout` de 2000 ms no Connector/J.
* C. B mais `socketTimeout` do Connector/J (teto também para consulta já em andamento).
* D. Timeout de requisição na borda (filtro ou `spring.mvc.async.request-timeout`).
* E. Circuit breaker (Resilience4j) na frente do repository.

## Resultado da decisão

Opção escolhida: **"B"**, porque atende T1 a T5 com quatro linhas de YAML.

```yaml
spring:
  datasource:
    hikari:
      connection-timeout: ${DB_CONNECTION_TIMEOUT_MS:3000}
      validation-timeout: 1000
      data-source-properties:
        connectTimeout: 2000
```

* `connection-timeout` é o teto de `getConnection()`. O Hikari exige no mínimo 250 ms. 3 s é 1000 vezes a espera normal no porte da oficina (T3) e fica abaixo do teto de 5 s (T1).
* `validation-timeout` precisa ser menor que `connection-timeout`, senão o Hikari corrige o valor e loga aviso. 1 s é suficiente para o `isValid()` do driver JDBC 4.
* `connectTimeout` do Connector/J limita a abertura de socket nova. Com o banco pausado, o TCP aceita mas não responde, e sem isso a conexão nova também espera.
* Se o bloco `data-source-properties` do ADR-039 já estiver na `main` quando este for implementado, as chaves **somam**: `connectionTimeZone`, `forceConnectionTimeZoneToSession` e `connectTimeout` no mesmo mapa.
* Nada muda no `GlobalExceptionHandler`: `SQLTransientConnectionException` dentro de `CannotCreateTransactionException` ou `DataAccessResourceFailureException` continua no 500 genérico, que loga só a classe e o caminho. Uma resposta 503 é decisão separada; este ADR não a toma.

### Consequências

* Bom, porque o 06a cai de cerca de 30 s para cerca de 3 s, e o app mostra o erro com "Tentar de novo" em tempo útil.
* Bom, porque o 06b vem do próprio pool: assim que o banco volta, a próxima `getConnection()` funciona, sem reiniciar.
* Bom, porque threads do Tomcat ficam presas 3 s, não 30 s, quando o banco cai.
* Ruim, porque um pico real de espera acima de 3 s (por exemplo, pool esgotado por consulta lenta) vira 500 em vez de esperar. Com o tamanho padrão do pool (10) e o uso de uma oficina, isso não é esperado. O valor sobe por `DB_CONNECTION_TIMEOUT_MS` sem rebuild.
* Ruim, porque consulta já em andamento num banco que trava no meio **não** tem teto (sem `socketTimeout`). Isso fica como risco residual.
* Neutro, porque é padrão transversal: todos os endpoints passam a ter o mesmo teto.

### Risco residual

* Banco que trava durante uma consulta já aberta ainda segura a thread até o TCP do sistema operacional desistir. Se o QA ou o ANCORA medirem isso como problema real, um novo ADR adota a opção C com valor maior que a consulta mais lenta medida.
* Os 3 s e o diagnóstico da causa são **inferência**, porque o IT ainda não rodou. Se o IT 06a medir mais de 5 s com esta configuração, a causa é outra (por exemplo, tentativa de reconexão do driver), e este ADR volta para revisão antes do aceite.
* O valor por variável de ambiente pode ser posto alto demais por engano. O padrão no YAML é o valor seguro.

### Confirmação

* Revisão: `application.yml` tem as três chaves com os valores acima; `.env.example` e o README da API documentam `DB_CONNECTION_TIMEOUT_MS` sem valor secreto.
* IT na F05a (ESPRESSO), Testcontainers `mysql:8.4`: com o contêiner em `docker pause` (`DockerClient.pauseContainerCmd`), `GET /api/v1/servicos` autenticado responde 500 com o corpo do handler em menos de 5 s (asserção de tempo com folga, para não ficar instável). Depois de `unpauseContainerCmd`, a mesma chamada responde 200 em até 10 s, com retentativa curta no teste.
* O log do caso 06a não contém URL do banco, usuário nem senha (asserção de saída).
* O ANCORA revisa os valores e a interação com o healthcheck do contêiner antes do aceite.

## Prós e contras das opções

### A. Manter como está

* Bom, porque nada muda e o padrão do Hikari é conhecido.
* Ruim, porque o 06a continua em cerca de 30 s e reprova o critério 6.
* Custo do descarte: nenhum.

### B. Teto de conexão no pool e no driver (escolhida)

* Bom, porque é só configuração, ajustável por ambiente e testável com pause/unpause.
* Neutro, porque vale para todos os endpoints.
* Ruim, porque não cobre consulta já em andamento, e um valor baixo demais transforma espera legítima em 500.

### C. B mais `socketTimeout`

* Bom, porque cobre também o banco que trava no meio da consulta.
* Ruim, porque `socketTimeout` mata consulta legítima mais lenta que ele, como relatórios futuros de faturamento, sem dizer por quê. O valor certo depende de medir a consulta mais lenta, e isso ainda não existe.
* Custo do descarte: o risco residual acima, aceito até haver medida.

### D. Timeout na borda da requisição

* Bom, porque limita o tempo total da resposta, seja qual for a causa.
* Ruim, porque o MVC síncrono não interrompe a thread: o cliente recebe erro, mas a thread e a conexão continuam presas. `request-timeout` só vale para requisição assíncrona, o que exige mudar os controllers.
* Custo do descarte: nenhum código a mais. O teto fica por camada (pool e driver).

### E. Circuit breaker

* Bom, porque responde rápido depois das primeiras falhas, sem nem tentar o banco.
* Ruim, porque adiciona dependência e configuração para um único banco, num sistema de uma oficina. Fere o T4 e a regra de evitar overengineering do `CLAUDE.md`.
* Custo do descarte: as primeiras requisições com o banco fora esperam os 3 s, em vez de falhar na hora.

## Mais informações

* Pendências: revisão do ANCORA (valores e healthcheck). Aceite pela pessoa. Implementação e IT 06a/06b pelo ESPRESSO na F05a.
* Revisitar se o IT medir mais de 5 s, se houver relatório com consulta longa (avaliar a opção C), ou se a API passar a ter mais de um banco.
