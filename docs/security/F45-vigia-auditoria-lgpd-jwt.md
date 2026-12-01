# F45: auditoria do VIGIA dos dados pessoais do cliente e do JWT da Sprint 02

Dono: VIGIA (AppSec e LGPD). Data: 2026-11-25. Etapa 4 de 7 da F45 (BUSSOLA > CARTOGRAFO > ESPRESSO > **VIGIA** > ESQUADRO > ORLA > CRIVO).

Base revisada: branch `docs/f45-revisao-sprint-02-rodada-2` em `8d7a8c0`. O código de produção da API (`apps/api/src/main`) é igual ao da `origin/main` `00f3236`, conferido com `git diff --stat origin/main HEAD -- apps/api/src/main`, que sai vazio. Só mudaram dois IT e o `jest.config.js`.

Pedido do comandante: auditar finalidade, base legal, prazo de retenção e política de descarte do dado do cliente; conferir o mascaramento de CPF, telefone e email em log, fixture e mensagem de erro; revisar a autenticação JWT dos endpoints da sprint; dar severidade e evidência a cada achado.

Regra desta etapa: o limite de 5 correções pequenas da F45 já foi usado (N-05, N-06, LG-04, N-09, LG-03). Por isso nenhum achado abaixo foi corrigido em código de produto. Cada um tem dono e destino. A única mudança de conteúdo fora deste arquivo é na documentação do próprio VIGIA (política e registro LGPD, seção 7).

## 1. Método: o que verifiquei e o que só li

| Tipo | O quê |
|---|---|
| Executado contra a API real | Jar gerado do `HEAD` com `apps/api/mvnw -B -q -f apps/api/pom.xml -DskipTests clean package`, `mysql:8.4` descartável e o script [`f45_vigia_sondagem_jwt_lgpd.py`](f45_vigia_sondagem_jwt_lgpd.py) (seção 3) |
| Executado no repositório | Varredura de CPF com dígito verificador válido em `git ls-files apps docs` (seção 4) |
| Só leitura | `SecurityConfig`, `JwtConfig`, `AuthService`, `application.yml`, `ClienteService`, `VeiculoService`, `GlobalExceptionHandler`, ADR-002, ADR-004, a política de dados do cliente e o registro LGPD |
| Não executado | App em aparelho (armazenamento do token e tela), rotina de descarte (não existe), backup (não existe), força bruta no login, `osv-scanner` e `npm audit` (as dependências não mudaram nesta feature) |

Dado usado: só fictício. CPF `12345678900` e série `1234567890x` com dígito inválido, DDD 20 (não existe), email `@example.com`, placa `ZZZ9Z99`. Senha do banco, `JWT_SECRET` e senha do usuário saem de `secrets.token_urlsafe` a cada execução e nunca são impressos.

## 2. Ciclo do dado pessoal do cliente

Base legal e prazos são **proposta do VIGIA** (P1), não aprovada pela controladora. A coluna "Estado no código" é o que conferi em `00f3236`.

