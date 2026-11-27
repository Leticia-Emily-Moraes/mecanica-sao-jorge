---
status: aceito
date: 2026-11-25
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, ESPRESSO, CRIVO, VIGIA, ORLA, PERGAMINHO]
---

# Acrescentar `codigo` estável ao corpo de erro do handler global, com catálogo fechado no enum `CodigoErro`

Histórico de status:

* 2026-11-25: proposto (F05a, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f05a-cartografo-adr041-codigo-erro`, empilhado sobre `docs/f05a-adr-paginacao-e-nome-servico`.
* 2026-11-27: **aceito** pela pessoa dona do produto na revisão humana de 27/11 (20:13) da F05a, junto com os ADR-017, 032, 033, 041 e 042. Status gravado pelo CARTOGRAFO no ramo `docs/f05a-cartografo-adr047-lock-estoque`, sem mudar o texto da decisão. A partir daqui o ADR é imutável: mudança de decisão exige ADR novo que o substitua.

Vínculos: F05a (`GET /api/v1/servicos`, US-SRV-03 a US-SRV-06, PRD `docs/product/F05a-servicos-listar.md`) e as fatias seguintes do Catálogo, F11, F12, F14, F15, F16 e F17 (registro `docs/product/F05a-criterios-redistribuidos.md`), consumidas pela F36. Complementa o [ADR-011](ADR-011-handler-global-de-erro-e-mapeamento-de-status.md) (formato e status) e o [ADR-023](ADR-023-reportar-erros-de-campo-com-campo-e-chave-i18n-so-na-validacao-de-veiculo.md) (erro de campo `{campo, chave}`) **sem mudar nenhum campo que eles definem**. Também complementa o [ADR-019](ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md) (404 por exceção de domínio), o [ADR-020](ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md) (409 por `ConflitoException`) e o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (409 de gravação simultânea). O contrato de paginação que usa estes códigos no 400 está no [ADR-032](ADR-032-reaproveitar-contrato-de-listagem-do-adr-017-com-paginacao-extraida-no-service.md) e no ADR-040 (ramo `docs/f17-adr040-contrato-paginacao`).

## Contexto e problema

O corpo de erro do ADR-011 é `{timestamp, status, erro, mensagem, path, erros}`. Hoje, para saber **qual** erro aconteceu, o cliente só tem o `status` e o texto de `mensagem`. Dois 409 diferentes, dois 404 diferentes e todos os 400 de parâmetro se distinguem apenas pelo texto. O ADR-023 deu chave estável só ao erro de campo do veículo (`erros[].chave`). O erro como um todo continua sem identificador.

O Catálogo traz sete fatias com situações de erro novas: código de peça duplicado (F14), estoque insuficiente e saída concorrente (F16), peça e serviço inexistentes (F12, F15, F16). A F36 vai precisar reagir a cada uma. Sem um identificador estável, ela repete o que a F35 já precisou fazer com clientes: comparar texto.

Que identificador estável o corpo de erro deve carregar, de modo que as fatias do Catálogo o reusem sem quebrar o que login, clientes e veículos já consomem?

## Evidência (lida em 2026-11-25, não executada)

* `ErrorResponse` (na `main`, 00f3236) tem seis componentes e nenhum código. É construído em dois lugares: `GlobalExceptionHandler.buildResponse` e `RestAuthenticationEntryPoint.commence` (`git grep -n "new ErrorResponse(" main -- apps/api/src`). Nenhum teste constrói `ErrorResponse` diretamente.
* `AppError` já tem um campo `code` estável, com os valores `AUTH_CREDENCIAIS_INVALIDAS`, `CLIENTE_NAO_ENCONTRADO` e `VEICULO_NAO_ENCONTRADO`. **Nenhum código lê esse campo**: `git grep -n "getCode" main -- apps/api/src` volta vazio. O código existe, mas nunca chega à resposta.
* `ConflitoException` (409) não tem código. `CpfJaCadastradoException`, `EmailJaCadastradoException` e `PlacaJaCadastradaException` têm só a mensagem.
* O app compara texto: `apps/mobile/src/services/clients-service.ts:79-98` converte o 409 de cliente em erro de campo testando se `mensagem` é `CPF ja cadastrado` ou `Email ja cadastrado` (ADR-030, D3).
* O parser do app tolera campo novo: `apps/mobile/src/services/api-request.ts:51-58` lê só `erros` e `mensagem` de um objeto qualquer (`isRecord`). Um campo a mais não muda o que ele faz. Isso foi conferido por leitura, sem rodar o app.

## Fatores de decisão

* F1. **Aditivo.** Nenhum campo existente muda de nome, tipo ou valor. Medido assim: os testes atuais de F02, F03a a F03d e F04 passam sem edição de asserção, e o parser do app (`api-request.ts`) não muda.
* F2. **Um código por resposta, de lista fechada.** Todo corpo de erro tem `codigo` não nulo, e o valor vem de uma lista finita, nunca de texto montado com entrada. Medido por um teste de contrato que congela a lista.
* F3. **Um lugar só.** Os códigos são declarados num único tipo, e cada código novo é uma linha nesse tipo. Medido por `git grep`, que acha a declaração num só arquivo.
* F4. **Sem vazamento novo.** O código não distingue o que a API hoje deliberadamente não distingue (login com e-mail inexistente × senha errada; token ausente × inválido × expirado) e não carrega dado da requisição. Medido por caso de teste.
* F5. **Custo.** No máximo uma classe nova, nenhuma dependência nova no `pom.xml` e nenhuma mudança obrigatória no app.

## Opções consideradas

* A. Manter como está: `status` mais `mensagem` em texto, com chave só no erro de campo do veículo.
* B. Campo `codigo` no topo do `ErrorResponse`, tipado pelo enum `exception.CodigoErro` (`UPPER_SNAKE_CASE`). O código é genérico por handler e específico por exceção de domínio, e vale para toda a API.
* C. RFC 9457 (`ProblemDetail`), com `type` em URI por erro e extensões para `erros`.
* D. Reusar `erros[].chave` do ADR-023 para todo erro, inclusive os de rota, com chave pontuada (`servico.lista.parametro.invalido`).
* E. Igual à B, mas só nas rotas do Catálogo (`/servicos`, `/pecas`).

## Resultado da decisão

Opção escolhida: "B". É a única que atende os cinco fatores.

* A falha em F2: a F36 voltaria a comparar texto, que muda sem aviso.
* C falha em F1 e F5: troca o corpo de todos os erros e quebra login, clientes, veículos e o app de uma vez. O ADR-023 já a descartou pelo mesmo motivo.
* D falha em F2 e F3: mistura dois níveis (o erro da requisição e o erro de cada campo) na mesma lista. Um 404 passaria a ter `erros` não vazio, o que contraria a regra 5 do ADR-023.
* E falha em F3: o handler global teria dois formatos, decididos pela URL. A B já é aditiva para toda rota (F1), então restringir só acrescenta uma regra.

### Especificação normativa

1. `ErrorResponse` ganha o componente `CodigoErro codigo`, entre `erro` e `mensagem`. Ordem final: `timestamp`, `status`, `erro`, `codigo`, `mensagem`, `path`, `erros`. O construtor compacto rejeita `codigo` nulo (`Objects.requireNonNull`). O construtor de cinco argumentos sai, porque todo erro precisa de código (F2). Os dois pontos de construção são os da Evidência.
2. `br.com.mecanicasaojorge.api.exception.CodigoErro` é um `enum` público, sem campos e sem `@JsonValue`. O JSON é o `name()` da constante. **O nome da constante é o contrato**: renomear a constante é mudança incompatível.
3. Formato do nome: `^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$`. Código genérico não tem prefixo. Código de domínio é `<RECURSO>_<SITUACAO>`, com o recurso no singular, em português e sem acento.
4. `codigo` identifica a **situação da requisição**. O detalhe por campo continua em `erros[]` (`{campo, chave}`, ADR-023). Os dois coexistem: um 400 de validação tem `codigo: VALIDACAO_CAMPO` e a lista `erros`.
5. `mensagem` continua texto para pessoa, **fora do contrato**. Cliente novo (F36 em diante) decide pelo `codigo`, nunca pelo texto. Migrar `clients-service.ts` da F35 para `codigo` é opcional e fica com a ORLA, em PR separado.
6. `AppError(String code, String message)` passa a `AppError(CodigoErro codigo, String message)`, e o handler usa `ex.getCodigo()` em `handleAppError`, `handleRecursoNaoEncontrado` e `handleCredenciaisInvalidas`. `ConflitoException` ganha o mesmo parâmetro, e o handler usa o código dela em `handleConflito`.
7. Código nunca é montado com entrada, nem com `ex.getMessage()`, nome de classe ou valor rejeitado. O tipo `enum` garante isso em compilação.
8. **Estabilidade.** Código publicado (presente num release ou consumido pelo app) nunca é renomeado nem ganha outro significado. Removê-lo exige ADR novo. Para acrescentar um código, quatro passos no mesmo PR: a constante em `CodigoErro`, a linha na lista congelada do `CodigoErroTest`, a linha em `docs/api/erros.md` (PERGAMINHO) e o aviso ao dono do front que o consome.
9. springdoc: `ErrorResponse.codigo`, tipado como enum, deve sair no schema com a lista de valores. Pelo que conheço do springdoc, isso acontece sem anotação extra. Isso **não foi verificado** nesta etapa, e o CRIVO confere em `/v3/api-docs`.

### Catálogo inicial de códigos

Genéricos, emitidos pelo handler para qualquer rota:

| `codigo` | Status | Origem (handler atual) |
|---|---|---|
| `VALIDACAO_CAMPO` | 400 | `MethodArgumentNotValidException`; `HandlerMethodValidationException` com erro de corpo; `HttpMessageNotReadableException` quando `CampoDeTipoVeiculo` identifica o campo (ADR-028) |
| `PARAMETRO_INVALIDO` | 400 | `HandlerMethodValidationException` sem erro de corpo; `ConstraintViolationException`; `MethodArgumentTypeMismatchException`; `MissingPathVariableException` depois da conversão |
| `CORPO_INVALIDO` | 400 | `HttpMessageNotReadableException` sem campo identificado |
| `NAO_AUTENTICADO` | 401 | `RestAuthenticationEntryPoint`, com um código só para token ausente, malformado, de outra chave ou expirado (F4) |
| `RECURSO_NAO_ENCONTRADO` | 404 | `NoResourceFoundException` e `NoHandlerFoundException` (rota inexistente) |
| `METODO_NAO_PERMITIDO` | 405 | `HttpRequestMethodNotSupportedException` |
| `GRAVACAO_SIMULTANEA` | 409 | `PessimisticLockingFailureException` (ADR-027) |
| `TIPO_CONTEUDO_NAO_SUPORTADO` | 415 | `HttpMediaTypeNotSupportedException` |
| `ERRO_INTERNO` | 500 | `Exception` e `MissingPathVariableException` antes da conversão |

De domínio, que já existem e passam a aparecer na resposta:

| `codigo` | Status | Exceção | Observação |
|---|---|---|---|
| `AUTH_CREDENCIAIS_INVALIDAS` | 401 | `CredenciaisInvalidasException` | já é o `CODE` atual; um código só para e-mail inexistente e senha errada (F4) |
| `CLIENTE_NAO_ENCONTRADO` | 404 | `ClienteNaoEncontradoException` | já é o `CODE` atual |
| `VEICULO_NAO_ENCONTRADO` | 404 | `VeiculoNaoEncontradoException` | já é o `CODE` atual |
| `CLIENTE_CPF_DUPLICADO` | 409 | `CpfJaCadastradoException` | novo; o nome é o exemplo do javadoc de `AppError` |
| `CLIENTE_EMAIL_DUPLICADO` | 409 | `EmailJaCadastradoException` | novo |
| `VEICULO_PLACA_DUPLICADA` | 409 | `PlacaJaCadastradaException` | novo; `erros[0]` continua `{placa, veiculo.form.placa.duplicada}` |

Reservados para o Catálogo. O nome fica fixado aqui para a F36 planejar, mas a constante só entra no enum no PR de quem o emite (regra 8). Assim nenhum código fica declarado sem emissor:

| `codigo` | Status | Feature | Observação |
|---|---|---|---|
| `SERVICO_NAO_ENCONTRADO` | 404 | F12 | subclasse de `RecursoNaoEncontradoException` (ADR-019) |
| `PECA_NAO_ENCONTRADA` | 404 | F15, F16 | idem |
| `PECA_CODIGO_DUPLICADO` | 409 | F14 | subclasse de `ConflitoException`, com `erros[0]` no campo `codigo` (US-PEC-05) |
| `ESTOQUE_INSUFICIENTE` | a decidir na F16 | F16 | US-EST-03 e US-EST-07 pedem 400, e o ADR-011 mapeia regra de negócio (`AppError`) para 422. O status é decisão do ADR da F16; o nome do código não depende dele |

A F05a emite só códigos genéricos: `PARAMETRO_INVALIDO` (`size`, `page`, `q` e `ativo` inválidos), `NAO_AUTENTICADO`, `METODO_NAO_PERMITIDO` (`POST` até a F11), `RECURSO_NAO_ENCONTRADO` e `ERRO_INTERNO`. Nenhuma fatia do Catálogo cria handler novo para esses casos.

### Exemplo

```json
{
  "timestamp": "2026-11-25T14:03:11.204-03:00",
  "status": 400,
  "erro": "Bad Request",
  "codigo": "PARAMETRO_INVALIDO",
  "mensagem": "Parametro invalido: size",
  "path": "/api/v1/servicos",
  "erros": []
}
```

### Fluxo

```mermaid
flowchart LR
    Req[Requisição] --> Sec{Token válido?}
    Sec -- não --> EP[RestAuthenticationEntryPoint<br/>codigo NAO_AUTENTICADO]
    Sec -- sim --> Ctl[Controller]
    Ctl -->|Bean Validation / conversão| H[GlobalExceptionHandler]
    Ctl --> Svc[Service]
    Svc -->|AppError / ConflitoException<br/>com CodigoErro da subclasse| H
    Svc -->|exceção inesperada| H
    H -->|codigo genérico por tipo<br/>ou o da exceção de domínio| Body[ErrorResponse<br/>timestamp, status, erro, codigo, mensagem, path, erros]
    EP --> Body
```

### Dado pessoal e ameaças

`codigo` não é dado pessoal e não carrega dado da requisição. Este ADR não cria finalidade, base legal nem prazo de retenção. O `codigo` não entra em log; as linhas de log atuais não mudam.

| Ameaça (STRIDE) | Onde | Mitigação | Verificação |
|---|---|---|---|
| Information disclosure | código revelando o que o status não revela | um código para todo 401 de token e um para todo 401 de login (F4). `CLIENTE_CPF_DUPLICADO` revela que o CPF existe, o mesmo que a mensagem `CPF ja cadastrado` já revela hoje, risco aceito no ADR-020 | casos de teste de 401 com token ausente, malformado e expirado, todos com `NAO_AUTENTICADO` |
| Information disclosure | eco de entrada ou de mensagem interna | código só de `enum` (regra 7); `mensagem` do 500 continua fixa (ADR-011) | compilação; `git grep` da Confirmação |
| Tampering | cliente injetando código | `codigo` só sai na resposta e nunca é lido da requisição | revisão de PR |
| Repudiation | n/a | o log não muda | n/a |
| Denial of service | n/a | nenhum custo por requisição além de uma referência a `enum` | n/a |
| Elevation of privilege | n/a | não muda autorização | n/a |

### Consequências

* Bom, porque a F36 e as próximas telas decidem pelo `codigo`, e uma troca de texto em `mensagem` deixa de quebrar o app.
* Bom, porque o `code` que `AppError` já guardava passa a ter uso. Os três códigos existentes não mudam de nome.
* Bom, porque a mudança é aditiva: o app atual ignora o campo novo, e as asserções existentes sobre `mensagem` e `erros` continuam válidas.
* Bom, porque as fatias do Catálogo já sabem o nome dos códigos que vão emitir, e a revisão confere um enum em vez de textos espalhados.
* Ruim, porque as 18 chamadas de `buildResponse` do handler (contadas por `grep` na `main` em 2026-11-25), as seis subclasses de exceção e o `RestAuthenticationEntryPoint` mudam no mesmo commit. É um diff grande num arquivo transversal.
* Ruim, porque agora há dois identificadores estáveis, `codigo` (requisição) e `erros[].chave` (campo), que alguém pode confundir. A regra 4 e o exemplo existem para isso.
* Ruim, porque a F05a, que é uma listagem, passa a carregar uma mudança transversal. Se a pessoa preferir, ela vai num PR próprio antes da F05a (ver Mais informações).
* Neutro, porque o `status` continua sendo o primeiro critério de decisão do cliente. O `codigo` refina, não substitui.

### Risco residual

* Uma constante renomeada por engano quebra o app sem erro de compilação no front. Mitigação: a lista congelada no `CodigoErroTest`.
* Uma exceção nova sem handler cai em `ERRO_INTERNO` e esconde a situação real do cliente. Mitigação: a linha de log do 500 já traz a classe da exceção, e o CRIVO confere o código esperado em cada cenário de erro das fatias.
* O status do `ESTOQUE_INSUFICIENTE` (400 × 422) continua aberto até o ADR da F16. Se ficar 400, é a primeira regra de negócio fora do 422 do ADR-011, e isso precisa ser registrado lá.
* A lista de valores do enum no springdoc é suposição até o `/v3/api-docs` ser conferido.
* Enquanto este ADR estiver `proposto`, a F05a não pode afirmar o `codigo` nos testes dela. Os critérios 03 a 06 provam o formato atual.

### Confirmação

* `CodigoErroTest` (unitário): o conjunto de `CodigoErro.values()` é igual a uma lista literal no teste, e todo nome casa com o formato da regra 3. Renomear ou remover uma constante quebra o teste.
* `GlobalExceptionHandlerTest`: um caso por linha da tabela de genéricos, com asserção em `$.codigo`.
* Teste do `RestAuthenticationEntryPoint` ou IT: 401 sem token, com token malformado e com token expirado, todos com `codigo: NAO_AUTENTICADO`.
* IT da F05a (`ServicoListagemIT`), depois do aceite: `size=101` e `ativo=abc` com `PARAMETRO_INVALIDO`, sem token com `NAO_AUTENTICADO`, falha de consulta com `ERRO_INTERNO`.
* Os testes atuais de F02, F03a a F03d e F04 passam sem edição de asserção existente. Só se acrescentam asserções de `codigo`.
* `git grep -n "enum CodigoErro" -- apps/api/src/main` acha um arquivo. `git grep -n "getCode()" -- apps/api/src/main` volta vazio depois da troca para `getCodigo()`.
* O CRIVO confere `ErrorResponse.codigo` com a lista de valores em `/v3/api-docs`.
* Revisão de PR de cada fatia do Catálogo: código novo vem com as quatro partes da regra 8.

## Prós e contras das opções

### A. Manter como está

* Bom, porque o custo é zero e nada muda para F35, login, clientes e veículos.
* Neutro, porque o `status` já separa as famílias de erro.
* Ruim, porque o app compara texto (`clients-service.ts:79-98`), e a F36 faria o mesmo para `ESTOQUE_INSUFICIENTE`, `PECA_CODIGO_DUPLICADO` e os 404 (falha F2).
* Ruim, porque o `code` de `AppError` continua guardado e sem uso.
* Custo do descarte: um campo a mais no corpo e a mudança de assinatura das exceções.

### B. `codigo` no topo, enum `CodigoErro` (escolhida)

* Bom, porque atende F1 a F5 e reaproveita os três códigos que já existem.
* Bom, porque o compilador impede código montado com entrada (regra 7).
* Ruim, porque o diff no handler e nas exceções é grande e toca código de feature já entregue (F02, F03, F04).
* Ruim, porque cria um segundo identificador estável ao lado de `erros[].chave`.

### C. RFC 9457 `ProblemDetail`

* Bom, porque é padrão de mercado, o Spring 7 suporta nativamente e `type` é um identificador estável.
* Ruim, porque troca o corpo inteiro (`title`, `detail`, `instance` no lugar de `erro`, `mensagem`, `path`) e quebra os consumidores atuais (falha F1 e F5).
* Ruim, porque `type` como URI pede uma convenção de URL de documentação que o projeto não tem.
* Custo do descarte: abrir mão do padrão. Se a API virar pública (SaaS), vale reavaliar com um ADR novo.

### D. `erros[].chave` para todo erro

* Bom, porque não cria campo novo.
* Ruim, porque um 404 ou 401 passaria a ter `erros` não vazio, o que contraria o ADR-023 e mistura nível de requisição com nível de campo (falha F2).
* Ruim, porque a chave é decidida por regex sobre a mensagem (ADR-023), um mecanismo frágil demais para ser o identificador principal (falha F3).
* Custo do descarte: nenhum.

### E. `codigo` só nas rotas do Catálogo

* Bom, porque o diff não toca F02, F03 e F04.
* Ruim, porque o handler global decide o formato pela URL, e a mesma exceção sai com e sem código conforme a rota (falha F3).
* Ruim, porque, quando clientes precisarem do código, a mudança volta inteira.
* Custo do descarte: o diff maior da B nas features antigas.

## Mais informações

* Quem implementa: o ESPRESSO, num commit próprio (`feat(exception): ...`), depois do aceite. O lugar padrão é o PR da F05a, por ser a primeira fatia do Catálogo. A alternativa é um PR próprio antes da F05a. A escolha é da pessoa com o REGENTE, e o conteúdo é o mesmo nos dois casos.
* Pendências: o status do `ESTOQUE_INSUFICIENTE` (ADR da F16); `docs/api/erros.md` (PERGAMINHO, no PR da implementação); migração opcional da F35 para `codigo` (ORLA).
* Revisitar se a API passar a ter consumidor externo (SaaS), quando o RFC 9457 volta a ser candidato, ou se o 403 por perfil entrar (código `ACESSO_NEGADO`, ainda sem emissor).
* Pela regra da casa, nenhuma fatia do Catálogo afirma `codigo` em teste antes do aceite deste ADR.
