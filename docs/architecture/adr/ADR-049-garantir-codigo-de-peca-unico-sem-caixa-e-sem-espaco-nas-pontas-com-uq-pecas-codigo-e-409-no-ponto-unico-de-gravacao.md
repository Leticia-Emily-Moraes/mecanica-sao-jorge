---
status: proposto
date: 2026-11-27
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Garantir código de peça único sem diferenciar caixa nem espaço nas pontas, com o índice `uq_pecas_codigo` da V2, aparo no DTO, `CHECK` de pontas e 409 no ponto único de gravação

Histórico de status:

* 2026-11-27: proposto (F14, etapa do CARTOGRAFO, a pedido do comandante), ramo `docs/f14-cartografo-adr049-050`, a partir de `docs/f11-cartografo-adr048-unicidade-nome-servico` (2d082d0). Evidência em `mysql:8.4` nesta data.
* 2026-11-27 (revisão humana das 22:27, critério 6): o 409 e a não exposição do código foram aprovados. A D-049-1 (acento) segue com a pessoa dona do produto. **Sem decisão, a regra 4 não muda.** Enquanto a colisão `ÁBC01` × `ABC01` valer, um teste a documenta (Confirmação). O padrão de unicidade segue o [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md), aceito em 27/11 no ramo `docs/f11-cartografo-adr048-aceite-e-integracao` (97b581b). O contrato de `erros[]` do 400 vem do [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md).

Vínculos: F14 (`POST /api/v1/pecas`, US-CAT-18b, US-CAT-19, US-CAT-19a, US-CAT-20a, US-CAT-20d, US-CAT-21; premissas 1, 2, 5, 6 e 7), F15 (editar: código imutável, regra do ADR-044) e F36 (tela de cadastro, consome o 409). **Aplica** a linha `pecas.codigo` da tabela de donos do ADR-044 (ramo da F17) e a recomendação do ADR-036 (collation `utf8mb4_0900_ai_ci` em `pecas`, já na `main` pela V10). Segue o padrão do [ADR-020](ADR-020-garantir-cpf-unico-por-indice-no-banco-com-409-no-service.md), do [ADR-026](ADR-026-garantir-email-unico-por-indice-na-v8-com-409-no-ponto-unico-de-gravacao.md) e do [ADR-048](ADR-048-garantir-nome-de-servico-unico-entre-ativos-e-inativos-com-indice-uk-servicos-nome-na-collation-ai-ci.md) (índice no banco, checagem prévia, 409 no ponto único de gravação), o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (deadlock e espera de lock) e o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (`PECA_CODIGO_DUPLICADO`, reservado para a F14). O DDL entra na migration da F14 definida no [ADR-050](ADR-050-criar-peca-e-entrada-de-estoque-inicial-numa-transacao-unica-pelo-ponto-de-gravacao-de-movimentacao-da-f16.md). Não muda o ADR-003, o ADR-005, o ADR-017 nem o ADR-036.

## Contexto e problema

A F14 cria peça e exige que `ABC01`, `abc01` e ` abc01 ` sejam o mesmo código (premissa 2), com a garantia no banco para que duas criações simultâneas não gravem duas linhas (premissa 6, US-CAT-19a). O código é gravado sem as pontas e com a caixa digitada.

O banco já tem parte da resposta: a V2 criou `uq_pecas_codigo UNIQUE (codigo)` e a V10 (na `main`) fixou `utf8mb4_0900_ai_ci` em `pecas` inteira. Falta o que a collation não cobre: as collations `0900` são `NO PAD`, então `abc01` e `abc01 ` são valores diferentes para o índice (E10 do ADR-044). Como fechar "sem caixa e sem espaço nas pontas" com o menor código, sem coluna nova?

## Evidência

Lida em 2026-11-27 com `git show` e leitura de arquivo:

