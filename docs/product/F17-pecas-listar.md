# PRD — F17 (F05d): Peças, listar com busca e alerta de estoque mínimo

- Prioridade: P1
- Área: **Backend** (o card dizia Full-stack; a tela é da F36)
- Sprint: Sprint 03: Catálogo e Estoque
- Autora: BUSSOLA (Product Owner)
- Data: 2026-11-27 (revisão 3, após a revisão humana de 26/11, 23:04, e a instrução do comandante)
- Etapa da rota: **BUSSOLA (1/5)** → CARTOGRAFO → ESPRESSO → PERGAMINHO → CRIVO
- Depende de: F00, F02 e, **por código, da F05a** (seção 9; o panorama do card não mostra isso). Bloqueia: F14, F15, F16, F19 e F36.
- Estado: contrato e testes existem numa cadeia de ramos fora da `main`: código em `docs/f17-adr040-contrato-paginacao` → PRD (`docs/f17-bussola-prd-pecas-listar`) → ADR-043 e 044 (`docs/f17-cartografo-adr043-044`) → testes do CRIVO (`test/f17-crivo-cobertura-pecas-listar`, ponta `b49ceaf`, a mais completa). Esta revisão está em `docs/f17-bussola-prd-rev3`, aberta sobre essa ponta. Restam 9 dúvidas (seção 6), cada uma com padrão adotado; só a D3 pode mudar o comportamento.

> **Como ler.** Separo o que verifiquei do que suponho.
> **Verifiquei nesta revisão:** li o `PecaServiceTest`, o `PecaListagemIT` (nomes e valores dos casos do alerta), o CHANGELOG, o `application.yml`, a V2 e os ADR-035, 043 e 044 (estes dois só na seção de decisão); comparei os ramos por `git`; **rodei** `PecaServiceTest` e `PecaListagemIT` na ponta `b49ceaf` (comando e saída na seção 10).
> **Não verifiquei:** o 500 por falha real do MySQL (quem fez à mão foi o CRIVO; só li o relato no CHANGELOG), o tempo exato até o 500 (os 30 s vêm da revisão humana), o volume real de peças da oficina, a resposta da oficina sobre mínimo 0, o comportamento do app (a tela é da F36).

## 1. Visão e histórias

A oficina repõe peça olhando prateleira e caderno. Esta feature entrega o **contrato de leitura do catálogo de peças**: achar a peça por nome ou código e saber quais estão no mínimo, para repor antes de faltar na bancada. É a base de criar (F14), editar (F15), movimentar (F16) e da tela (F36).

- **H1.** Como **atendente da oficina**, quero buscar peças por nome ou código e ver quais estão com estoque baixo, para repor antes que falte na bancada.
- **H2.** Como **app mobile (F36)**, quero um contrato de lista estável (campos, página, erro), para montar a tela e os estados vazio, carregando e erro sem ler texto livre.
- **H3.** Como **responsável pela oficina**, quero que a lista exija login e não mostre o custo da peça, para a margem não vazar para quem só consulta.

Tamanho (INVEST): endpoint de leitura, uma migration e testes cabem em até 3 dias.

## 2. Escopo

### Dentro
- `GET /api/v1/pecas` com `q` (trecho de nome **ou** código), `page` e `size`, para usuário autenticado (qualquer perfil).
- Resposta `PaginaResponse<PecaListResponse>`: `itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas`. Item: `id`, `nome`, `codigo`, `precoVenda`, `quantidadeEstoque`, `estoqueMinimo`, `estoqueBaixo`.
- Migration **V10** aditiva com `pecas.nome` e collation `utf8mb4_0900_ai_ci` em `nome` e `codigo` (ADR-036); linha de Peça na matriz do `overview.md`.
- 400, 401 e 500 no formato do handler global; documentação no springdoc-openapi.
- Contrato em `docs/architecture/arquitetura-backend.md` e repasse à F36 (`docs/product/F36-recebido-da-F17-pecas-listar.md`).

### Regras fixadas por instrução do comandante (valem para US-CAT-14 a 16)
1. **Alerta:** `estoqueBaixo` é verdadeiro quando `quantidadeEstoque <= estoqueMinimo` (igual já é baixo). Calculado a cada requisição, nunca gravado.
2. **Paginação:** `size` padrão **20**, máximo **100**; `page` base 0. Fora do limite, 400, nunca corrigido em silêncio.
3. **Fora, de propósito:** criar peça (F14), editar peça (F15) e movimentar estoque (F16).

