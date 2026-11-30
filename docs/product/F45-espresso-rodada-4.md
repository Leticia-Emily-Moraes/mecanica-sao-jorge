# F45 — ESPRESSO, rodada 4: build da API e sondagem de erros e bordas

Data: 2026-11-25. Base: `main` em `00f3236`, clone novo (`git clone --branch main`), JDK Temurin 21.0.10.

## 1. Build e testes (US-REV-02-02)

Comando: `apps/api/mvnw -B -f apps/api/pom.xml clean verify`

| Fase | Testes | Falhas | Erros | Ignorados |
|---|---|---|---|---|
| Surefire (unitários) | 250 | 0 | 0 | 0 |
| Failsafe (integração, Testcontainers MySQL) | 160 | 0 | 0 | 0 |
| **Total** | **410** | **0** | **0** | **0** |

Resultado: `BUILD SUCCESS`. Nenhum teste falhou. Não rodei `checkstyle:check` nem `spotless:check` nesta rodada.

## 2. Sondagem contra a API real

Ambiente: `api.jar` do clone, MySQL 8.4 descartável no Docker, usuário inserido por SQL, login real. Scripts:
`f45-sondagem-api.sh` (62 chamadas) e `f45-sondagem-api-put-404.sh`. O CPF válido da sondagem é gerado em
tempo de execução; nenhum CPF válido está nos documentos. Contêiner e processo foram removidos ao final.

| Caso | Esperado (ADR) | Observado |
|---|---|---|
| Sem token, token lixo, assinatura inválida (5 rotas) | 401 JSON | 401 JSON `Nao autenticado`, sem trace |
| Token realmente expirado | 401 | **Não exercitado por HTTP**: o token da sondagem era de assinatura inválida. Cobertura só em `AuthControllerTest` |
| Cliente id inexistente (GET, PUT) | 404 | 404 `Cliente nao encontrado` |
| Id `abc`, `0`, `-1`, numérico gigante | 400 | 400 `Parametro invalido: id` |
| Corpo `{}`, JSON malformado, nome em branco, telefone/email inválido, nome com 300 caracteres | 400 | 400, sem eco do valor |
| CPF com letras | 400 | 400 `cpf deve ter 11 digitos` |
| CPF repetido | 409 | 409 `CPF ja cadastrado` (sem o CPF no texto) |
| POST sem corpo e sem Content-Type | 400 ou 415 | 415 |
| DELETE e PATCH em cliente | 405 | 405 |
| Paginação `page=-1`, `page=abc`, `size=0`, `size=-5`, `size=1000` | 400 | 400 |
| `page=99999` | 200 vazio | 200 |
| Busca `%`, aspas com `OR 1=1`, 1 caractere, CPF | 200 | 200, sem erro de SQL |
| Veículo: placa inválida/curta, ano futuro/1800/texto, corpo vazio | 400 | 400 |
| Veículo: placa repetida (POST), placa de outro veículo (PUT) | 409 | 409 |
| Veículo: cliente inexistente (POST, GET lista), veículo inexistente (GET, PUT) | 404 | 404 |
| Placa antiga `ABC-1234` e Mercosul | 201 | 201 |
| `/actuator/env` sem token | bloqueado | 401 |
| Rota inexistente, método não permitido | 404, 405 | 404, 405 |

Stack trace em corpo de resposta: 0 ocorrências. Dado pessoal (CPF, telefone, email, nome) em `api.log`: 0 ocorrências
nas buscas por 11 dígitos, pelo telefone e pelo nome usados. O log não registra corpo de requisição.

## 3. Desvios observados

| ID | Sev. | O que | Tamanho | Destino |
|---|---|---|---|---|
| R4-01 | Média | **A API aceita CPF com dígito verificador errado** (`11144477700` e `00000000000` voltaram 201). O app valida o dígito localmente (ADR-030), então os dois lados divergem. É a pendência B4 do ADR-021, com conflito declarado contra a regra de fixture com CPF inválido | Não pequeno: muda contrato e conflita com ADR e fixtures | Decisão do VIGIA e do PO (B4); depois feature de correção da API com ADR. Dono da implementação: ESPRESSO |
| R4-02 | Baixa | `sort` com campo inexistente ou direção inválida (`sort=senha,asc`, `sort=nome,xx`) devolve 200 e ignora o parâmetro, em vez de 400 | Não pequeno: muda contrato de listagem | Decisão do PO; entra como item do F-API-1 se a resposta for 400 |
| R4-03 | Baixa | `GET /clientes/{id}/veiculos?size=0` devolve 200 com a lista inteira (a rota não é paginada) | Não aplicável: comportamento coerente com a rota sem paginação; só falta dizer isso no OpenAPI | F-API-1 (texto OpenAPI) |
| R4-04 | Info | POST sem corpo e sem Content-Type responde 415, e não 400 | Aceitável | Ressalva aceita |

ARQ-19 (CPF obrigatório sem a P9 decidida) foi reconfirmado: `{}` e o PUT sem `cpf` voltam 400 `cpf e obrigatorio`.

## 4. Correções feitas nesta rodada

**Nenhuma.** Nenhum desvio acima cumpre a definição de achado pequeno (contrato, ADR ou decisão de produto).
Não alterei código de produto. As 5 correções pequenas já feitas em rodadas anteriores continuam a contar para o limite.

## 5. Pendências

- VIGIA e PO: decidir B4 (dígito verificador do CPF) junto com a P9, até 2026-12-02.
- ORLA e CRIVO: provar o 401 com token realmente expirado por HTTP; repetir o vermelho e o verde de N-06, LG-04, N-09 e LG-03.
- BUSSOLA: abrir o card para R4-01 (e R4-02, se o PO decidir por 400).
- Tarefas 6, 7 e 14 e as dependências de pessoa (F35, 03e7646, `.f45-clone/`, `.qa-wt/`, aparelho) seguem como no registro do PO.
