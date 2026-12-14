# F45 — ESPRESSO, rodada 6: `verify` da `main` e bordas da API

Data: 2026-11-30. Escopo: Clientes e Veículos. Nenhum código de produto foi alterado.

## 1. Build e testes do backend (US-REV-02-02)

- Clone novo do repositório local, com checkout detached em `4eb0e13` (`origin/main`). Não fiz `git fetch`:
  se o remoto tiver commit mais novo, o resultado muda.
- JDK: Temurin 21.0.10. Docker ativo (Testcontainers com MySQL real).
- Comando: `./mvnw -B clean verify` em `apps/api`.
- Resultado: `BUILD SUCCESS`, 01:25 min.

| Fase | Testes | Falhas | Erros | Ignorados |
|------|-------:|-------:|------:|----------:|
| surefire (unitários) | 285 | 0 | 0 | 0 |
| failsafe (integração, `*IT`) | 223 | 0 | 0 | 0 |
| Total | 508 | 0 | 0 | 0 |

Os totais vêm da soma das linhas `Tests run` de `target/surefire-reports/*.txt` e `target/failsafe-reports/*.txt`.
O total de 508 bate com a contagem da CRIVO para a mesma `main`.

## 2. Erros e bordas (US-REV-02-05)

Não subi o jar à mão nesta rodada. A evidência é a suíte de integração, que roda contra MySQL real:
60 métodos de teste com nome ligado a 400, 401, 404, 409, token, CPF, placa ou vazio nos arquivos
`ClienteListagemIT`, `ClienteDetalheIT`, `ClienteCriarIT`, `ClienteAtualizarIT`, `VeiculoIT` e `VeiculoSegurancaIT`.
O número é uma contagem por nome de método; não li cada teste um a um. As rodadas anteriores
(`F45-evidencia-api-espresso.md`) já tinham a prova por HTTP contra o jar.

## 3. Correções pequenas

Nenhuma nova. O limite de 5 correções pequenas da F45 já foi usado, e a branch não altera nada em `apps/`.
Os achados restantes seguem com destino em `F45-catalogo-de-cards-de-correcao.md`.

## 4. Limites desta rodada

- Não rodei lint, tipos nem Jest do app.
- Não exercitei a API por HTTP nesta rodada, só pela suíte.
- Não reexecutei vermelho e verde de N-06, LG-04, N-09 e LG-03 (critério 16): sem alteração em `apps/`, não há o que reproduzir sem novo trabalho em clone.
- Tarefas 6, 7 e 14 e as decisões humanas (F35, 03e7646, `.f45-clone/`, `.qa-wt/`, F26) continuam abertas.