### Fora (explícito)
- Tela da lista, estados de tela, acessibilidade e i18n: **F36** (critérios no repasse).
- Criar, editar, movimentar, ativar e inativar peça.
- Filtro "somente estoque baixo" e ordenação escolhida pelo cliente.
- Custo na resposta e relatório de margem.

### Fica para depois (priorização por valor)
1. Criar peça (F14): sem ela o catálogo só se enche por SQL.
2. Movimentação (F16): sem ela o alerta nunca se resolve pelo app.
3. Tela (F36).
4. Filtro "só estoque baixo": útil, mas sem pedido da oficina; fica no backlog sem dono. Hoje a tela marca a peça e o funcionário rola a lista.

## 3. Glossário

- **Peça**: item físico do estoque (ex.: "Filtro de óleo", código `FO-100`), com preço de venda, custo, quantidade e mínimo.
- **Estoque mínimo**: quantidade a partir da qual a oficina quer repor.
- **Estoque baixo**: quantidade menor ou igual ao mínimo.
- **Envelope de página**: `PaginaResponse` (ADR-017, consolidado no ADR-040). **Tabela de nomes:** `content` = `itens`, `page`/`number` = `pagina`, `size` na resposta = `tamanho`, `totalElements` = `totalItens`, `totalPages` = `totalPaginas`. Os nomes do Spring **não existem** neste JSON.
- **Handler global**: `GlobalExceptionHandler` e `RestAuthenticationEntryPoint`, formato do ADR-011.

## 4. Premissas (numeradas)

1. **Paginação**: padrão 20, máximo 100, `page` base 0. **Corrigida:** a F03a já está na `main` e define o envelope; a F05a o reaproveita por `service.Paginacao`. Não há mais "a primeira a entrar define".
2. **Estoque baixo** = `quantidadeEstoque <= estoqueMinimo` (ADR-035). Sujeita à dúvida D3 só no caso mínimo 0.
3. **Sem dado pessoal**: peça não carrega dado pessoal. Registro LGPD (finalidade, base legal, retenção) **não se aplica**. Conferido por busca no código: nenhuma classe `Peca*` chama log (a busca por `log.` e `Slf4j` só achou um comentário), então o termo buscado não é gravado.
4. **`ativo`** (**corrigida**): a coluna `pecas.ativo` **existe** na V2 (ADR-036). A lista **não filtra por ela e não a devolve**; peça inativa aparece (há teste). Ativar e inativar é de outra feature. O texto do card ("peça não tem flag") estava impreciso.
5. **Ordem**: `nome` crescente sem diferenciar caixa nem acento, depois `id`.
6. **Entrada hostil**: `q` aparado, até 100 caracteres sobre o valor bruto (101 espaços dão 400); `%`, `_` e `!` são texto literal.
7. **Custo fora da resposta**; só `precoVenda`.
8. **Schema só por migration aditiva** (ADR-013). Respondido (dúvida 4): a V2 já tem `codigo`, `custo`, `preco_venda`, `quantidade_estoque`, `estoque_minimo` e `ativo`; faltava só `nome`.
9. **Nome do DTO**: o card diz `PecaResponse`; o código entrega `PecaListResponse`, para deixar `PecaResponse` livre para a F14 (arquitetura-backend, seção Peça). Divergência aceita, registrada aqui.
10. **Linha legada**: peça criada antes da V10 recebe `nome` provisório `Peca sem nome #<id>` (ADR-036). A tela exibe como está; a correção é pela edição (F15).
11. **Perfil**: ADMIN e FUNCIONARIO listam.

## 5. Formato de erro (único)

`timestamp`, `status`, `erro`, `mensagem`, `path`. O 400 diz `Parametro invalido: <parametro>` e **nunca repete o valor enviado**. O 401 diz `Nao autenticado`. O 500 diz `Erro interno inesperado`. Nenhum traz stack trace, SQL ou nome de classe. Não há campo de código de erro nesta fatia (o ADR-041 é da F05a; não verifiquei se o handler do ramo da F17 o inclui).

## 6. Dúvidas em aberto (numeradas)