* V2 (`main`): `pecas.codigo VARCHAR(50) NOT NULL`, `CONSTRAINT uq_pecas_codigo UNIQUE (codigo)`. **O índice único já existe**; a premissa 6 não pede índice novo.
* V10 (`origin/main`, 4eb0e13): `nome VARCHAR(150) NOT NULL`, `ck_pecas_nome_preenchido` e `CONVERT TO ... utf8mb4_0900_ai_ci`. **Não tem** `ck_pecas_nome_sem_espaco_nas_pontas`, que o ADR-044 previa na V10 revisada. Como a V10 já está na `main`, o ADR-003 proíbe reescrevê-la.
* `entity.Peca`: `codigo` com `@Column(nullable = false, length = 50, unique = true)`; `nome` com `length = 150`.
* `dto.AparoUnicode` existe e já apara `servicos.nome` (ADR-042 regra 4).
* `exception.CodigoErro` existe só no ramo da F11 (5b0466a), ainda fora da `main`.
* Nenhum endpoint grava em `pecas` antes da F14; linhas só podem vir de script manual.

Executada em 2026-11-27, `mysql:8.4` em contêiner descartável, cliente `--default-character-set=utf8mb4`. V1, V2 e V10 copiadas do ramo da F17 (2808e6e, mesmo conteúdo da `main`), duas linhas legadas inseridas antes da V10 (`'X-5 '` com espaço final e `'PF-200'`), depois as instruções da migration normativa do ADR-050. Não passou por Flyway nem pela aplicação.

| Id | Situação | Resultado |
|---|---|---|
| C1 | Migration sobre a linha legada `'X-5 '` | aplicou; a linha ficou `[X-5]`; `ck_pecas_codigo_preenchido`, `ck_pecas_codigo_sem_espaco_nas_pontas` e `ck_pecas_nome_sem_espaco_nas_pontas` presentes em `information_schema.CHECK_CONSTRAINTS` |
| C2 | `INSERT 'abc01'` com `ABC01` gravado | `ERROR 1062 Duplicate entry 'abc01' for key 'pecas.uq_pecas_codigo'` |
| C3 | `INSERT 'abc02 '` (espaço final) | `ERROR 3819 Check constraint 'ck_pecas_codigo_sem_espaco_nas_pontas' is violated` |
| C4 | `INSERT ' cc1'` (espaço inicial) | `ERROR 3819`, mesmo `CHECK` |
| C5 | `INSERT 'ÁBC01'` com `ABC01` gravado | `ERROR 1062`: acento também é ignorado (efeito da collation do ADR-036) |
| C6 | Sessão A: `INSERT 'CC1'` e `INSERT` da `ENTRADA` em transação aberta por 2s; sessão B, meio segundo depois: `INSERT 'cc1'` | B recebeu 1062 em `uq_pecas_codigo`; no fim, 1 peça `CC1` e 1 movimentação dela |

A mensagem do 1062 traz o valor digitado (C2, C5): a causa nunca pode chegar ao corpo da resposta nem ao log.

Não verificado nesta etapa: o caminho Flyway e Hibernate; o nome da restrição que o Hibernate extrai da mensagem 1062 deste índice (o mesmo extrator já funciona para `uk_clientes_cpf` e `uk_clientes_email`); o momento exato em que B recebeu o 1062 em C6 (a prova mostra o resultado final; a espera está provada no E11 do ADR-048).

## Fatores de decisão

* U1. Igualdade: `ABC01`, `abc01`, ` abc01 ` e o mesmo código cercado de tabulação ou NBSP colidem. Medida: 409 em 4 de 4 pela API.
* U2. Concorrência: duas criações simultâneas com códigos equivalentes deixam 1 peça e 1 movimentação, e a perdedora recebe 409. Medida: C6 e o IT de duas threads.
* U3. Mesma comparação no service, no índice e na busca da F17 (ADR-036 F5), sem `lower`, `upper` nem `COLLATE` em Java ou JPQL.
* U4. Custo: nenhuma coluna nova, nenhum índice novo, nenhuma dependência nova; DDL só de `CHECK`.
* U5. Gravação com a caixa digitada (premissa 2): o valor guardado é o digitado sem as pontas.
* U6. Migration aditiva (ADR-003): nenhuma reescrita da V2 nem da V10.

## Opções consideradas

