# QA da F32: lançamento financeiro manual sem OS

Data: 2026-12-24. Base: commit `21f7000`.

Veredito: REPROVADA. O `POST /api/v1/financeiro` não existe.

## Critérios de aceitação

Caixa-preta: API em JDK 21 (jar compilado pelo JDK 27 com `release 21`), MySQL 8.4 descartável, 16 migrations aplicadas, usuário FUNCIONARIO.

| Critério | Resultado | Evidência |
|---|---|---|
| 01 saída manual | Falhou | esperado 201, obtido 404, nenhuma linha |
| 02 entrada manual | Falhou | esperado 201, obtido 404 |
| 03 vínculos ignorados | Falhou | 404. O DTO não tem os campos de vínculo |
| 04 campo ausente | Falhou | 4 casos com 404. O DTO identifica o campo |
| 05 tipo inválido | Falhou | 2 casos com 404. O DTO identifica `tipo` |
| 06 valor inválido | Falhou | 4 casos com 404. O DTO identifica `valor` |
| 07 data inválida | Falhou | 3 casos com 404. O DTO recusa formato e dia inexistente; data futura não tem regra |
| 08 descrição inválida | Falhou | 3 casos com 404. O DTO identifica `descricao` |
| 09 texto hostil | Falhou | 404. O DTO mantém o texto literal; gravação não testada |
| 10 sem autenticação | Passou | 401 sem token, expirado e com assinatura alterada; nenhuma linha. Vem da regra global |
| 11 banco indisponível | Não verificável | o 500 veio da checagem do usuário do token, antes de qualquer rota de escrita |
| 12 migration | Falhou | `financeiro` tem só `id`, `tipo`, `ordem_id`, `pagamento_id` |
| 13 contrato | Falhou | rota ausente em `/v3/api-docs` |

## Achados

### A1. Crítico: endpoint inexistente
1. Autenticar em `POST /api/v1/auth/login`.
2. Enviar `POST /api/v1/financeiro` com `{"tipo":"SAIDA","valor":1500.00,"descricao":"Aluguel de novembro","data":"2026-11-05"}`.

Esperado: 201 com `Location`. Obtido: 404 `RECURSO_NAO_ENCONTRADO`, sem `Location`.
Causa registrada na entrega do ESPRESSO: a F22 não está na `main`.

### A2. Alto: schema sem as colunas do lançamento
1. Subir a API em um MySQL vazio.
2. Consultar `SHOW COLUMNS FROM financeiro`.

Esperado: `valor`, `descricao` e data. Obtido: nenhuma das três.

### A3. Baixo: descrição invisível ou não armazenável passa no DTO
1. Validar o corpo com `descricao` igual a `"\u200b"`, `"\u0000"` ou `"\ud800"`.

Esperado: 400. Obtido: aceito (200 na rota de sonda).
O efeito de `\ud800` na gravação não foi verificado.

### A4. Baixo: limite de 255 conta unidades UTF-16
1. Validar o corpo com 128 emojis na `descricao`.

Esperado: aceito, porque `VARCHAR(255)` conta caracteres. Obtido: 400.

### A5. Observação, por leitura de código: `erros[].chave` nulo
As mensagens do DTO são texto, e `GlobalExceptionHandler` só preenche `chave` quando a mensagem tem formato de chave. Afeta o i18n da F43.

## Testes executados

- `LancamentoManualContratoTest` (novo): DTO com o handler global, por uma rota de sonda. A3 e A4 estão com `@Disabled`; reativar na correção.
- Suíte completa: `mvn -q -B -f apps/api/pom.xml clean verify -Denforcer.skip=true`, saída 0. Unitários: 628, 0 falhas, 2 ignorados (A3 e A4). Integração: 868, 0 falhas.
- `mvn -q -B -f apps/api/pom.xml checkstyle:check -Denforcer.skip=true`, saída 0.
- Testes Maven rodaram no JDK 27, não no 21. `spotless:check` não foi executado.

## Sem cobertura

201 e `Location`, gravação, tipo persistido como texto, data futura, falha de banco durante a escrita e o log dela, migration, OpenAPI, perfil ADMIN, concorrência. Teclado, leitor de tela e i18n são da F43.

## Como repetir o roteiro caixa-preta

Requer Docker, JDK 21 e Python 3. Rodar na raiz do projeto. O roteiro derruba o contêiner no fim.

    docker run -d --rm --name f32-crivo-mysql -e MYSQL_DATABASE=mecanica_sao_jorge -e MYSQL_USER=mecanica -e MYSQL_PASSWORD=crivo-local -e MYSQL_ROOT_PASSWORD=crivo-root -p 127.0.0.1:33399:3306 mysql:8.4
    mvn -B -f apps/api/pom.xml clean package -DskipTests
    java -jar apps/api/target/api.jar --DB_URL=jdbc:mysql://127.0.0.1:33399/mecanica_sao_jorge --DB_USERNAME=mecanica --DB_PASSWORD=crivo-local --JWT_SECRET=crivo-segredo-descartavel-0123456789abcdef --SERVER_PORT=18099

Em outro terminal:

    htpasswd -nbBC 10 x senha-crivo-123
    python3 -I docs/qa/f32-crivo.py --base http://127.0.0.1:18099 --jwt-secret crivo-segredo-descartavel-0123456789abcdef --conteiner f32-crivo-mysql --senha-bcrypt '<hash após "x:">'

Saída desta rodada:

    login: 200
    [FALHOU] 01 saida valida: esperado 201, linhas +1; obtido 404, linhas +0
    [FALHOU] 02 a 09: os 21 casos dos criterios 01 a 09 obtiveram 404, linhas +0
    [PASSOU] 10 sem token: esperado 401, linhas +0; obtido 401, linhas +0
    [PASSOU] 10 token expirado: esperado 401, linhas +0; obtido 401, linhas +0
    [PASSOU] 10 token com assinatura alterada: esperado 401, linhas +0; obtido 401, linhas +0
    controle: token forjado valido em GET /api/v1/parcelas: 200
    [FALHOU] 13 OpenAPI: /api/v1/financeiro presente=False, respostas=[]
    [FALHOU] 12 colunas de financeiro: ['id:bigint unsigned:NO', 'tipo:varchar(10):NO', 'ordem_id:bigint unsigned:YES', 'pagamento_id:bigint unsigned:YES']
    [PASSOU] 11 banco indisponivel: esperado 500; obtido 500

A segunda linha acima é um resumo meu das linhas 02 a 09. O `[PASSOU]` do 11 não vale para o critério (ver tabela).
O log da API nesse 500 registrou só a classe da exceção e o caminho.