| # | Dúvida | Quem decide | Padrão adotado enquanto isso |
|---|---|---|---|
| D1 | 20 itens por página atende o volume real? | Pessoa, com a oficina | Mantém 20. **Pergunta pronta:** "Mais ou menos quantas peças diferentes vocês têm cadastradas?" Até ~200, 20 por página e busca atendem (limiar meu, sem medição); acima disso, avaliar filtro "estoque baixo". |
| D2 | A busca ignora acento? | **Fechada** | Sim: collation `utf8mb4_0900_ai_ci` fixada pela V10 em `nome` e `codigo` (ADR-036); `shouldFixCollationOnNameAndCodeWhenMigrationsRanFromScratch` roda no IT (21 de 21 verdes na ponta `b49ceaf`). |
| D3a | **"Atingir o mínimo" quer dizer quantidade menor ou igual ao mínimo?** (igual já alerta; ex.: 5 de 5.) | Pessoa, com a oficina | Sim, `<=`. A revisão de 26/11 não comentou os critérios 9 e 11 (5/5 e 6/5), o que leio como sem objeção, mas **não é um "sim" explícito**; peço o "sim". **Pergunta pronta:** "Se o mínimo da peça é 5 e sobraram 5, você já quer ver o aviso de estoque baixo, ou só quando passar para 4?" |
| D3 | Mínimo 0 com quantidade 0 acusa estoque baixo? **Aberta, aguarda a oficina.** | Pessoa, com a oficina | Regra vigente `<=`: acusa. **Pergunta pronta:** "Quando uma peça está com mínimo 0 e acaba, você quer ver 'Estoque baixo' ou prefere nunca ter alerta dessa peça?" Se for "nunca", muda uma linha (`estoqueMinimo > 0 && ...`), a linha 0/0 do US-CAT-15c, o US-CAT-15b e o ADR-035 (substituir antes do aceite). |
| D4 | Colunas reais de `pecas` na V2? | **Fechada** | Premissa 8. |
| D5 | Aceite ou rejeição dos ADR-034, 035, 036, 040, 043 e 044 (todos `proposto`; o código foi escrito antes do aceite). | Pessoa | **Recomendação do PO (só de produto):** aceitar 034, 036 e 040; aceitar o 035 **com ressalva** até a D3; sobre 043 e 044 não tenho objeção de produto (decidem a ordem de integração e o dono do schema; o mérito técnico é do CARTOGRAFO). Sem aceite, a F17 não faz merge. Só a pessoa muda o `status`. |
| D6 | Ordem de merge e numeração Flyway (seção 9). | PRUMO, CARTOGRAFO e pessoa | F05a antes da F17; V5 a V8 antes de V9 e V10 (ADR-043 e 044 formalizam). |
| D7 | O 500 por **falha real** do banco. | **Fechada pelo CRIVO** | O CHANGELOG registra verificação à mão com o MySQL parado e religado (500 padrão, 200 ao religar, sem reiniciar). **Não reexecutei**; li o relato. O procedimento fica em US-CAT-17c. |
| D8 | **Os cerca de 30 s até o 500 são um timeout intencional?** | CARTOGRAFO (com ANCORA); a pessoa ratifica | **Achado:** nenhum arquivo de `apps/api` configura timeout de conexão (busquei `hikari`, `connection-timeout` e `timeout`; só apareceu o `HEALTHCHECK` do `Dockerfile`). Logo os 30 s são o **padrão do pool de conexões** (HikariCP, 30 000 ms; é conhecimento da biblioteca, **não medi aqui**) e **não uma decisão do squad**. Para o usuário, o atendente fica ~30 s olhando "Carregando peças" antes do erro. **Recomendação do PO:** tratar como configuração transversal (vale para todas as listagens, não só para a F17) e definir um valor curto e explícito para uso interno, por exemplo 5 a 10 s (valor meu, sem medição). Fora do escopo da F17; **não altero código**. Até decidir: mantém o padrão. |
| D9 | Quantidade **negativa** com a regra `<=`? | CARTOGRAFO (dono do CHECK é a F14, ADR-044) | A V2 declara `quantidade_estoque INT NOT NULL DEFAULT 0` **sem CHECK** (li o arquivo), então o banco aceita negativo. Com a regra `<=`, negativo vira `estoqueBaixo` verdadeiro, que é o comportamento seguro. **Sem teste** para esse caso; a F17 não cria nem edita peça, então não o produz. |

## 7. Critérios de aceitação (Gherkin)

Rota: `GET /api/v1/pecas`. Token JWT válido, salvo onde dito o contrário. Nomes do envelope: `itens`, `pagina`, `tamanho`, `totalItens`, `totalPaginas` (**DV1 do ADR-040 resolvida**: o texto do card usava `content`, `totalElements` e `totalPages`).

**Texto dos critérios do card, já com os nomes do ADR-040 (DV1).** Pedido da revisão de 26/11 para os critérios 2, 3, 4, 5 e 7; só o texto muda, **nenhum código foi tocado**. Os cenários Gherkin abaixo já usam estes nomes.