* O1. Manter como está: `uq_pecas_codigo` e collation da V10, sem aparo, sem `CHECK` e sem tradução do 1062.
* O2. Reusar `uq_pecas_codigo` sobre a collation `ai_ci`, aparar as pontas no DTO com `AparoUnicode`, barrar U+0020 nas pontas com `CHECK`, checagem prévia `existsByCodigo` e tradução do 1062 em 409 no ponto único de gravação.
* O3. Coluna `codigo_normalizado` (minúscula e aparada) calculada em Java, com `UNIQUE` nela.
* O4. Trocar o índice por um funcional `UNIQUE ((CAST(TRIM(codigo) AS CHAR(50)) COLLATE utf8mb4_0900_ai_ci))`, sem aparo na gravação.
* O5. Só a checagem no service, com linha de trava (`SELECT ... FOR UPDATE`) para a corrida, sem depender do índice.

## Resultado da decisão

Opção escolhida: "O2", porque é a única que atende U1 a U6. O índice e a collation já existem e são os mesmos da busca da F17; falta só cortar as pontas antes de gravar, impedir que elas voltem por script e traduzir o 1062.

* O1 falha em U1 (E10 do ADR-044: `' X-5 '` entra) e em U2 (o 1062 da corrida vira 500 genérico).
* O3 falha em U3 e U4: duas fontes do mesmo dado, migration de coluna, e a busca da F17 continuaria comparando pela collation.
* O4 falha em U5 e U6: grava o código com as pontas, e trocar o índice exige `DROP` de `uq_pecas_codigo`; a consulta do service teria de repetir a expressão do índice.
* O5 falha em U4: estrutura de trava nova para algo que o índice já resolve, e o índice continua necessário como última barreira.

### Regras normativas

1. **Índice**: `uq_pecas_codigo` da V2, sem mudança, sobre todas as linhas, ativas e inativas. Caixa e acento vêm da collation da V10. Nenhum índice funcional, nenhuma coluna derivada.
2. **Pontas**: `PecaRequest` apara `codigo` e `nome` com `dto.AparoUnicode.aparar` no construtor compacto do record, antes da Bean Validation (mesma regra 4 do ADR-042). O banco barra U+0020 nas pontas com `ck_pecas_codigo_sem_espaco_nas_pontas` e `ck_pecas_nome_sem_espaco_nas_pontas`, e barra código vazio com `ck_pecas_codigo_preenchido`, todos na migration da F14 (ADR-050).
3. **Limites** sobre o valor aparado: `codigo` com `@NotBlank @Size(max = 50)` (igual à coluna); `nome` com `@NotBlank @Size(max = 120)` (premissa 5). A coluna `nome` continua `VARCHAR(150)`, sem migration, como na regra 3 do ADR-048.
4. **Sem regra de formato**: a F14 não restringe os caracteres do código. Consequência aceita: `ÁBC01` e `ABC01` colidem (C5). Se a oficina quiser só ASCII imprimível, é um `@Pattern` no DTO e uma linha no PRD (dúvida D-049-1, BUSSOLA).
5. **Checagem no service**: `PecaRepository.existsByCodigo(String codigo)`, consulta derivada **sem** `IgnoreCase` (que geraria `upper()` e deixaria de usar o índice). Se `true`, lança `PecaCodigoDuplicadoException` antes de gravar.
6. **Ponto único de gravação**: `PecaService.gravar` chama `saveAndFlush` dentro de `try`, como `ClienteService.gravar`. `DataIntegrityViolationException` cuja restrição (achada na cadeia de causas por `ConstraintViolationException.getConstraintName()`, em minúsculas) termina em `uq_pecas_codigo` vira `PecaCodigoDuplicadoException`; qualquer outra é relançada. A causa nunca é propagada (C2).
7. **Exceção e corpo**: `exception.PecaCodigoDuplicadoException extends ConflitoException`, com `CodigoErro.PECA_CODIGO_DUPLICADO`, mensagem fixa `Codigo de peca ja cadastrado` (sem acento, como as mensagens existentes do handler) e `erros[0] = {campo: "codigo", chave: "peca.form.codigo.duplicado"}`. Status 409 pelo `handleConflito` existente. O campo nomeado em `erros[0]` é o contrato da US-CAT-21 para a F36.
8. **Deadlock e espera de lock**: `PessimisticLockingFailureException` responde 409 `GRAVACAO_SIMULTANEA`, sem nova tentativa (ADR-027). Na corrida normal a perdedora espera e recebe 1062 (C6, E11 do ADR-048); o 1205 só aparece se a vencedora segurar a transação além de `innodb_lock_wait_timeout`. Nos dois casos a resposta é 409 e nada da perdedora fica gravado.
9. **Log**: `pecas.criar pecaId={} usuarioId={} quantidadeInicial={}` no sucesso e `pecas.criar.conflito campo=codigo usuarioId={}` no 409. Nunca o valor do código nem do nome: não é dado pessoal, mas o padrão da casa é não logar valor digitado.
10. **F15 herda**: o código é imutável depois de criado (ADR-044); a F15 não repete esta regra no PUT.