| Dado | Coleta | Finalidade | Base legal (art. 7º), proposta | Quem acessa | Para onde vai | Retenção, proposta | Descarte definido | Estado no código |
|---|---|---|---|---|---|---|---|---|
| `clientes.nome` | Obrigatória | Identificar o cliente na OS | V | Qualquer usuário autenticado (sem RBAC, risco A3) | Lista, detalhe, 201, 200, detalhe do veículo (`clienteNome`) | R1: 5 anos depois do último evento; R2: 12 meses sem OS | Texto fixo (política, seção 4) | Coleta conforme. Nunca em log (provado, 3.5) |
| `clientes.telefone` | Obrigatória na API | Contato sobre orçamento, valor e veículo pronto | V | Idem | Lista, detalhe, 201, 200, completo | R1 ou R2 | NULL | Conforme. Nunca em log, em nenhuma forma (provado) |
| `clientes.email` | Opcional, único quando preenchido | Idem | V | Idem | Lista, detalhe, 201, 200 | R1 ou R2 | NULL | Conforme. 409 sem o valor (provado) |
| `clientes.cpf` | **Obrigatória na API** (`ClienteRequest.java:25`, `@NotBlank`), contra a política 2.2, que diz opcional | Emissão de nota fiscal | II, só quando houver nota | Qualquer usuário autenticado, **inclusive token de usuário desativado** (VG-01) | Detalhe, 201, 200, completo, sem máscara. Nunca na lista e nunca buscável (`?q=<cpf>` deu 0) | Segue o cliente (R4) | NULL | **Divergente** da política: coleta de todo cliente, não só de quem pede nota (LG-07, F-API-4). Dígito não validado (R4-01, parecer na 6.1) |
| `clientes.endereco` | Opcional | Nota ou busca e entrega | II ou V | Igual ao CPF | Detalhe, 201, 200 | Segue o cliente | NULL | Conforme. Nunca em log (provado) |
| `veiculos.placa` | Obrigatória, única | Identificar o veículo da OS | V | Qualquer usuário autenticado | Respostas de veículo, completa | Igual ao dono | `ANON<id>` | Conforme. 409 sem a placa, log sem a placa nas duas formas (provado) |
| `veiculos.marca/modelo/ano/cor` | Marca, modelo, ano obrigatórios; cor opcional | Execução do serviço | V | Idem | Detalhe e lista de veículos | Igual ao dono | Mantidos (deixam de identificar sem placa) | Conforme |
| Token JWT (identifica o funcionário) | No login | Controle de acesso | V e IX (dado de `usuarios`) | O próprio app | Keychain/Keystore do aparelho (`expo-secure-store`, `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, por leitura) | 7 dias (`application.yml:32`), sem revogação | Expira, ou logout local | Ver VG-01 a VG-04 |

Para onde **não** vai, conferido: log da aplicação (3.5), mensagem de erro (3.4), resultado da busca por CPF (3.6), URL gerada pelo app (por leitura). Não há terceiro, backup ou coletor de log hoje.

Descarte: a regra está **definida** (política, seções 3.1 e 4: anonimização, nunca `DELETE`, placa `ANON<id>`), mas **não existe rotina nem procedimento executável** (P2). Hoje nenhum dado de cliente sai do banco por prazo. Com dado fictício isso não tem impacto; com o primeiro cliente real, o prazo R2 começa a contar sem nada que o cumpra (LG-02, Alta, já registrado).

## 3. Evidência executada (2026-11-25)

Comando: `python3 -I docs/security/f45_vigia_sondagem_jwt_lgpd.py <pasta de trabalho fora do repo>`. Sai com código 0. O script sobe `mysql:8.4` (contêiner `f45-vigia-mysql`, só em `127.0.0.1:13399`) e a API (`127.0.0.1:18099`), semeia um usuário com hash bcrypt, faz login real, sonda e remove contêiner e processo no `finally`. Última linha da saída: `limpeza: api encerrada, conteiner removido`. Primeira tentativa: o `apps/api/target/api.jar` estava velho e deu 405 no POST. Recompilei, e as execuções seguintes usaram o jar novo.

### 3.1 Quem não deveria entrar (16 chamadas, todas 401)

Token ausente, expirado com assinatura válida, assinado com outra chave fictícia de mais de 32 bytes e `alg: none`, em `GET /clientes`, `GET /clientes/1`, `GET /veiculos/1` e `GET /clientes/1/veiculos`. Todas responderam `401` com `"mensagem":"Nao autenticado"` e `"erros":[]`. `PUT /clientes/1` e `POST /clientes/1/veiculos` com token expirado também deram 401. Depois disso, o banco seguia com `nome no banco depois do PUT expirado: Cliente Ficticio Vigia` e `veiculos no banco: 1`.

### 3.2 O que o decoder aceita além do token do login

Todos assinados com o `JWT_SECRET` da execução, exceto o último, que é o token real do login:

| Token | Status | Saída real |
|---|---|---|
| `iss` de outro ambiente (`outro-ambiente`) | **200** | corpo do detalhe com `cpf`, `telefone`, `email` e `endereco` completos |
| sem `iss` | **200** | idem |
| `sub` de usuário inexistente (`999999`) | **200** | idem |
| expirado há 30 s | **200** | idem |
| expirado há 90 s | 401 | `Nao autenticado` |
| token do login depois de `UPDATE usuarios SET ativo = 0` | **200** | idem |
| login do mesmo usuário desativado | 401 | `Credenciais inválidas` |

Leitura do código que explica: `JwtConfig.java:43` monta `NimbusJwtDecoder.withSecretKey(...).macAlgorithm(MacAlgorithm.HS256).build()` sem `setJwtValidator`. Ficam só os validadores padrão do Spring: assinatura e `exp` com 60 s de tolerância. O `iss` é emitido (`AuthService.java:28`) e nunca conferido. O `ativo` só é checado no login (`AuthService.java:61`).

### 3.3 Mensagens de erro com dado pessoal (corpo)

| Caso | Status | `mensagem` real |
|---|---|---|
| POST com o CPF de outro cliente, com pontuação diferente | 409 | `CPF ja cadastrado` |
| POST com o email de outro cliente, em outra caixa | 409 | `Email ja cadastrado` |
| PUT de outro cliente com o CPF do primeiro | 409 | `CPF ja cadastrado` |
| PUT de outro cliente com o email do primeiro | 409 | `Email ja cadastrado` |
| POST com CPF `98765abc432` | 400 | `cpf deve ter 11 digitos` |
| POST com telefone `209123456` | 400 | `telefone deve ter 10 ou 11 digitos` |
| POST com email `sem-arroba` | 400 | `email invalido` |
| POST com JSON malformado contendo CPF | 400 | `Corpo da requisicao invalido` |
| POST de veículo com placa de outro (`zzz-9z99`) | 409 | `Placa ja cadastrada`, `chave` `veiculo.form.placa.duplicada` |
| `GET /clientes/12345678900` | 404 | `Cliente nao encontrado`, com `path` `/api/v1/clientes/12345678900` (VG-07) |

Busca em todos os corpos de erro e de busca: `98765abc432` 0, `sem-arroba` 0, `55566677788` 0, `zzz-9z99` 0, `VIGIA.F45` 0, `Exception` 0, `at br.com` 0, `org.springframework` 0. `209123456` deu 8, e é falso positivo: é trecho do telefone fictício `20912345678` que volta nos 200 da lista. Nenhum dos 8 está num corpo de erro (as mensagens estão na tabela acima).

### 3.4 Log da API (79 linhas)

`grep -c` no log da execução: nome 0, `Ficticio` 0, telefone `20912345678` 0, `91234-5678` 0, `912345678` 0, telefone mascarado `*******5678` 0, email em minúscula e maiúscula 0, `Rua Ficticia` 0, `98765abc432` 0, `209123456` 0, `sem-arroba` 0, `55566677788` 0, placa `ZZZ9Z99` e `zzz-9z99` 0, `OR 1=1` 0, `Duplicate entry` 0, `Exception:` 0, linha de stack 0, CPF com máscara `***.*56.7**-**` 0, senha do usuário 0, `JWT_SECRET` 0, token do login 0, senha do banco 0.

`12345678900` deu **1**: a linha `clientes.detalhar.naoEncontrado clienteId=12345678900`, que vem do id digitado no caminho, não do CPF gravado (VG-07).

Linhas de cliente e veículo, com contagem (o `usuarioId` foi omitido na impressão): `clientes.criar clienteId=1` e `=4`; `clientes.detalhar clienteId=1` (5); `clientes.detalhar.naoEncontrado clienteId=12345678900`; `clientes.editar.conflito clienteId=4` (2); `clientes.listar qLen=… page=0 size=20 total=…` (8); `veiculos.criar veiculoId=1 clienteId=1`; `veiculos.criar.placaDuplicada clienteId=1`. Todas no formato das seções 6.3 a 6.7 da política.

### 3.5 Busca pelo parâmetro real `q` (injeção e minimização)

| `q` | Resultado |
|---|---|
| `%`, `_`, `\` | 0 itens |
| `' OR 1=1 -- ` e `" OR "1"="1` | 0 itens, 200, sem erro |
| `vigia.f45` (email) e `91234-5678` (telefone) | 1 item, o cliente fictício |
| `12345678900` (CPF gravado) | 0 itens: a busca não procura por CPF |

Isto substitui a evidência de injeção da rodada 4 do ESPRESSO, que usou `?busca=` (VG-06).

### 3.6 Cabeçalho

`Cache-Control` do 201 da criação: `no-cache, no-store, max-age=0, must-revalidate`.

## 4. CPF com dígito verificador válido no repositório

Script de varredura no scratchpad, fora do repo. Ele percorre `git ls-files apps docs`, acha CPF com e sem pontuação e confere os dois dígitos verificadores, recusando os de dígito repetido. Imprime só `123.***.***-09`, nunca o número inteiro. Saída real, antes das trocas desta etapa:

    48 ocorrências, 7 CPFs distintos, 20 arquivos
    529.***.***-25 (24)  123.***.***-09 (11)  987.***.***-00 (7)
    111.***.***-35 (2)   390.***.***-05 (2)   168.***.***-09 (1)   862.***.***-57 (1)

O número bate com a contagem do TORRE (48 e 7), mas agora são **20 arquivos, não 18**. Os dois a mais foram criados depois da limpeza `b31f3bf` (LG-05):

* `docs/design/F45-evidencia-app-orla-rodada-2.md:52-53`: semente do teste real do app (ORLA);
* `docs/product/f45-sondagem-api-put-404.sh:7`: corpo do PUT de 404 (ESPRESSO).

Também `docs/product/f45-sondagem-api.sh:4-10` **gera** um CPF válido em tempo de execução (`cpf 111444777`). Não deixa o número no repo, mas grava um CPF válido no banco de teste.

Os 18 restantes: 10 arquivos de teste do app, 3 da API (`ClienteCriarIT.java`, `MascaraDadoPessoalTest.java:42`, `ClienteAtualizarServiceTest.java`), o comentário de produto `apps/mobile/src/formatters/cpf-format.ts:6` e os documentos `F26-prototipo-clientes-veiculos.md:58,559`, `f26-frames/dados-ficticios.test.mjs:37`, `ADR-020…md:143` e a própria política (`politica-dados-pessoais-cliente.md:385,720,728`).

Nesta etapa troquei só os dois da seção 8.4 da política, que são do VIGIA (seção 7). Depois disso, a mesma varredura dá `total validos: 46`, em 20 arquivos, e 0 nos arquivos novos desta etapa (`git ls-files -o docs/security`). A linha 385 fica, porque espelha `MascaraDadoPessoalTest.java:42`: as duas mudam juntas na F-API-6. Para o resto vale a ressalva da seção 6.4.

## 5. Achados

Severidade da regra da casa: Crítica, Alta, Média e Baixa. Nenhum achado Crítico ou Alto novo. O Alto que existe é o LG-02 (P1 a P4), que já estava registrado.

| ID | Sev. | OWASP / LGPD | Achado e evidência | Impacto concreto | Correção específica | Dono | Destino e prazo |
|---|---|---|---|---|---|---|---|
| VG-01 | **Média** | A07, A01 / LGPD art. 46 | Usuário desativado segue lendo e gravando cliente com o token que já tinha, por até 7 dias (3.2: 200 com CPF e endereço depois de `ativo = 0`; login dele dá 401). `application.yml:32` `JWT_EXPIRATION_MINUTES:10080`, sem revogação (ADR-004, linha 72, "Neutro"). Já estava no B2 e no P8, agora provado por HTTP na `main` | Funcionário desligado ou celular perdido mantém acesso ao cadastro inteiro (CPF, telefone, endereço de todos os clientes) por até 7 dias. Desativar no banco não corta | (a) No `JwtConfig`, um `JwtAuthenticationConverter` (ou um `OAuth2TokenValidator<Jwt>`) que busca `usuarios` pelo `sub` e recusa com 401 quando o usuário não existe ou tem `ativo = false`. É uma consulta por PK por requisição, proporcional ao porte. (b) Baixar o padrão de `JWT_EXPIRATION_MINUTES` para um turno (`720`), com o app pedindo login de novo. Recomendo (a). (b) sozinho só encurta a janela. IT: login, `UPDATE usuarios SET ativo = 0`, `GET /clientes/1` dá 401, e `sub` inexistente dá 401 | ESPRESSO implementa; CARTOGRAFO atualiza o ADR-004; VIGIA revisa | Card novo **F-API-9** `fix(security): recusar token de usuario inativo, inexistente ou de outro emissor`. Antes do primeiro cliente real, prazo 2026-12-04, com P1 a P4. Até lá, quem desliga funcionário troca o `JWT_SECRET`: isso derruba todos os tokens, e o procedimento entra na P2 |
| VG-02 | Baixa | A07 | `iss` emitido e não conferido: token com `iss` `outro-ambiente` ou sem `iss` dá 200 (3.2). `JwtConfig.java:43` sem `setJwtValidator` | Hoje há um ambiente só. Se dev, homologação e produção dividirem o `JWT_SECRET` por engano, o token de um vale nos outros. Defesa em profundidade, sem exploração com o segredo protegido | `decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer("mecanica-sao-jorge-api"))`, com a constante tirada do `AuthService` para um lugar só. IT: `iss` errado e ausente dão 401 | ESPRESSO | F-API-9 (mesmo PR do VG-01) |
| VG-03 | Baixa | A07 | `sub` de usuário que não existe (`999999`) dá 200 (3.2) | Só pesa se o segredo vazar: quem tem o segredo forja qualquer `sub`. Mostra que nada liga o token a um usuário vivo | Fechado pela correção (a) do VG-01 | ESPRESSO | F-API-9 |
| VG-04 | Baixa | A07 | Token vencido há 30 s dá 200, e há 90 s dá 401 (3.2): tolerância padrão de 60 s do `JwtTimestampValidator` | Janela de 1 minuto além do `exp`. Sem impacto prático com expiração de 7 dias | Confirma o item "tolerância do token vencido" já previsto na F-API-3. Se a F-API-9 montar o validador, usar `new JwtTimestampValidator(Duration.ofSeconds(5))` e documentar no ADR-004 | ESPRESSO | F-API-3 (existente) |
| VG-05 | Baixa | A05 | Por leitura: `/v3/api-docs/**` e `/swagger-ui/**` estão em `PUBLIC_PATHS` (`SecurityConfig.java:25-27`), e o `application.yml:22-26` não desliga o springdoc em nenhum perfil. **Não sondei** por HTTP nesta etapa | Quem alcança a API sem login lê o contrato inteiro: rotas, campos de CPF e endereço, mensagens. Não vaza dado, mas facilita mapear a superfície quando houver deploy | `springdoc.api-docs.enabled: ${SPRINGDOC_ENABLED:false}` e `springdoc.swagger-ui.enabled: ${SPRINGDOC_ENABLED:false}`, com `SPRINGDOC_ENABLED=true` no `.env.example` local. Teste: com a variável ausente, `GET /v3/api-docs` dá 404 | ESPRESSO; ANCORA no deploy | Antes do primeiro deploy fora da máquina local. Card a abrir pela BUSSOLA, sem prazo até haver deploy |
| VG-06 | Baixa | Qualidade da prova (A03) | `docs/product/f45-sondagem-api.sh:72-75` testa injeção e busca com `?busca=`, e a API usa `q`. O parâmetro é ignorado, e a evidência de injeção da rodada 4 não testou nada | Prova falsa de "injeção não passa". A vulnerabilidade **não existe**: a sondagem do VIGIA com `q` provou (3.5) | Trocar `busca` por `q` no script, ou apontar para a seção 3.5 desta auditoria | ESPRESSO | Próxima rodada do ESPRESSO. Sem card: é documento da F45 |
| VG-07 | Baixa, risco a aceitar | A09 / LGPD | Número de 11 dígitos digitado no caminho (`GET /clientes/12345678900`) vai para o log como `clienteId=` e volta no `path` do 404 (3.3, 3.4) | Só se alguém montar a URL com um CPF à mão. O app monta a URL com o id do cadastro (`apps/mobile/src/services/clients-service.ts:143`, por leitura), e o dado gravado não vaza | Nenhuma no código: logar o id é a regra 6.4 da política. Aceitar e registrar | Pessoa (aceite) | Ressalva, sem card |
| VG-08 | Média | LGPD (registro, art. 37) | `lgpd-registro-dados-pessoais.md` dizia que a V4 e o PR #22 estavam "fora da `main`" e que CPF e endereço não eram coletados. Tudo isso está na `main` `00f3236`, e a F03c coleta CPF de todo cliente | Registro de operações desatualizado: quem consulta acha que o sistema não guarda CPF | **Corrigido nesta etapa** (seção 7) | VIGIA | Fechado. A consolidação da política continua na F-DOC-2 |
| VG-09 | Baixa | LGPD (minimização em teste) | 2 arquivos novos da F45 com CPF de dígito válido depois da limpeza `b31f3bf` (seção 4) | Regressão do LG-05 dentro da própria feature. Número que pode ser de pessoa real, num repositório | ORLA: semente com CPF do gerador `cpfFicticio` (F-APP-8), e a evidência sem o número. ESPRESSO: `11144477700` no PUT de 404, já que a API não valida o dígito e o 404 não depende do CPF | ORLA, ESPRESSO | Mesma ressalva do LG-05, prazo 2026-12-04 |

Conferido sem achado:

* 401 nas quatro rotas de leitura e nas duas de escrita sondadas, nas quatro formas de token ruim, sem efeito no banco.
* Mensagens de 400, 409 e corpo ilegível sem valor enviado. O 409 de CPF, email e placa não diz qual cliente tem o dado.
* Log sem nome, telefone, email, endereço, CPF gravado (cru ou mascarado), placa, segredo ou stack.
* Busca parametrizada: `%`, `_` e `\` escapados, aspas sem efeito, CPF fora do índice de busca.
* `Cache-Control: no-store` no 201.
* Os ataques de token já cobertos por IT (`ClienteCriarIT`, `ClienteAtualizarIT`, `ClienteDetalheIT`, `VeiculoSegurancaIT`) não incluem `iss` errado, `sub` inexistente nem usuário desativado. Por isso o VG-01 e o VG-02 passaram até aqui.

Conhecido e fora desta etapa: o login não tem limite de tentativas (backlog). Não testei força bruta, por estar fora do pedido e por gerar carga sem necessidade.

## 6. Pareceres do VIGIA

### 6.1 B4 / R4-01 / LG-09: a API aceita CPF com dígito verificador errado

Fato (ESPRESSO, rodada 4): `11144477700` e `00000000000` voltam 201. O app recusa os dois (ADR-030).

Parecer: **a API passa a recusar, com 400, o CPF informado cujo dígito verificador não confere ou cujos 11 dígitos são todos iguais.** A mensagem fica fixa, `cpf invalido`, com `erros[]` `campo` `cpf`, e nunca leva o valor. CPF ausente segue a P9 (6.2).

* LGPD, art. 6º, V (qualidade dos dados): guardar um CPF que não existe não serve à finalidade (nota fiscal) e quebra o pedido do titular por CPF (art. 18). Com dígito errado, o mesmo titular pode ter dois cadastros que o índice `uk_clientes_cpf` não junta.
* AppSec: não é falha explorável. A validação de borda tem de estar no servidor (regra da casa), e hoje só o app a faz. Quem chama a API direto grava o que quiser.
* Severidade do ponto de vista do VIGIA: **Baixa**. A Média do R4-01 é do contrato entre app e API, e fica com o ESPRESSO.
* Efeito colateral que precisa entrar no mesmo card: com o dígito validado na API, a F-API-6 **não pode** trocar as fixtures da API por CPF de dígito inválido nos caminhos de 201. Ela passa a usar o mesmo gerador marcado como fictício da F-APP-8, calculado no teste. Assim nenhum CPF válido fica literal no repositório. Dígito inválido fica só nos testes de 400.
* Onde entra: no mesmo PR da F-API-4 (CPF opcional), porque os dois mexem em `ClienteRequest.java:25-26` e no contrato do US-CLI-17. ADR curto do CARTOGRAFO para registrar a regra nos dois lados, ou emenda ao ADR-030. Prazo 2026-12-04, depois da P9 (2026-12-02).

### 6.2 P9: CPF obrigatório ou opcional

Parecer mantido da política 2.2: **opcional**. Atendimento, OS e contato não usam CPF, e a base II só cobre quem pede nota. O estado atual da API (obrigatório, LG-07/ARQ-19) é coleta "por garantia" de todo cliente, contra o art. 6º, III.

Até a decisão: com dado fictício, nenhum impacto. Com o primeiro cliente real, cada cadastro grava CPF sem finalidade. Por isso a P9 entra no mesmo bloqueio de P1 a P4. Decisão da pessoa, com a BUSSOLA, até **2026-12-02**. Se ela decidir pelo obrigatório, o fundamento escrito (norma da nota fiscal do município, com o contador) entra na política 2.2, e a base do CPF passa a ser II para todos.

### 6.3 P1 a P4: registradas como proposta

| Pendência | Situação em 2026-11-25 | Dono | Prazo |
|---|---|---|---|
| P1: base legal e prazos R1 (5 anos depois do último evento) e R2 (12 meses sem OS) | **Proposta do VIGIA, não aprovada** pela controladora nem validada por jurídico ou contador | Pessoa, com jurídico ou contador | 2026-12-04 |
| P2: procedimento de anonimização (script revisado e tabela de auditoria) | Regra definida (política, seção 4), **sem procedimento executável** | Pessoa decide a feature; ESPRESSO implementa; VIGIA revisa | 2026-12-04 |
| P3: canal do titular e quem responde | Não definido | Pessoa, com BUSSOLA | 2026-12-04 |
| P4: aviso de privacidade no balcão (art. 9º) | Conteúdo mínimo na política, seção 7. Texto não escrito | BUSSOLA (texto), pessoa (balcão) | 2026-12-04 |
| P9: CPF opcional ou obrigatório | Parecer: opcional (6.2) | Pessoa, com BUSSOLA | 2026-12-02 |

Juntas, elas bloqueiam o **primeiro cliente real em produção** (LG-02, Alta). Não bloqueiam o uso com dado fictício nem o fechamento da F45 como revisão, desde que fiquem como ressalva com esses donos e datas.

### 6.4 Ressalva dos CPFs com dígito válido (critério 6)

| Onde | Dono | Prazo | Como |
|---|---|---|---|
| Testes do app (10 arquivos) e `cpf-format.ts:6` | ORLA | 2026-12-04 | F-APP-8: gerador `cpfFicticio` |
| Testes da API (3 arquivos) e `politica…md:385` | ESPRESSO (testes), VIGIA (linha 385) | 2026-12-04 | F-API-6, com o ajuste da 6.1 |
| `F26-prototipo…md`, `dados-ficticios.test.mjs` | ESQUADRO | 2026-12-04 | Trocar por `123.456.789-00` (dígito inválido) |
| `ADR-020…md:143` | CARTOGRAFO | 2026-12-04 | Trocar o CPF da "Bia" por um de dígito inválido, sem mudar o resultado |
| Os dois novos da F45 (VG-09) | ORLA, ESPRESSO | Na próxima rodada de cada um, no máximo 2026-12-04 | VG-09 |
| Captura `app-E1-…png` | ORLA | 2026-12-04 | Recapturar com CPF de dígito inválido ou do gerador. O texto do relatório já omite o número (`b31f3bf`) |
| Rascunho do PR da F45 | Quem abrir o PR | Antes de abrir | Conferir com a varredura da seção 4: zero CPF válido no corpo |

## 7. O que mudou nos documentos do VIGIA nesta etapa

* `docs/security/politica-dados-pessoais-cliente.md`: revisão 9. CPF da seção 8.4 omitido; aviso na 2.2 de que a API diverge do parecer; seção 8.10 apontando para esta auditoria; prazos em P1 a P4 e P9; P20 nova (VG-01); linha no histórico. Nenhuma regra técnica, base legal ou prazo proposto mudou.
* `docs/security/lgpd-registro-dados-pessoais.md`: estado da `main` corrigido (VG-08). CPF e endereço estão na `main`, e o CPF é coletado de todo cliente hoje.
* `docs/security/f45_vigia_sondagem_jwt_lgpd.py`: script novo da sondagem, só com biblioteca padrão do Python e dado fictício.

## 8. Lacunas

* Swagger e api-docs públicos (VG-05) só por leitura.
* Não abri o app em aparelho. O armazenamento do token no `expo-secure-store` é leitura do código.
* Não rodei os IT da API nesta etapa. Não mudei código de produto nem de teste da API, e os IT ficam com o ESPRESSO e o CRIVO.
* Não houve `osv-scanner` nem `npm audit`: `pom.xml`, `package.json` e lockfiles não mudaram na F45 (conferir com `git diff --stat origin/main HEAD -- apps/api/pom.xml apps/mobile/package.json apps/mobile/package-lock.json`).
* A varredura de CPF não lê imagem. As capturas PNG não foram conferidas por ela.

## 9. Como reproduzir

1. `apps/api/mvnw -B -q -f apps/api/pom.xml -DskipTests clean package` (JDK 21, Docker ligado).
2. `python3 -I docs/security/f45_vigia_sondagem_jwt_lgpd.py "$(mktemp -d)"`. Esperado: código 0, as linhas das seções 3.1 a 3.6 e `limpeza: api encerrada, conteiner removido`.
3. Depois da F-API-9, as linhas `iss de outro ambiente`, `sem iss`, `sub de usuario inexistente` e `usuario desativado` da 3.2 devem passar a 401. O script serve de teste de regressão manual até o IT existir.

## 10. Fechamento da auditoria LGPD (rodada 2, 2026-11-26)

Base: branch `docs/f45-revisao-sprint-02-rodada-2`, a partir de `2a3ff51` e da revisão 9 da política (`7b5ad18`). A sondagem de JWT da seção 3 **não** foi refeita. `git diff --stat 00f3236 HEAD -- apps/api/src/main apps/mobile/src apps/mobile/app` sai vazio: o código de produto é o mesmo que foi sondado em 2026-11-25.

### 10.1 Ciclo do dado, campo a campo (reconfirmado)

| Dado | Finalidade | Base legal (art. 7º) | Retenção | Registro | Situação |
|---|---|---|---|---|---|
| `clientes.nome` | Identificar o cliente na OS | V | R1 ou R2, segue o cliente | Registro LGPD, linha `clientes`; seção 2 | Registrado como **proposta** (P1) |
| `clientes.telefone` | Contato sobre orçamento, valor e veículo pronto | V | R1 ou R2 | Idem | Proposta (P1) |
| `clientes.email` | Idem | V | R1 ou R2 | Idem | Proposta (P1) |
| `clientes.cpf` | Nota fiscal | II, só com nota | R4, segue o cliente | Linha `clientes.cpf` | Proposta (P1). A coleta diverge, porque a API exige CPF de todos (LG-07, P9 até 2026-12-02) |
| `clientes.endereco` | Nota ou busca e entrega | II ou V | Segue o cliente | Linha `clientes.endereco` | Proposta (P1) |
| `veiculos.placa` e dados do veículo | Identificar o veículo da OS | V | Igual ao dono | Linha `veiculos` | Proposta (P1) |

Prazos conferidos na política (linhas 1000 a 1008 e 1019): P1 a P4 até **2026-12-04**, P9 até **2026-12-02** e P20 até 2026-12-04. Base legal e prazos continuam como **proposta do VIGIA**, sem aprovação da controladora (LG-02, Alta, bloqueia o primeiro cliente real).

### 10.2 Log

* API: 18 chamadas `LOG.info`/`LOG.error` em `apps/api/src/main/java` (`ClienteService.java:66,89,93,106,126,145,150`, `VeiculoService.java:63-174`, `GlobalExceptionHandler.java:236`). Elas levam só ids, `qLen`, `page`, `size`, `total`, o nome do campo em conflito e a placa via `MascaraDadoPessoal.placa`. Nenhuma leva nome, telefone, email, CPF ou endereço. Por leitura; a prova por execução é a seção 3.4.
* App: `grep -rnE "console\." apps/mobile/src apps/mobile/app`, fora dos `*.test.*`, dá 0 linhas.

### 10.3 Fixtures e documentos: CPF com dígito válido

Varredura mascarada (script no scratchpad, fora do repo; mesmo método da seção 4) em `git ls-files -co --exclude-standard apps docs`:

| Momento | Resultado |
|---|---|
| `f8e9dd0`, só nos 2 arquivos ajustados (`docs/product/F26-prototipo-clientes-veiculos.md:58,559` e `docs/design/f26-frames/dados-ficticios.test.mjs:37`) | **3 válidos** (`123.***.***-09`) |
| Depois do `615d73e`, nos mesmos arquivos | **0** |
| Repositório inteiro depois do `615d73e` | 43 ocorrências, 7 CPFs, **18 arquivos** (eram 46 em 20 na seção 4) |
| `docs/product/F45-pr-rascunho-corpo.md` | 0 |

Teste de fixture: `node --test docs/design/f26-frames/dados-ficticios.test.mjs` (Node v24.13.1) dá `tests 7`, `pass 7`, `fail 0`. O controle positivo do teste calcula em memória um CPF de dígito válido e confere que o verificador o aceita. Assim nenhum CPF válido fica escrito.

Os 18 arquivos restantes seguem a ressalva da 6.4: 13 de teste do app e da API, `cpf-format.ts:6`, `ADR-020…md:143`, `politica…md:389` (espelha `MascaraDadoPessoalTest.java:42`) e os dois do VG-09.

### 10.4 Achados novos

| ID | Sev. | OWASP / LGPD | Achado e evidência | Impacto concreto | Correção específica | Dono | Destino e prazo |
|---|---|---|---|---|---|---|---|
| VG-10 | Baixa | LGPD art. 6º, III | A captura versionada `docs/design/f45-capturas/app-E1-editar-cliente-preenchido-ios-402x874.png` mostra no campo CPF um número inteiro de dígito válido (`529.***.***-25`), conferido abrindo a imagem. A D1 do mesmo cliente mostra o CPF mascarado. A varredura de texto não lê PNG | Um CPF que pode ser de pessoa real fica num artefato público do repositório, fora do alcance de qualquer varredura automática | Recapturar a E1 com CPF do gerador `cpfFicticio` ou de dígito inválido e substituir o arquivo. Não reescrever o histórico: proporcional a um número de gerador público | ORLA | F-APP-8, 2026-12-04 |
| VG-11 | Baixa | LGPD art. 6º, III | O X5 da política (Informativo, sem card) continua aberto: 48 ocorrências de celular com DDD 11 em 15 arquivos de `apps/api/src/test` (`11987654321`, `11912345678`, `11988887777`, `11977776666`) | Esses números podem ser de alguém. A integração com WhatsApp do backlog (link `wa.me`) faria uma demo ou um teste com esses números abrir conversa com uma pessoa real. Eles também aparecem em log de CI | Trocar por DDD 20, que não existe (ex.: `20912345678`), nos mesmos 15 arquivos. É o mesmo PR que já troca os CPFs desses testes | ESPRESSO | F-API-6, 2026-12-04. O X5 sobe para Baixa, com card |
| VG-12 | Baixa | Qualidade da prova | `dados-ficticios.test.mjs` só lê `docs/design/F26-prototipo-clientes-veiculos.md`. O CPF válido estava no PRD `docs/product/F26-prototipo-clientes-veiculos.md`, que nenhum teste cobre. A regressão hoje só é pega pela varredura manual | Se o CPF voltar ao PRD, nenhum teste falha | Na constante `designDoc` (linha 11), incluir também o PRD (`lerDoc("../../product/F26-prototipo-clientes-veiculos.md")`) no primeiro teste. A varredura do repositório inteiro entra como passo da F-CI-1 | ESQUADRO (teste), ANCORA (CI) | ESQUADRO na próxima rodada; F-CI-1 |

### 10.5 Pareceres pedidos nesta rodada

* **ARQ-24 (Baixa, confirmada).** `use-vehicle-form.ts:151` guarda o `ClienteDetalhe` inteiro (CPF e endereço) no estado React (`use-resource.ts:39`, só `useState`, sem cache nem disco), e usa só `nome` (`:279`). Correção: na F-APP-14, o fetcher do formulário reduz a resposta a `{ nome }` antes de chegar ao estado. Teste de hook: o estado não tem a chave `cpf`. Ressalva aceita pelo VIGIA: a resposta do `GET /clientes/{id}` continua levando CPF pela rede até a tela. A rota leva só o id (ADR-029 N2), e um endpoint novo só para o nome seria desproporcional.
* **B4 e P9.** Os pareceres das seções 6.1 e 6.2 continuam valendo. A decisão é da pessoa, com a BUSSOLA, até 2026-12-02.
* **ARQ-31.** `apps/mobile/app/zz-capture-login.tsx` não está rastreado nem ignorado (`git check-ignore` sai com 1). A credencial é fictícia (`@example.invalid`), não é segredo real. Se for commitado, o link profundo da rota faz login automático e segue o parâmetro `to` sem validar. Destino: o ESQUADRO apaga o arquivo antes de qualquer `git add`.
* **`.f45-clone/` (531M) e `.qa-wt/` (518M, worktree git).** Nenhum dos dois está ignorado, e não há `.env` até 5 níveis (sem `node_modules`). Um `git add -A` versionaria cerca de 1 GB e um repositório aninhado. Recomendação: apagar. A alternativa é listar os dois em `.git/info/exclude`, que é local e não é versionado. A decisão é da pessoa.

### 10.6 O que não fiz

* Não abri as 18 capturas: só a E1, a D1, a E-erro e a D2-carregando. As outras 9 novas (não rastreadas) e as 7 versionadas restantes não foram conferidas.
* Não alterei código de produto nem testes do app ou da API. O limite de 5 correções pequenas já foi usado.
* Não rodei a suíte do app nem `mvn verify`: nada de produto mudou nesta etapa.
* Errata do primeiro item desta lista: são 18 capturas do app, 8 versionadas e 10 não rastreadas. Abri 4: a E1 e a D1, versionadas, e a E-leitura-erro e a D2-carregando, não rastreadas. Ficaram sem conferência 6 versionadas e 8 não rastreadas.

## 11. Rodada 3 (2026-11-26): critério 6 depois da revisão humana de 26/11

Base: branch `docs/f45-revisao-sprint-02-rodada-2` em `15a087f`. `git diff --stat 00f3236 HEAD -- apps` lista só `ClienteDetalheIT.java`, `VeiculoIT.java` e `jest.config.js`, então nenhum código de produto mudou desde a sondagem da seção 3. Nesta rodada não mudei código de produto nem código de teste.

### 11.1 A política existe e é anterior à sprint

* `docs/security/politica-dados-pessoais-cliente.md` foi criada no `2488c75` (2026-11-14). O primeiro código de Clientes, o `ClienteController.java`, chegou no `012d589` (2026-11-17). Conferi as duas datas com `git log --diff-filter=A`. Logo, a política foi definida antes de a feature começar.
* As regras técnicas da política (seções 6 e 7: o que nunca vai para log, contrato da máscara e configuração) estão **vigentes**.
* Base legal, prazos de retenção (R1, R2, R4) e descarte seguem como **proposta do VIGIA**, sem aprovação da controladora (P1). Por isso não redigi política nova. Fica registrado como **bloqueio** (LG-02, Alta): nenhum cliente real pode ser cadastrado antes da decisão de P1 a P4 (2026-12-04) e de P9 (2026-12-02).

### 11.2 O código segue a regra de descarte?

| Regra da política | O que o código tem | Situação |
|---|---|---|
| Descarte por anonimização, não por exclusão (seção 4) | Não existe endpoint `DELETE`, nem `deleteById`, nem rotina de anonimização em `apps/api/src/main` (busquei com Grep por `@DeleteMapping`, `anonimiz`, `ANON` e `delete(`). O schema já aceita o resultado da anonimização: as colunas são `NULL` (V5), o índice único deixa passar o anonimizado (V6) e o `CHECK` da placa aceita `ANON<id>` (V7) | O código não contraria a política: nada é apagado e nada é gravado fora dela. **Ainda assim, o descarte não é executável** (P2). Hoje o dado do cliente fica guardado sem prazo na prática |
| Coleta mínima: CPF só com nota fiscal (2.2) | A API exige CPF de todo cliente (LG-07, ARQ-19) | **Diverge** até a decisão da P9 |

### 11.3 Mascaramento: log, resposta de erro e fixture

**Log da API (por leitura).** Encontrei 18 chamadas `LOG.*` em `apps/api/src/main/java`. Elas levam só ids, `qLen`, `page`, `size`, `total` e `campo`. A placa passa sempre por `MascaraDadoPessoal.placa(...)` (`VeiculoService.java:68,75,106,114,139`), e o `GlobalExceptionHandler.java:236` registra só a classe da exceção e o path. Não há `System.out` nem `printStackTrace`. O `application.yml:44-46` desliga o `SqlExceptionHelper`, que levaria o valor duplicado do MySQL para o log.

**Log do app.** Grep por `console.(log|warn|error|info|debug)` em `apps/mobile`, fora de `node_modules`, deu 0 resultados.

**Resposta de erro (por leitura).** As exceções de domínio (`CpfJaCadastradoException`, `EmailJaCadastradoException`, `PlacaJaCadastradaException`, `ClienteNaoEncontradoException`) são construídas sem argumento, então a mensagem é fixa. O `errosDeCampo` (`GlobalExceptionHandler.java:100-102`) usa só o nome do campo e a chave, nunca `getRejectedValue`. A prova por HTTP é a da seção 3.3 (2026-11-25), sobre o mesmo código.

**Testes executados.**

    apps/api/mvnw -B -q -f apps/api/pom.xml test -Dtest=MascaraDadoPessoalTest,MascaraPlacaTest,GlobalExceptionHandlerTest -Dsurefire.failIfNoSpecifiedTests=false
    GlobalExceptionHandlerTest  Tests run: 9,  Failures: 0, Errors: 0, Skipped: 0
    MascaraDadoPessoalTest      Tests run: 14, Failures: 0, Errors: 0, Skipped: 0
    MascaraPlacaTest            Tests run: 12, Failures: 0, Errors: 0, Skipped: 0

As 2 linhas `ERROR` da saída vêm de casos provocados de propósito (`RuntimeException` em `/api/v1/exemplo` e `MissingPathVariableException` em `/api/v1/clientes/7`). Elas trazem só a classe e o path.

**CPF com dígito válido.** A varredura mascarada (script no scratchpad, fora do repositório; mesmo método da seção 4) passou por 767 arquivos de `git ls-files -co --exclude-standard apps docs`:

    total validos: 43 cpfs distintos: 7 arquivos: 18

O resultado é igual ao da 10.3, e os arquivos são os mesmos da ressalva da 6.4. No `docs/product/F45-pr-rascunho-corpo.md` a varredura deu `total validos: 0`, e um Grep por email e por celular no mesmo arquivo também não achou nada. **O rascunho do PR foi reconferido em 2026-11-26.** Quem abrir o PR deve repetir a conferência se o corpo mudar.

**Capturas (PNG, conferidas a olho, porque a varredura não lê imagem).** Abri a `app-L1`, a `app-D1`, a `app-E1`, a `app-M1`, a `app-V2`, a `figma-f26-L1`, a `figma-f26-D1`, a `figma-f26-E1` e a `figma-f26-X2`.

* A `app-E1` continua mostrando o CPF inteiro e de dígito válido `529.***.***-25`. O VG-10 está mantido.
* A `figma-f26-E1` mostra `123.456.789-00`, que tem dígito inválido. Não é achado.
* A `app-D1` e a `figma-f26-D1` mostram o CPF mascarado.
* Emails `@exemplo.invalid` e `@example.com`, nomes marcados "Fictícia" e telefones `(11) 90000-000N`.
* Não abri as capturas de vazio, carregando e erro, nem as 13 de `pares/`, que são composições destas.

**Email nas fixtures.** Os clientes das fixtures usam `example.com`, `example.org` ou `exemplo.invalid`, que são domínios reservados (RFC 2606 e RFC 6761). Há exceções no escopo de Clientes: `AparoUnicode.java:6` (`ana@x.com`, comentário em código de produto), `AparoUnicodeTest.java:12` (`a@b.com`) e `use-client-form.test.tsx:63` (`b@c.com`). Os três são domínios registráveis e reais. Isso vira o achado VG-13.

**Telefone nas fixtures.** O padrão `11 9XXXX-XXXX` aparece 67 vezes em 29 arquivos de `apps`. São 45 ocorrências em 15 arquivos de `apps/api/src/test` (VG-11) e 22 em 14 arquivos de `apps/mobile/src` (`*.test.*`), que o VG-11 não cobria. O VG-11 passa a valer também para o app.

### 11.4 Achados novos ou ampliados

| ID | Sev. | OWASP / LGPD | Achado e evidência | Impacto concreto | Correção específica | Tamanho | Dono | Destino e prazo |
|---|---|---|---|---|---|---|---|---|
| VG-11 (ampliado) | Baixa | LGPD art. 6º, III | Celular com DDD 11 também nos testes do app: 22 ocorrências em 14 arquivos de `apps/mobile/src` (11.3) | Igual ao VG-11 da 10.4: com o link `wa.me` do backlog, uma demo pode abrir conversa com um número real | Trocar por DDD 20, que não existe (`20900000001`), e formatar como `(20) 90000-0001`. Nos testes de formatação, manter o formato e trocar só o DDD | Não pequeno (29 arquivos) | ESPRESSO (API), ORLA (app) | F-API-6 e F-APP-8, 2026-12-04 |
| VG-13 | Baixa | LGPD art. 6º, III | Email de domínio registrável nas fixtures e num comentário de produto do escopo de Clientes: `x.com`, `b.com`, `c.com` (11.3) | Baixíssimo: nenhum teste envia email. É o mesmo tipo de risco do VG-11, porque o número ou endereço de exemplo pode pertencer a alguém | Trocar por `@example.com` nos três pontos (`AparoUnicode.java:6`, `AparoUnicodeTest.java:12`, `use-client-form.test.tsx:63`). Os casos de login da Sprint 01 (`oficina.com`, `a@a.com`, `exemplo-ficticio.com.br`) ficam para a mesma troca, fora da F45 | Seria pequeno, mas o limite de 5 correções já foi usado | ESPRESSO, ORLA | F-API-6 e F-APP-8, 2026-12-04 |

### 11.5 Situação do critério 6 para o CRIVO

| Parte do critério | Situação |
|---|---|
| Finalidade e base legal registradas | Registradas na política (seção 2) e no `lgpd-registro-dados-pessoais.md`, **como proposta** (P1) |
| Prazo de retenção registrado | Registrado como proposta (seção 3.1). O descarte não é executável (P2) |
| Log sem CPF, telefone ou email | Atendido: leitura nesta rodada, 35 testes executados e o log real da seção 3.4 |
| Resposta de erro sem dado pessoal | Atendido: leitura nesta rodada e prova HTTP da seção 3.3 |
| Fixture sem CPF, telefone ou email reais | **Não atendido; fica com ressalva.** São 43 CPFs de dígito válido em 18 arquivos, a captura E1 (VG-10), os telefones de DDD 11 (VG-11) e os emails de domínio registrável (VG-13). Donos na 6.4 e na 11.4, prazo 2026-12-04 |

O VIGIA recomenda fechar o critério 6 como **Com ressalva**, nunca como Aprovado, e marcar a tarefa 6 como feita só com essa ressalva. Duas decisões são da pessoa e o VIGIA não pode tomá-las: P9 até 2026-12-02 e P1 a P4 até 2026-12-04.

## 12. Rodada 4 (2026-11-30): sondagem na `main` 4eb0e13, segredos e fixtures

Base: branch `docs/f45-revisao-sprint-02-rodada-2` em `a23b092` antes desta rodada, e `origin/main` em `4eb0e13`, sem `git fetch`. O código de Clientes mudou na `main` depois da seção 3 (paginação movida para `service/Paginacao.java`, ADR-032; F06a e catálogo entraram). A branch não altera nada em `apps/`: `git diff --stat e14ad13 HEAD -- apps` sai vazio. Por isso a sondagem foi refeita contra a `main`, não contra a branch.

### 12.1 Sondagem HTTP na `main` 4eb0e13

Comandos (caminhos do scratchpad abreviados como `<scratch>`):

    git clone -q --shared --no-checkout <repo> <scratch>/main-4eb0e13
    git -C <scratch>/main-4eb0e13 checkout -q 4eb0e132f73a461db57a64b8fb62a634edb01ce5
    <scratch>/main-4eb0e13/apps/api/mvnw -B -q -DskipTests -f <scratch>/main-4eb0e13/apps/api/pom.xml clean package
    python3 -I docs/security/f45_vigia_sondagem_jwt_lgpd.py <scratch>/sonda-r4 <scratch>/main-4eb0e13/apps/api/target/api.jar

JDK Temurin 21.0.10 e Docker 29.7.2. A primeira execução, sem o segundo argumento, usou o jar velho de `apps/api/target` e deu 405 no POST, o mesmo sintoma da seção 3. Por isso o script passou a receber o jar como argumento (`a35dde5`). A segunda execução terminou com `limpeza: api encerrada, conteiner removido`.

| Bloco | Saída real na `main` 4eb0e13 |
|---|---|
| Quem não deveria entrar | 18 chamadas, todas `401` `Nao autenticado`: 16 GET (4 rotas x token ausente, vencido, outra chave e `alg: none`), mais PUT de cliente e POST de veículo com token vencido. Banco intacto: `nome no banco depois do PUT expirado: Cliente Ficticio Vigia` e `veiculos no banco: 1` |
| O que o decoder aceita | `iss` de outro ambiente **200**, sem `iss` **200**, `sub` 999999 **200**, vencido há 30 s **200**, vencido há 90 s 401, token do login com usuário desativado **200** (corpo com `cpf`, `telefone`, `email` e `endereco`), login do desativado 401 `Credenciais inválidas` |
| Erro com dado pessoal | 409 `CPF ja cadastrado` (2), `Email ja cadastrado` (2) e `Placa ja cadastrada`; 400 `cpf deve ter 11 digitos`, `telefone deve ter 10 ou 11 digitos`, `email invalido` e `Corpo da requisicao invalido`; 404 `Cliente nao encontrado` |
| Corpos de erro e de busca | 0 para `98765abc432`, `sem-arroba`, `55566677788`, `zzz-9z99`, `VIGIA.F45`, `Vigia.F45`, `Exception`, `at br.com` e `org.springframework`. `209123456` deu 8, o mesmo falso positivo da 3.3 (trecho do telefone fictício nos 200 da lista) |
| Log (82 linhas) | 0 para nome, telefone (cru, formatado, trecho e mascarado), email nas duas caixas, endereço, CPF formatado e mascarado, valores inválidos enviados, placa nas duas formas, `OR 1=1`, `Duplicate entry`, `Exception:`, linha de stack, senha do usuário, `JWT_SECRET`, token e senha do banco. `12345678900` deu 1: `clientes.detalhar.naoEncontrado clienteId=12345678900` (VG-07) |
| Busca `q` | `%`, `_`, `\`, `' OR 1=1 -- `, `" OR "1"="1` e o CPF gravado: 0 itens, 200. Email e telefone: 1 item |
| `Cache-Control` do 201 | `no-cache, no-store, max-age=0, must-revalidate` |

Linhas de log por chave, com o `usuarioId` omitido: `clientes.criar` (2), `clientes.detalhar clienteId=1` (5), `clientes.detalhar.naoEncontrado` (1), `clientes.editar.conflito clienteId=4` (2), `clientes.listar` só com `qLen`, `page`, `size` e `total` (8), `veiculos.criar` (1) e `veiculos.criar.placaDuplicada` (1).

**Conclusão:** a refatoração da paginação não mudou log, mensagem de erro nem autorização. VG-01 a VG-04 e VG-07 continuam valendo na `main` atual, com a mesma evidência.

Por leitura na `main`: há 21 chamadas `LOG.*` em `apps/api/src/main/java`, em `ClienteService` (7), `VeiculoService` (10), `OrdemServicoService`, `PecaService`, `ServicoService` e `GlobalExceptionHandler` (1 cada). Um Grep multilinha por `request.cpf|telefone|email|nome|endereco` e `getCpf|getTelefone|getEmail|getNome|getEndereco` dentro de `LOG.*(...)` deu 0. A placa passa sempre por `MascaraDadoPessoal.placa` (`VeiculoService.java:68,75,106,114,139`). A linha nova `ordens-servico.listar` leva só `qLen`, `status`, `page`, `size`, `total` e `usuarioId`. No app da `main`, `console.*` fora de `node_modules` deu 0.

### 12.2 Segredos no repositório

    gitleaks git <repo> --config .gitleaks.toml --redact --no-banner --log-opts="--all"
    615 commits scanned.
    no leaks found

gitleaks 8.30.1, todas as refs. Arquivos de ambiente na `main`: só os três `.env.example` (raiz, `apps/api` e `apps/mobile`), com placeholder (`change-me-local`, `TROQUE-ESTE-VALOR` e a URL de `localhost`). O `application.yml` lê `DB_PASSWORD` e `JWT_SECRET` sem default. Não há `.pem`, `.p12`, `.jks` nem `.key` versionado. **Nenhum segredo no repositório: sem bloqueio.**

### 12.3 CPF com dígito válido: documentos, fixtures e `main`

Varredura mascarada, com script no scratchpad e fora do repo, sobre `git ls-files -co --exclude-standard apps docs`. Ela imprime só a forma `529.***.***-25` e confere os dois dígitos verificadores. Controle positivo executado: o verificador aceita um CPF de dígito válido gerado em memória (sem imprimir), e recusa a mesma base com final `00` e os 11 dígitos iguais.

| Alvo | Antes desta rodada | Depois |
|---|---|---|
| Branch, `docs/` | 4 ocorrências em 3 arquivos: `F45-evidencia-app-orla-rodada-2.md:52,53`, `f45-sondagem-api-put-404.sh:7` (VG-09) e `politica-dados-pessoais-cliente.md:389` | **0** (`dcb2072`) |
| Branch, total | 42 ocorrências, 7 CPFs, 17 arquivos (o ADR-020 saiu no `18788f0`) | 38 ocorrências, 7 CPFs, 14 arquivos, todos em `apps/`: 13 de teste e `cpf-format.ts:6` |
| `main` 4eb0e13 | 53 ocorrências, 7 CPFs, 23 arquivos: os 14 de `apps/` e mais 9 de `docs/` | Não alterada por esta rodada (VG-14) |
| `docs/product/F45-pr-rascunho-corpo.md` na branch | 0 | 0 |

No `f45-sondagem-api-put-404.sh`, o CPF passou para um de dígito inválido e o telefone para o DDD 20. O 404 do PUT não depende do CPF, porque a API não valida o dígito (R4-01). Não reexecutei o script: ele precisa de uma API em `18080` com usuário semeado.

Os 7 números são de exemplo e aparecem só em teste e documento. Não há evidência de que algum pertença a uma pessoa, e não há como provar o contrário sem consultar a Receita, o que já seria tratar dado sem finalidade. Por isso **não marquei os CPFs como bloqueio**: eles seguem como ressalva Baixa, com dono e data (6.4). O bloqueio vale para o merge, no VG-14.

### 12.4 Achados novos

| ID | Sev. | OWASP / LGPD | Achado e evidência | Impacto concreto | Correção específica | Tamanho | Dono | Destino e prazo |
|---|---|---|---|---|---|---|---|---|
| VG-14 | Baixa, **bloqueia o PR de continuação** se não for seguido | LGPD art. 6º, III | A `main` tem 9 documentos com CPF de dígito válido que a branch já limpou: ADR-020, `F45-especificacao-design-correcoes-rodada-2.md:27`, `F45-evidencia-app-orla-rodada-2.md:52,53`, `f26-frames/dados-ficticios.test.mjs:37`, `figma.md:792`, `F26-prototipo-clientes-veiculos.md:58,559`, `F45-pr-rascunho-corpo.md:37` (o rascunho antigo, do PR #62), `F45-relatorio-revisao-sprint-02.md:142` e a política. O `figma.md` é justamente o arquivo em conflito no merge da `main` (D-PO-14): na linha 792, a `main` tem o CPF inteiro e a branch tem `[CPF fictício com dígito válido, valor omitido]` | Se o conflito for resolvido com a versão da `main`, o CPF volta, e o PR de continuação publica de novo o que a F45 já tirou | Ao resolver o conflito, manter a linha 792 da branch. Depois do merge, rodar a varredura em `docs/` e exigir 0. Se der mais que 0, não abrir o PR. Não reescrever o histórico, pelo mesmo motivo do VG-10 | Não é correção de código: é condição de merge | ESQUADRO (conflito); CRIVO (varredura depois do merge) | No merge de continuação (D-PO-14) |
| VG-15 | Baixa se for fictício; **bloqueio** se for real | LGPD art. 6º, III e art. 46 | Três testes da Sprint 01 (`AuthControllerTest.java:63-111`, `AuthServiceTest.java:64-154` e `FlywayMigrationIT.java:75-96`) usam email `<nome>.<sobrenome>@<domínio da oficina>` com nome e sobrenome de duas pessoas, e não os domínios reservados que a política exige. Não repito os nomes aqui, por minimização | Se forem funcionários reais, nome e email de empregado ficam num repositório e no log de CI sem finalidade. Isso é dado real em fixture | Trocar por `@example.com` e nome marcado como fictício nos 3 arquivos, no mesmo PR da F-API-6, que já mexe em testes da API. Se a pessoa confirmar que são reais, a troca vira imediata e entra num `fix(...)` próprio; reescrever o histórico fica para a pessoa decidir | Não pequeno na F45 (Sprint 01, fora do escopo, e o limite de 5 já foi usado) | Pessoa confirma; ESPRESSO troca | Confirmação até 2026-12-02; troca na F-API-6, até 2026-12-04 |

Fora de Clientes e Veículos, a varredura também achou domínios registráveis em testes e documentos da Sprint 01 (`oficina.com`, `a.com`, `email.com`, `exemplo-ficticio.com.br`, `y.com`). Eles entram na mesma troca do VG-13, sem achado novo.

### 12.5 Pontos da revisão humana de 25/11 que tocam o VIGIA

| Ponto | Como ficou |
|---|---|
| Critério 6: trocar os CPFs válidos das fixtures, dos documentos e da captura E1, ou deixar ressalva com dono e data | **Documentos: trocados.** A branch tem 0 em `docs/` (12.3). **Fixtures:** 38 ocorrências em 14 arquivos de `apps/`, ressalva com dono e data (F-API-6, ESPRESSO, e F-APP-8, ORLA, até 2026-12-04). Mexer nelas é código de teste e de produto, e o limite de 5 correções da F45 já foi usado. **Captura E1:** continua (VG-10, ORLA, F-APP-8, até 2026-12-04). Não reabri a imagem: o arquivo não mudou desde o `ef80fc2` |
| Critério 6: registrar a política P1 como proposta, com P1 a P4 até 2026-12-04 e P9 até 2026-12-02 | Conferido e mantido: política, "Status" e seção 9 (P1 a P4 em 2026-12-04, P9 em 2026-12-02, P20 em 2026-12-04), e registro LGPD, seção "Decisões pendentes". Base legal e prazos seguem como **proposta do VIGIA**, sem aprovação da controladora |
| Observação geral: trocar o CPF válido do rascunho do PR antes de abri-lo | Na branch, o rascunho tem 0 CPF válido (12.3). O CPF que existe está na cópia antiga da `main` (linha 37) e só sai com o PR de continuação (VG-14). Quem abrir o PR repete a varredura no corpo final |
| Instrução do comandante: dado real em fixture ou segredo vira bloqueio | Segredo: nenhum (12.2). Dado real comprovado: nenhum. Um caso depende de confirmação da pessoa (VG-15) |

### 12.6 Critério 6, situação para o CRIVO

| Parte | Situação em 2026-11-30 |
|---|---|
| Finalidade e base legal registradas | Registradas, como **proposta** (P1) |
| Prazo de retenção registrado | Registrado como proposta. O descarte segue sem procedimento executável (P2, LG-02 Alta, bloqueia o primeiro cliente real) |
| Log sem CPF, telefone ou email | **Atendido na `main` 4eb0e13** (12.1, execução) |
| Resposta de erro sem dado pessoal | **Atendido na `main` 4eb0e13** (12.1, execução) |
| Documento sem CPF válido | **Atendido na branch** (0). Na `main`, depende do VG-14 no merge |
| Fixture sem CPF, telefone ou email reais | **Com ressalva**: 38 CPFs de dígito válido em 14 arquivos, a captura E1, os telefones de DDD real (VG-11) e os emails de domínio registrável (VG-13, VG-15). Donos e prazos na 6.4, na 11.4 e na 12.4 |

A recomendação continua sendo **Com ressalva**, nunca Aprovado.

### 12.7 O que não fiz nesta rodada

* Não rodei `mvn verify` nem Jest. Não mudei nada em `apps/`, e o `verify` da `main` 4eb0e13 é do ESPRESSO (rodada 6: 508 testes, 0 falha).
* Não sondei por HTTP o Swagger e o `/v3/api-docs` públicos. O VG-05 segue só por leitura.
* Não abri as capturas PNG.
* Não confirmei se os emails do VG-15 são de pessoas reais. Não consultei nenhum serviço externo com o domínio ou o nome do projeto.
* Não rodei `npm audit` nem `osv-scanner`: o `osv-scanner` não está instalado, e `pom.xml` e lockfiles não mudam na F45.
* Não fiz `git fetch`.