| Critério | Texto do card (antes) | Texto aprovado para o PRD (depois) |
|---|---|---|
| 2 (US-CAT-14a) | "...200 com `content` vazio e `totalElements` 0" | "...200 com `itens` vazio e `totalItens` 0" |
| 3 (US-CAT-14b) | "...200 com `content` vazio, e não 404" | "...200 com `itens` vazio, e não 404" |
| 4 (US-CAT-14c) | "...20 itens ordenados por nome crescente, `totalElements` 25 e `totalPages` 2, E com page=1 recebo os 5 restantes" | "...20 `itens` ordenados por nome crescente, `totalItens` 25 e `totalPaginas` 2, E com page=1 recebo os 5 restantes" |
| 5 (US-CAT-14d) | "...200 com `content` vazio e `totalElements` 25, não 404" | "...200 com `itens` vazio e `totalItens` 25, não 404" |
| 7 (US-CAT-14f) | "...200 com `content` vazio, e não a lista inteira" | "...200 com `itens` vazio, e não a lista inteira" |

Rastreio dos critérios do card: 1 = US-CAT-14; 2 = 14a; 3 = 14b; 4 = 14c; 5 = 14d; 6 = 14e; 7 = 14f; 8 = 14g; 9 = 15; 10 = 15a e 15b; 11 = 16; 12 = 17 e 17c; 13 = 17b; 14 = 17e. Cenários acrescentados por esta revisão: 14c1, 14c2, 14f1, 16a e 17f (a seção 10 diz quais já têm teste).

### US-CAT-14 — Busca por nome ou código (critério 1)

```gherkin
Cenário: US-CAT-14 busca com resultado, sem diferenciar caixa
  Dado as peças "Filtro de óleo" (código FO-100) e "Pastilha de freio" (código PF-200)
  Quando chamo GET /api/v1/pecas?q=filtro e depois GET /api/v1/pecas?q=pf-2
  Então cada chamada responde 200
  E a primeira traz em itens só "Filtro de óleo" e a segunda só "Pastilha de freio"
  E o resultado é o mesmo com q=FILTRO e q=PF-2
```

### US-CAT-14a — Lista vazia sem cadastro (critério 2)

```gherkin
Cenário: US-CAT-14a lista vazia sem cadastro
  Dado nenhuma peça cadastrada
  Quando chamo GET /api/v1/pecas
  Então a API responde 200
  E itens é uma lista vazia, totalItens é 0 e totalPaginas é 0
```

### US-CAT-14b — Busca sem resultado (critério 3)

```gherkin
Cenário: US-CAT-14b busca sem resultado
  Dado peças cadastradas
  Quando chamo GET /api/v1/pecas?q=zzzz
  Então a API responde 200, e não 404
  E itens é uma lista vazia e totalItens é 0
```

### US-CAT-14c — Paginação e ordenação (critério 4)

```gherkin
Cenário: US-CAT-14c primeira e segunda página
  Dado 25 peças cadastradas
  Quando chamo GET /api/v1/pecas sem parâmetros
  Então recebo 200 com 20 itens ordenados por nome crescente
  E pagina é 0, tamanho é 20, totalItens é 25 e totalPaginas é 2
  Quando chamo GET /api/v1/pecas?page=1
  Então recebo 200 com os 5 itens restantes, sem repetir nenhum da página 0

Cenário: US-CAT-14c1 empate de nome é desfeito pelo id
  Dado duas peças com o mesmo nome e códigos diferentes
  Quando chamo GET /api/v1/pecas
  Então a de menor id vem primeiro, em toda chamada

Cenário: US-CAT-14c2 tamanho máximo aceito
  Dado 25 peças cadastradas
  Quando chamo GET /api/v1/pecas?size=100
  Então recebo 200 com 25 itens e tamanho 100
```

### US-CAT-14d — Página além do fim (critério 5)

```gherkin
Cenário: US-CAT-14d página além do fim
  Dado 25 peças cadastradas
  Quando chamo GET /api/v1/pecas?page=9
  Então recebo 200, e não 404
  E itens é vazio e totalItens é 25
  E o mesmo vale para page=2147483647&size=100
```

### US-CAT-14e — Parâmetros inválidos (critério 6)

```gherkin
Esquema do Cenário: US-CAT-14e parâmetro inválido responde 400 padronizado
  Dado um usuário autenticado
  Quando chamo GET /api/v1/pecas com <parametro>=<valor>
  Então a API responde 400 com timestamp, status, erro, mensagem e path
  E a mensagem é "Parametro invalido: <parametro>"
  E o corpo não repete o valor enviado nem traz detalhe interno

  Exemplos:
    | parametro | valor          |
    | size      | 0              |
    | size      | 101            |
    | size      | abc            |
    | page      | -1             |
    | page      | abc            |
    | page      | 2147483648     |
    | q         | 101 caracteres |
    | q         | 101 espaços    |
```