### Fluxo da criação (parte de unicidade)

```mermaid
sequenceDiagram
  participant App as App mobile (F36)
  participant Ctl as PecaController
  participant Dto as PecaRequest
  participant Svc as PecaService
  participant Repo as PecaRepository
  participant DB as pecas (utf8mb4_0900_ai_ci)
  App->>Ctl: POST /api/v1/pecas (Bearer JWT)
  Ctl->>Dto: desserializa; construtor apara codigo e nome (AparoUnicode)
  Dto-->>Ctl: Bean Validation (400 VALIDACAO_CAMPO com o campo)
  Ctl->>Svc: criar(request, sub do JWT)
  Svc->>Repo: existsByCodigo(codigo)
  Repo->>DB: SELECT ... WHERE codigo = ? (uq_pecas_codigo)
  alt já existe (ativa ou inativa)
    Svc-->>Ctl: PecaCodigoDuplicadoException
    Ctl-->>App: 409 PECA_CODIGO_DUPLICADO, erros[0].campo = codigo
  else livre
    Svc->>Repo: saveAndFlush (ADR-050)
    alt corrida perdida: 1062 em uq_pecas_codigo
      Svc-->>Ctl: PecaCodigoDuplicadoException (rollback)
      Ctl-->>App: 409 PECA_CODIGO_DUPLICADO
    else gravou
      Svc-->>Ctl: segue para a ENTRADA inicial (ADR-050)
    end
  end
```

### Ameaças (STRIDE) desta parte

| Ameaça | Onde | Mitigação | Verificação |
|---|---|---|---|
| Tampering | código com espaço, tabulação ou NBSP nas pontas para burlar a unicidade | `AparoUnicode` no DTO; `CHECK` de pontas no banco para U+0020 | teste do DTO com tabulação, NBSP e U+0020; IT de migration com 3819 |
| Tampering | corrida de duas criações com o mesmo código | `uq_pecas_codigo` e tradução do 1062 | IT concorrente (US-CAT-19a) |
| Information disclosure | valor do código ou SQL no corpo do 409 ou no log | mensagem fixa, causa descartada, log sem valor | asserção do corpo e captura de log no IT |
| Denial of service | código muito longo | `@Size(max = 50)` antes da transação | IT de 51 caracteres (US-CAT-20d) |

Spoofing, repudiation e elevation of privilege desta rota estão no ADR-050. Dado pessoal: código e nome de peça não são dado pessoal; o usuário que cria a peça está no ADR-050.

### Consequências

* Bom, porque nenhuma coluna nem índice novo: o índice da V2 e a collation da V10 fazem a comparação, e a busca da F17 junta exatamente o que o cadastro recusa.
* Bom, porque o padrão é o mesmo de CPF, e-mail, placa e nome de serviço: quem mantém reconhece o `gravar` com `saveAndFlush`.
* Bom, porque a F14 fecha também a lacuna de pontas de `pecas.nome` que a V10 da `main` deixou.
* Ruim, porque `Á` e `A`, `ç` e `c` colidem no código (C5). Raro em código de peça; registrado como D-049-1.
* Ruim, porque o `CHECK` do banco só cobre U+0020; tabulação e NBSP por script direto passam. A API apara os dois.
* Ruim, porque a inserção recusada consome valor do `AUTO_INCREMENT` (E12 do ADR-048): ids de peça podem pular.
* Neutro, porque o limite de `nome` (120) fica abaixo da coluna (150), sem custo.

### Risco residual