### US-CAT-14f — Curinga tratado como texto (critério 7)

```gherkin
Cenário: US-CAT-14f % e _ valem como texto
  Dado peças cujo nome e código não contêm % nem _
  Quando chamo GET /api/v1/pecas?q=%25
  Então recebo 200 com itens vazio, e não a lista inteira
  E o mesmo vale para q=_

Cenário: US-CAT-14f1 o curinga casa só com a peça que o contém de fato
  Dado as peças "Desconto 100% peças", "Peca_3D" e "Filtro de óleo"
  Quando chamo GET /api/v1/pecas?q=100%25 e depois GET /api/v1/pecas?q=a_3
  Então a primeira traz só "Desconto 100% peças" e a segunda só "Peca_3D"
```

### US-CAT-14g — Termo em branco (critério 8)

```gherkin
Cenário: US-CAT-14g termo vazio ou só espaços não filtra
  Dado peças cadastradas
  Quando chamo GET /api/v1/pecas?q= e depois GET /api/v1/pecas?q=%20%20
  Então as duas respostas são iguais à de GET /api/v1/pecas sem q
```

### US-CAT-15, 15a, 15b, 15c e 16 — Alerta de estoque mínimo (critérios 9, 10 e 11)

**Regra, em uma frase (D3a):** `estoqueBaixo` é verdadeiro quando `quantidadeEstoque <= estoqueMinimo`. "Atingir o mínimo" já é baixo: 5 de 5 alerta.

```gherkin
Cenário: US-CAT-15 quantidade igual ao mínimo
  Dado uma peça com quantidade 5 e estoque mínimo 5
  Quando a lista é solicitada
  Então estoqueBaixo é true

Cenário: US-CAT-15a quantidade abaixo do mínimo
  Dado uma peça com quantidade 2 e estoque mínimo 5
  Quando a lista é solicitada
  Então estoqueBaixo é true

Cenário: US-CAT-15b mínimo 0 com quantidade 0 (PROVISÓRIO, depende da D3)
  Dado uma peça com quantidade 0 e estoque mínimo 0
  Quando a lista é solicitada
  Então estoqueBaixo é true
  # Se a oficina responder que mínimo 0 é "sem controle de reposição",
  # este cenário passa a esperar false e o ADR-035 é substituído.

Cenário: US-CAT-16 quantidade acima do mínimo
  Dado uma peça com quantidade 6 e estoque mínimo 5
  Quando a lista é solicitada
  Então estoqueBaixo é false

Cenário: US-CAT-16a o alerta não é gravado
  Dado uma peça com quantidade 6 e estoque mínimo 5, com estoqueBaixo false
  Quando a quantidade da peça cai para 5 direto no banco
  E a lista é solicitada de novo
  Então estoqueBaixo é true, sem nenhuma outra escrita
```

**Cenário de fronteira (US-CAT-15c).** É ele que fecha o critério de pronto da sprint ("alerta dispara quando a quantidade atinge o mínimo"): o valor logo abaixo, o exato e o logo acima do mínimo, mais os casos de mínimo 0.

```gherkin
Esquema do Cenário: US-CAT-15c fronteira do estoque mínimo
  Dado uma peça com quantidade <quantidade> e estoque mínimo <minimo>
  Quando a lista é solicitada
  Então estoqueBaixo é <baixo>

  Exemplos:
    | quantidade | minimo | baixo | situação                                  | teste hoje                     |
    | 4          | 5      | true  | um abaixo do mínimo                       | **não existe**                 |
    | 5          | 5      | true  | exatamente no mínimo (atingiu)            | `PecaServiceTest`, IT          |
    | 6          | 5      | false | um acima do mínimo                        | `PecaServiceTest`, IT          |
    | 2          | 5      | true  | bem abaixo (15a)                          | `PecaServiceTest`, IT          |
    | 0          | 5      | true  | acabou, mínimo positivo                   | **não existe**                 |
    | 0          | 0      | true  | **PROVISÓRIO (D3):** mínimo 0, acabou     | `PecaServiceTest`, IT          |
    | 1          | 0      | false | mínimo 0, ainda há saldo (vale nas duas respostas da D3) | **não existe** |
```

> **Se a oficina responder "nunca alertar" na D3**, a única linha que muda é `0 | 0` (passa a `false`), mais todo mínimo 0 com qualquer quantidade; o cenário seguinte entra no lugar do 15b:
>
> ```gherkin
> Cenário: US-CAT-15b' mínimo 0 significa sem controle de reposição (SÓ SE A D3 FOR "NUNCA")
>   Dado uma peça com quantidade 0 e estoque mínimo 0
>   Quando a lista é solicitada
>   Então estoqueBaixo é false
> ```
>
> Nesse caso a regra vira `estoqueMinimo > 0 && quantidadeEstoque <= estoqueMinimo` e o ADR-035 é substituído, não editado.

**Cobertura, lida por mim nos testes da ponta `b49ceaf`:** os valores 5/5, 2/5, 6/5 e 0/0 existem em `PecaServiceTest` e em `shouldComputeLowStockFlagWhenListing`. **Faltam** 4/5, 0/5 e 1/0 (marcados na tabela). Peço ao ESPRESSO que acrescente as três linhas ao `PecaServiceTest` (não precisa de banco); sem elas a fronteira "um abaixo" e o "mínimo 0 com saldo" não têm prova.

> O critério 10 do card foi **partido em 15a e 15b** para que a parte firme (2 de 5) seja aprovada agora e só a parte sujeita à D3 fique pendente. **Aceite do PO:** 15, 15a, 16 e 16a, firmes; **15b e a linha 0/0 do 15c: NÃO aprovados**, condicionados à resposta da oficina (pedido da revisão de 26/11). Hoje o 0/0 devolve `true` no teste e no `curl` real, relato da revisão humana, que não reexecutei.

### US-CAT-17, 17b, 17c, 17e e 17f — Erro, autenticação e contrato

```gherkin
Cenário: US-CAT-17 erro de servidor simulado no service (automatizado)
  Dado que o service de peças lança falha de acesso a dados
  Quando a lista é solicitada
  Então a API responde 500 com timestamp, status, erro, mensagem e path
  E a mensagem é "Erro interno inesperado"
  E o corpo não contém stack trace, texto do banco nem "SQL"

Cenário: US-CAT-17c erro de servidor por falha real do banco (MANUAL, feito pelo CRIVO)
  Dado a API no ar contra o MySQL, e um token válido emitido antes
  E GET /api/v1/pecas respondendo 200
  Quando o MySQL é parado
  E chamo GET /api/v1/pecas com o mesmo token
  Então a API responde 500 no formato padrão, com "Erro interno inesperado"
  E o corpo e o log da API não trazem SQL, stack trace nem o token
  Quando o MySQL volta a subir e fica saudável
  E chamo GET /api/v1/pecas de novo
  Então a API responde 200 de novo, sem reiniciar a aplicação

Cenário: US-CAT-17b sem token ou com token inválido
  Dado uma requisição sem Authorization, ou com token malformado, assinado por outra chave, expirado, com alg none ou com assinatura adulterada, sem o prefixo Bearer, com esquema Basic, ou com Bearer vazio
  Quando chamo GET /api/v1/pecas
  Então a API responde 401 com timestamp, status, erro, mensagem e path
  E a mensagem é "Nao autenticado"
  E o corpo não traz itens nem dado de peça

Cenário: US-CAT-17e contrato de resposta
  Dado uma peça cadastrada com custo
  Quando a lista é solicitada
  Então cada item traz exatamente id, nome, codigo, precoVenda, quantidadeEstoque, estoqueMinimo e estoqueBaixo
  E não traz custo, ativo nem outro campo da entidade

Cenário: US-CAT-17f peça inativa continua na lista
  Dado uma peça com ativo falso na tabela
  Quando a lista é solicitada
  Então a peça aparece em itens
```

**Como validar o US-CAT-17c (para o CRIVO, se quiser repetir).** Comandos conforme o `README.md` e o `docker-compose.yml` do repositório. **O CRIVO já fez à mão** (CHANGELOG da ponta `b49ceaf`: MySQL real parado, 500 padrão sem SQL nem stack, 200 ao religar); **eu não reexecutei**.
1. Subir MySQL e API; fazer login; guardar o token. Chamar a lista e ver 200.
2. Parar o contêiner do MySQL (`docker compose stop mysql`). Chamar a lista com o token guardado. **Esperar** o tempo de conexão do pool (o relato fala em cerca de 30 s; ver D8).
3. Conferir: status 500, corpo no formato padrão, sem "jdbc", "SQL", "Communications" nem stack; olhar também o log da API (sem token, sem o termo).
4. `docker compose start mysql`, esperar saudável, chamar de novo e ver 200 sem reiniciar a API. Se a API não se recuperar, é defeito a abrir, não critério a afrouxar.

Usar token anterior à queda é de propósito: o login depende do banco e mascararia o teste.