* Banco persistente com dois códigos que só diferem nas pontas (`X-5` e `X-5 `) faz o `UPDATE ... TRIM` da migration falhar com 1062. Mitigação: pré-checagem do ADR-050 antes do deploy; a oficina decide qual linha fica.
* Se o Hibernate devolver outro texto como nome da restrição de `uq_pecas_codigo`, o 1062 da corrida vira 500. Mitigação: o IT concorrente falha nesse caso.
* `CodigoErro` ainda não está na `main`: a F14 depende do merge da F11 antes do rebase.

### Confirmação

* `PecaRequestTest`: `abc01` cercado de dois espaços, de tabulação e de NBSP (U+00A0) vira `abc01`; só espaços falha `@NotBlank` em `codigo`; 51 caracteres falham em `codigo` e 121 em `nome`.
* `PecaServiceTest` (repository simulado): `existsByCodigo` verdadeiro lança `PecaCodigoDuplicadoException` sem chamar `saveAndFlush`; `DataIntegrityViolationException` com restrição `uq_pecas_codigo` vira a mesma exceção; com outra restrição é relançada.
* `PecaCriacaoIT` (Testcontainers `mysql:8.4`, migrations do zero): com `ABC01` gravado, POST com `abc01` cercado de espaços dá 409 com `codigo = PECA_CODIGO_DUPLICADO`, `erros[0].campo = codigo`, corpo sem o valor e sem SQL, e nenhuma peça nem movimentação nova; duas requisições simultâneas com o mesmo código (`CountDownLatch`, 20 repetições) dão um 201 e um 409, 1 peça e 1 movimentação.
* IT de migration: os três `CHECK`s de `pecas` existem; `INSERT` com `codigo = 'X '` falha com 3819.
* `PecaCriarIT`, teste que documenta a D-049-1 enquanto ela estiver aberta: com `ABC01` gravado, `POST` com `ÁBC01` responde 409 `PECA_CODIGO_DUPLICADO`, `erros[0].campo = codigo`, e nada novo é gravado. O nome do teste cita a D-049-1. Se a pessoa decidir distinguir acento, o teste é invertido no mesmo PR da migration nova de collation.
* `git grep -n -i -E "ignorecase|lower[(]|upper[(]" -- apps/api/src/main/java/br/com/mecanicasaojorge/api/repository/PecaRepository.java` vazio.
* Revisão do PR da F14 pelo CARTOGRAFO: nenhuma coluna nova em `pecas`.

## Prós e contras das opções

### O1. Manter como está

* Bom, porque não exige DDL nem código de tradução.
* Ruim, porque o código com espaço nas pontas entra como código novo e a corrida devolve 500.
* Custo do descarte: nenhum.

### O2. Índice da V2, collation da V10, aparo, `CHECK` e 409 (escolhida)

* Bom, porque reusa o que existe e segue o padrão de quatro ADRs anteriores.
* Bom, porque grava o código como digitado, sem as pontas.
* Ruim, porque acento também é ignorado (C5) e o `CHECK` só pega U+0020.

### O3. Coluna normalizada

* Bom, porque a regra de igualdade fica explícita em Java e independe de collation.
* Ruim, porque duplica o dado, exige migration de coluna e preenchimento, e a busca da F17 compara por outra regra.
* Custo do descarte: abrimos mão de distinguir acento no código sem mexer na collation (possível depois com `utf8mb4_0900_as_ci`, N2 do ADR-036).

### O4. Índice funcional com `TRIM`

* Bom, porque compara sem as pontas mesmo com gravação suja.
* Ruim, porque grava as pontas, exige `DROP` do índice da V2 e repetir a expressão na consulta.
* Custo do descarte: nenhum relevante.

### O5. Só checagem no service com trava

* Bom, porque não depende de traduzir erro de banco.
* Ruim, porque cria estrutura de trava para um caso que o índice já cobre e ainda precisa do índice como última barreira.
* Custo do descarte: nenhum.

## Mais informações

* Pendências: aceite da pessoa dona do produto; BUSSOLA responde D-049-1 (restringir o código a ASCII imprimível ou aceitar a colisão de acento); merge da F11 (traz `CodigoErro`) antes do rebase da F14.
* Revisitar se a oficina usar código com acento distinto (trocar a collation de `codigo` para `utf8mb4_0900_as_ci` por migration nova) ou se a unicidade passar a valer só entre peças ativas.