**US-CAT-17b (critério 13): onde estão os testes e o que falta.** O CRIVO cobriu, em `PecaListagemIT`: token `lixo`, `a.b.c`, assinado com outra chave e expirado (já na cadeia do código) e, no commit `90d4e8e`, `alg: none`, assinatura adulterada, sem prefixo `Bearer`, esquema `Basic`, `Bearer` vazio e `Bearer` sem espaço, mais um token real com 200 (`shouldReturnOkWhenTokenIsValidAndSignedWithServerKey`). **Rodei o IT inteiro: 21 de 21 verdes** (seção 10), então o que a revisão pede existe e passa. **Pendência única: o merge.** Esses testes só estão em `test/f17-crivo-cobertura-pecas-listar`; ver seção 9 para o jeito de levá-los ao ramo do código. O aceite final é do CRIVO.

## 8. Requisitos não funcionais

- **Segurança**: toda entrada hostil (premissa 6); `q` com `%`, `_` e `!` literais; erro sem eco do valor; 401 sem dado de peça; o custo não sai.
- **LGPD**: não se aplica (premissa 3). Se a F14 acrescentar fornecedor ou quem alterou, a política precisa ser revista lá.
- **Acessibilidade e i18n**: só da F36. Aqui o 400 usa texto sem acento e sem chave i18n; o app mapeia pelo parâmetro.
- **Desempenho**: sem medição. Busca por trecho (`LIKE '%x%'`) não usa índice; adequada ao porte, a reavaliar na D1.

## 9. Dependências e ordem de merge (D6)

Verificado por `git` em 2026-11-26:

- A `main` tem as migrations **V1 a V8**. O ramo da F17 tem **V1 a V4, V9 e V10**: não contém V5 a V8 (`main` não é ancestral do ramo).
- O Flyway roda **sem `outOfOrder`**. Banco que aplicou V9 e V10 antes da V5 a V8 passa a falhar na subida (migration de versão menor não aplicada).
- A V9 do ramo da F17 **difere** da V9 da ponta da F05a (`7436ad6`, que barra espaço nas pontas): 5 linhas inseridas e 2 removidas. Quem aplicar a V9 antiga e depois a nova terá checksum divergente.
- A F17 usa `service.Paginacao`, que vem do commit `57bca0d` da F05a (já contido no ramo da F17).

**Ordem proposta:** (1) F05a na `main`, com a V9 final; (2) rebase da F17 sobre a `main`, **descartando a V9 antiga do ramo e usando a da F05a**; (3) V10 depois da V9. Nenhum banco compartilhado deve ter aplicado a V9 ou V10 do ramo antigo; se algum tiver, a pessoa decide entre `flyway repair` e recriar o banco (não verifiquei se existe tal banco). O panorama deve passar a mostrar **F17 depende de F05a** (PRUMO).

**Tarefa 1 do card** (branch `feat/f17-pecas-listar` a partir da `main` atualizada): **bloqueada pela ordem acima**, não esquecida. O código já existe no ramo `docs/f17-adr040-contrato-paginacao`; a branch própria nasce depois do merge da F05a.

**Revisão 3 (27/11).** O ADR-043 (opção B: a F17 se integra **sobre** a F05a, com `Paginacao` e `TermoBusca` compartilhados) e o ADR-044 (opção O2: cada feature é dona do seu pedaço do schema de `pecas`; a versão Flyway é confirmada no rebase) formalizam esta ordem. Ambos estão `proposto` (D5). No panorama do card, a F05a segue "Em revisão".

**Como levar os testes do CRIVO ao ramo do código (pedido da revisão).** Verifiquei por `git log` que o ramo do CRIVO traz, acima da cadeia, **só dois commits**: `90d4e8e` (testes, um arquivo: `PecaListagemIT.java`, +102 linhas) e `b49ceaf` (CHANGELOG). O `PecaListagemIT` já estava na cadeia do código; os dois commits só o ampliam. Proposta do PO, a confirmar com o CARTOGRAFO e a pessoa: depois do rebase sobre a F05a, criar `feat/f17-pecas-listar` (tarefa 1) e trazer esses dois commits para ela (`git cherry-pick 90d4e8e b49ceaf`), em vez de mesclar o ramo inteiro, para não arrastar PRD e ADRs ainda `proposto` dentro do PR do código. **Não executei** o cherry-pick: não toquei nos ramos de código nem fiz merge. Conflito é possível se o rebase mexer no mesmo arquivo; o IT conta 21 testes só na ponta atual.

## 10. Evidência desta revisão (o que rodei)

Comando, a partir da raiz da operação, com JDK 21 (o `maven-enforcer-plugin` passou na regra `exigir-jdk-21`) e Docker 29.7.2 no ar, sobre a worktree da ponta `b49ceaf`:

```
apps/api/mvnw -f apps/api/pom.xml -B verify -Dtest=PecaServiceTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=PecaListagemIT
```

Saída real (filtrada): `PecaServiceTest` Tests run: **7**, Failures: 0, Errors: 0; `PecaListagemIT` Tests run: **21**, Failures: 0, Errors: 0, Skipped: 0; `BUILD SUCCESS`. (O IT sobe MySQL por Testcontainers.)

**Cenários com teste no IT (lido pelo nome do método):** 14, 14a e 14b (`shouldReturnEmptyPageWith200...`), 14c, 14c1 (`shouldBreakNameTiesByIdWhenNamesAreEqual`), **14c2** (`shouldReturn100ItemsWhenSizeIsTheMaximumAllowed`, novo), 14d, 14e, 14f e a barra `!` como texto (`shouldTreatEscapeCharacterAsLiteralTextWhenTermContainsExclamationMark`, novo), 14g, 15, 15a, 15b, 16 (`shouldComputeLowStockFlagWhenListing`), **16a** (`shouldRecomputeLowStockFlagOnEachRequestWhenQuantityChangesInTheDatabase`, novo), 17 (`shouldReturnInternalErrorWithoutLeakingDataWhenDatabaseFails`, simulado), 17b (quatro métodos, incluindo `alg: none`, `Basic`, sem `Bearer`, vazio e token real com 200), 17e e 17f.

**Sem teste ainda:** as linhas 4/5, 0/5 e 1/0 do US-CAT-15c (peço ao ESPRESSO, seção 7); o par exato de termos do 14f1 (não conferi contra o IT).

**Sem cobertura / não rodado por mim:** suíte completa, lint e typecheck (esta etapa só mexeu em documento); o 500 por falha real do MySQL (relato do CRIVO); carga e volume.

## 11. Respostas à revisão humana de 26/11, 23:04

| Ponto | Resolvido assim |
|---|---|
| Critérios 2, 3, 4, 5 e 7: `content`/`totalElements`/`totalPages` no texto | Tabela "antes e depois" na seção 7 com o texto de cada critério reescrito em `itens`, `totalItens` e `totalPaginas`. Cenários Gherkin já usavam esses nomes. **Código intocado**, como pedido. Fecha a DV1 do ADR-040. |
| Critério 10: não aprovar o mínimo 0 | Mantido o corte em 15a (firme) e 15b (provisório) e acrescentada a linha 0/0 do US-CAT-15c como também provisória. **Não aprovado** até a oficina responder a D3. Cenário alternativo escrito para o caso "nunca alertar"; nesse caso mudam regra, critério e ADR-035. |
| Critério 12: os 30 s até o 500 são intencionais? | **Não são decisão do squad.** Achado na D8: nada em `apps/api` configura timeout; é o padrão do pool. Recomendação: valor explícito e curto, como configuração transversal, fora da F17. Decisão: CARTOGRAFO com ANCORA, ratificada pela pessoa. Pergunta feita ao squad no relatório de entrega; **não consegui resposta nesta etapa**. |
| Critério 13: testes do CRIVO sem merge | Verificado: estão em `test/f17-crivo-cobertura-pecas-listar` (`90d4e8e`), cobrem `alg: none`, adulterada, sem Bearer, Basic, vazio e token real com 200; **rodei, 21 de 21 verdes**. Proposta de levar por cherry-pick na seção 9. **Merge não feito** (não é papel do PO). |
| Instrução do comandante: confirmar `<=` e definir o mínimo 0 | D3a (confirmar o `<=` com a pessoa) e D3 (mínimo 0) com perguntas prontas; cenário de fronteira US-CAT-15c na seção 7. **Ainda sem resposta humana**: o que está escrito é padrão adotado, não confirmação. |
| ADR 034, 035, 036, 040, 043 e 044 | D5. Recomendação de produto registrada; **não alterei nenhum `status`**. |
| Ordem de merge (F05a, depois F17; V5 a V8 antes de V9 e V10) | Seção 9, com ADR-043 e 044. Decisão da pessoa; tarefa 1 segue bloqueada por ela. |
| Tarefas 3 a 8 e 10 "não feitas" | O código, os testes unitários e de integração, o contrato em `arquitetura-backend.md` e o repasse à F36 **existem** na cadeia de ramos (seção 1, "Estado"), mas fora de `feat/f17-pecas-listar`, que só nasce depois do merge da F05a. Não marquei como feitas no quadro: quem muda o quadro é o PRUMO. |
