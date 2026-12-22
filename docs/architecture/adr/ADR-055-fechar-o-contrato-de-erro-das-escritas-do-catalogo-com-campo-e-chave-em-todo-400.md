---
status: proposto
date: 2026-12-22
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [BUSSOLA (D10 e D11 do registro de critérios da F05a, 22/12)]
informed: [REGENTE, PRUMO, ESPRESSO, CRIVO, VIGIA, PERGAMINHO, ORLA]
---

# Fechar o contrato de erro das escritas do Catálogo com `campo` e `chave` em todo 400 de entrada, inclusive campo não editável e tipo fora do enum

Histórico de status:

* 2026-12-22: proposto (F05a, rodada da revisão humana de 22/12, CARTOGRAFO), ramo `docs/f05a-cartografo-adr055-contrato-erro-catalogo`. Número conferido com `git log --all -- docs/architecture/adr/`: o maior em qualquer ramo era 054.
* 2026-12-22 (segunda rodada, tarde): continua proposto. Trazido para `feat/f14-saldos-movimentacao-estoque`, onde está o código da F16 que ele governa, e conferido contra esse código (working tree, sem commit). Mudanças nas regras 2, 6, 7 e 9 e nas duas tabelas: as chaves passam a ser as que o código já emite (`quantidade.invalida`, `quantidade.insuficiente`, `tipo.obrigatorio`, `quantidade.ajusteIgual`, `quantidade.limite`), o 409 de duplicidade passa a trazer o campo, como o código faz. Status e código **não mudam**: saldo insuficiente continua 400 e tipo fora do enum continua 400 com campo; o código diverge nesses dois pontos e é ele que muda (seção "Divergências entre código e ADR").

Vínculos: F05a (critério 5 e registro de critérios, D10 e D11), F11 (critério 8), F12 (critérios 9 e 10), F14 (critério 16), F15 (critérios 17 a 19), F16 (critérios 19 a 29), F36 (consome). **Complementa sem alterar** o ADR-011 (corpo de erro), o [ADR-019](ADR-019-mapear-recurso-nao-encontrado-para-404-por-excecao-de-dominio.md) (404 por exceção de domínio), o [ADR-023](ADR-023-reportar-erros-de-campo-com-campo-e-chave-i18n-so-na-validacao-de-veiculo.md) (`erros[] = {campo, chave}`), o [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md) (aceito; `codigo` estável) e o [ADR-027](ADR-027-responder-409-a-deadlock-na-gravacao-sem-nova-tentativa.md) (409 de lock). **Estende o alcance** do [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md) (regra 7) a todo DTO de escrita do Catálogo e, por consequência, **deixa de aplicar a regra 2 do [ADR-051](ADR-051-padronizar-o-400-e-o-409-das-escritas-com-um-erro-por-campo-e-tipo-json-estrito.md) dentro do Catálogo** (`/servicos`, `/pecas`, `/pecas/{id}/movimentacoes`). Os três (023, 051, 054) estão `proposto`: o aceite deste pressupõe o aceite deles. A paginação do Catálogo segue o [ADR-040](ADR-040-adotar-contrato-unico-de-paginacao-das-listagens.md), seção "Aplicação ao Catálogo".

## Contexto e problema

A revisão humana de 22/12 devolveu a F05a com três pontos sobre erro que o contrato atual não resolve:

1. **D10, critérios 8 e 16.** O critério pede "mensagem de validação em português por campo"; a API devolve a chave (`servico.form.nome.obrigatorio`). A BUSSOLA decidiu pela chave e pediu a confirmação do arquiteto.
2. **D11, critério 18.** `PUT /pecas/{id}` com `quantidade` ou `codigo` no corpo precisa responder 400 **identificando o campo**, sem ignorar em silêncio. Mas a regra 6 do ADR-054 e a regra 7 do ADR-050 mandam ignorar campo desconhecido, e o critério 27 depende disso (`usuarioId` no corpo da movimentação é ignorado).
3. **Dois comportamentos no mesmo Catálogo.** Tipo JSON errado em `POST /servicos` responde `CORPO_INVALIDO` sem campo (ADR-051, regra 2); em `POST /pecas` responde `VALIDACAO_CAMPO` com o campo (ADR-054). F12, F15 e F16 vão escrever DTOs novos e precisam saber qual seguir. O critério 25 ("tipo fora de ENTRADA, SAIDA e AJUSTE responde 400 com a mensagem por campo") só fecha no segundo.

Além disso, o critério 19 pede que o 404 de peça inexistente seja distinguível do 404 de rota inexistente: hoje os dois sairiam com `RECURSO_NAO_ENCONTRADO`.

Qual é o contrato único de erro que F12, F15 e F16 reaproveitam, e como o campo não editável vira 400 com campo sem quebrar o critério 27?

## Fatores de decisão

* F1. Todo 400 de entrada do Catálogo identifica o campo: `erros` com pelo menos 1 item `{campo, chave}` em 100% dos casos de teste de entrada inválida (vazio, nulo, tamanho, faixa, tipo JSON errado, enum fora da lista, campo não editável).
* F2. `codigo` do corpo estável e distinguível: o 404 de peça ou serviço inexistente tem `codigo` diferente do 404 de rota inexistente (critério 19).
* F3. Contrato único: F12, F15 e F16 aplicam as mesmas regras sem ADR novo; nenhuma escrita do Catálogo segue a regra 2 do ADR-051.
* F4. Zero eco de entrada ou de dado pessoal no corpo de erro (sem valor enviado, saldo, nome ou e-mail).
* F5. Critério 27 intacto: campo desconhecido continua ignorado, e `usuarioId` vem só do `sub` do JWT.
* F6. Custo: nenhuma dependência nova; no máximo 3 códigos novos em `CodigoErro`; mudança de IT existente limitada a 2 asserções (`ServicoCriarIT`).
* F7. Texto em pt-BR num único lugar (app), sem duplicar catálogo de mensagens no backend.

## Opções consideradas

* O1. Manter como está: ADR-051 regra 2 em `/servicos`, ADR-054 só em `/pecas` (POST), campo não editável ignorado.
* O2. Contrato único do Catálogo: desserializador estrito em todo DTO de escrita, campo não editável declarado no DTO de edição e rejeitado com `@Null`, códigos de domínio para 404 e saldo, texto em pt-BR só no app.
* O3. O2 mais `mensagem` em pt-BR resolvida no backend por `MessageSource` (`messages_pt_BR.properties`).
* O4. Rejeitar todo campo desconhecido com `FAIL_ON_UNKNOWN_PROPERTIES` global.

## Resultado da decisão

Opção escolhida: **O2**, porque é a única que cumpre F1 a F5 juntos. O1 falha F1 e F3 (tipo errado em serviço sai sem campo; critério 18 não fecha). O3 cumpre F1 a F5, mas falha F7 (dois catálogos de texto, backend e `apps/mobile/src/i18n/strings.ts`, divergindo). O4 cumpre o critério 18, mas quebra F5 (o critério 27 exige ignorar `usuarioId`) e, como `UnrecognizedPropertyException` é falha de desserialização, sai como `CORPO_INVALIDO` sem campo, falhando F1.

### Regras

1. **Sem eco.** O corpo de erro nunca traz o valor enviado, o saldo atual, o nome de outro registro, nome ou e-mail de usuário. `erros[]` tem só `{campo, chave}`; `mensagem` continua fora do contrato (ADR-041) e não é exibida pelo app.
2. **Formato da chave (D10).** `<recurso>.form.<campo>.<situacao>`, com `recurso` ∈ {`servico`, `peca`, `movimentacao`}, `campo` igual ao nome do componente do DTO e `situacao` em camelCase (`obrigatorio`, `tamanho`, `invalido` ou `invalida` concordando com o campo, `naoEditavel`, `insuficiente`, `ajusteIgual`, `limite`, `duplicado`). Precisa casar com `FORMATO_CHAVE` do `GlobalExceptionHandler` (`^[a-z]+(\.[a-zA-Z]+)+$`): chave com `_` sai como `null`. Por isso a sugestão `peca.form.quantidade.nao_editavel` do registro de critérios vira `peca.form.quantidade.naoEditavel`. A API responde a chave; o texto em pt-BR fica em `apps/mobile/src/i18n/strings.ts` (F36), com teste de completude chave a chave. Isso confirma a D10 da BUSSOLA: os critérios 8 e 16 se leem como "chave i18n por campo".
3. **Tipo errado identifica o campo.** Todo DTO de escrita do Catálogo (`ServicoRequest`, DTO de edição de peça, `MovimentacaoEstoqueRequest`) usa os desserializadores estritos do ADR-054 (`TextoEstritoOuNuloDeserializer`, `DecimalEstritoOuNuloDeserializer`, `InteiroEstritoOuNuloDeserializer`) em todo componente escalar. Tipo errado vira `null` e cai no `@NotNull`/`@NotBlank` do campo: 400 `VALIDACAO_CAMPO` com campo. Booleano (`ativo`, se a F12 expuser) e enum (`tipo`) ganham desserializador do mesmo tipo (`BooleanoEstritoOuNuloDeserializer`, `EnumEstritoOuNuloDeserializer`). A migração do `ServicoRequest` entra no PR da F12; custo conhecido: as 2 asserções de `CORPO_INVALIDO` do `ServicoCriarIT` passam a esperar `VALIDACAO_CAMPO` com campo. JSON malformado (sintaxe) continua `CORPO_INVALIDO` com `erros: []`: não há campo a apontar.
4. **Campo não editável (D11, critério 18).** O DTO de edição de peça (`PecaAtualizarRequest`, F15) declara `codigo`, `quantidade`, `quantidadeEstoque` e `quantidadeInicial` como `JsonNode`, com `@Null(message = "peca.form.<campo>.naoEditavel")` e `@Schema(hidden = true)`. Presença no corpo, com qualquer valor, responde 400 `VALIDACAO_CAMPO` com o campo. Null explícito (`"codigo": null`) também responde 400: o cliente não deve mandar o campo. Suposição não verificada: o Jackson 3 entrega `NullNode` (não `null`) para `JsonNode` com null explícito. Se o IT da F15 mostrar o contrário, o plano B é um `PresencaProibidaDeserializer` que sobrescreve `getNullValue` para devolver um marcador não nulo. Esses componentes nunca chegam ao mapper. A mesma técnica vale para qualquer campo que uma feature futura queira bloquear na edição.
5. **Campo desconhecido é ignorado (critério 27).** Fora da lista da regra 4, campo que o DTO não declara é ignorado (regra 6 do ADR-054, regra 7 do ADR-050). `usuarioId`, `saldoAnterior`, `saldoPosterior`, `dataMovimento` e `id` no corpo da movimentação não chegam à entidade; o autor vem do `sub` do JWT.
6. **Enum estrito (critério 25).** `tipo` aceita só a string exata `ENTRADA`, `SAIDA` ou `AJUSTE`. Número (ordinal), minúscula, string desconhecida, objeto e lista viram `null` pelo `EnumEstritoOuNuloDeserializer` e caem em `@NotNull(message = "movimentacao.form.tipo.obrigatorio")`. Ausente usa a mesma chave: o app pede "selecione o tipo" nos dois casos, e uma chave só evita ramo no front.
7. **Saldo insuficiente (critérios 22 e 26).** SAIDA com `quantidade` maior que o saldo responde **400** com `codigo: ESTOQUE_INSUFICIENTE`, `erros: [{campo: "quantidade", chave: "movimentacao.form.quantidade.insuficiente"}]`, sem o saldo no corpo. 400, e não 409, porque o pedido é inválido diante do saldo lido sob lock: repetir a mesma requisição dá o mesmo resultado, ao contrário de um conflito de concorrência. A exceção não herda de `ConflitoException`; o caminho mais simples é `CampoInvalidoException` carregar o `CodigoErro` (padrão `VALIDACAO_CAMPO`) e `EstoqueInsuficienteException` estendê-la com `ESTOQUE_INSUFICIENTE`. A checagem roda depois do `SELECT ... FOR UPDATE` do ADR-047: entre duas saídas concorrentes, a que chega segunda lê o saldo já baixado e recebe 400, não 409. `GRAVACAO_SIMULTANEA` (409) fica só para timeout de lock (3 s) e deadlock (ADR-027).
8. **404 de domínio (critério 19).** `GET/PUT /servicos/{id}` inexistente: `SERVICO_NAO_ENCONTRADO`; `PUT /pecas/{id}`, `POST` e `GET /pecas/{id}/movimentacoes` com peça inexistente: `PECA_NAO_ENCONTRADA`. O service nunca lança exceção mapeada para `RECURSO_NAO_ENCONTRADO`, que fica reservado ao 404 de rota (`NoResourceFoundException`, `GlobalExceptionHandler:248`). Ordem: o Bean Validation do `@Valid` roda antes do service, então corpo inválido com id inexistente responde 400, não 404.
9. **Códigos novos.** Exatamente 3: `SERVICO_NAO_ENCONTRADO` (F12), `PECA_NAO_ENCONTRADA` (F15, ou F16 se vier antes) e `ESTOQUE_INSUFICIENTE` (F16). Conferido em 2026-12-22: os 3 já estão em `CodigoErro` (working tree). Cada um sai no PR da feature que o emite, com a linha no `CodigoErroTest` e em `docs/api/erros.md`. Nenhum outro código para o Catálogo sem ADR novo.
11. **Regras de quantidade julgadas no service.** Dependem do tipo ou do saldo e saem como 400 `VALIDACAO_CAMPO` no campo `quantidade`, pela `CampoInvalidoException`: zero ou negativa em ENTRADA/SAIDA e negativa em AJUSTE (`movimentacao.form.quantidade.invalida`), ENTRADA que estouraria o `INT` da coluna (`movimentacao.form.quantidade.limite`) e AJUSTE com contagem igual ao saldo, isto é delta zero (`movimentacao.form.quantidade.ajusteIgual`). Proibir o delta zero é o comportamento do código hoje; a confirmação de produto é da BUSSOLA (dúvida aberta "delta zero no AJUSTE"). Se ela decidir aceitar, a regra sai do service e este ADR, ainda proposto, é corrigido.
10. **springdoc.** Cada operação de escrita do Catálogo declara 400, 401, 404 (as de `{id}`) e 409 (as que gravam), com o schema `ErrorResponse`.

### Contrato de erro do Catálogo

| Situação | Status | `codigo` | `erros` |
|---|---|---|---|
| campo ausente, vazio, tamanho, faixa, casas decimais | 400 | `VALIDACAO_CAMPO` | 1 item por campo, menor chave quando há mais de uma violação no mesmo campo |
| tipo JSON errado num campo (texto em número, objeto, lista) | 400 | `VALIDACAO_CAMPO` | o campo, com a chave de obrigatório ou inválido |
| `tipo` ausente ou fora de ENTRADA, SAIDA, AJUSTE | 400 | `VALIDACAO_CAMPO` | `tipo` / `movimentacao.form.tipo.obrigatorio` |
| quantidade fora da regra do tipo, acima do limite ou AJUSTE igual ao saldo | 400 | `VALIDACAO_CAMPO` | `quantidade` / `movimentacao.form.quantidade.invalida`, `.limite` ou `.ajusteIgual` |
| campo não editável presente no PUT de peça | 400 | `VALIDACAO_CAMPO` | o campo / `peca.form.<campo>.naoEditavel` |
| campo desconhecido | ignorado | — | — |
| JSON malformado ou corpo ausente | 400 | `CORPO_INVALIDO` | `[]` |
| `page`/`size` fora da faixa (ADR-040) | 400 | `PARAMETRO_INVALIDO` | `[]` |
| SAIDA maior que o saldo | 400 | `ESTOQUE_INSUFICIENTE` | `quantidade` / `movimentacao.form.quantidade.insuficiente` |
| serviço inexistente | 404 | `SERVICO_NAO_ENCONTRADO` | `[]` |
| peça inexistente | 404 | `PECA_NAO_ENCONTRADA` | `[]` |
| rota inexistente | 404 | `RECURSO_NAO_ENCONTRADO` | `[]` |
| nome de serviço ou código de peça duplicado | 409 | `SERVICO_NOME_DUPLICADO` / `PECA_CODIGO_DUPLICADO` | `nome` / `servico.form.nome.duplicado` ou `codigo` / `peca.form.codigo.duplicado` (ADR-051; critério 15 pede o campo) |
| timeout de lock ou deadlock | 409 | `GRAVACAO_SIMULTANEA` | `[]` |
| sem token ou token inválido | 401 | `NAO_AUTENTICADO` | `[]` |

### Chaves por campo

| Recurso | Campo | Chaves |
|---|---|---|
| servico | `nome` | `servico.form.nome.obrigatorio`, `servico.form.nome.tamanho` (existem) |
| servico | `valorPadraoMaoObra` | `servico.form.valorPadraoMaoObra.invalido` (existe) |
| servico | `tempoEstimadoHoras` | `servico.form.tempoEstimadoHoras.invalido` (existe) |
| servico | `ativo` (só se a F12 expuser na edição) | `servico.form.ativo.obrigatorio` |
| peca | `nome`, `codigo`, `custo`, `precoVenda`, `quantidadeInicial`, `estoqueMinimo` | as do `PecaRequest` (F14), sem mudança |
| peca (edição) | `codigo`, `quantidade`, `quantidadeEstoque`, `quantidadeInicial` | `peca.form.<campo>.naoEditavel` |
| servico | `nome` (409) | `servico.form.nome.duplicado` (existe) |
| peca | `codigo` (409) | `peca.form.codigo.duplicado` (existe) |
| movimentacao | `tipo` | `movimentacao.form.tipo.obrigatorio` (ausente ou fora do enum) |
| movimentacao | `quantidade` | `movimentacao.form.quantidade.invalida` (ausente, tipo JSON errado, decimal; zero ou negativa em ENTRADA/SAIDA; negativa em AJUSTE), `movimentacao.form.quantidade.limite`, `movimentacao.form.quantidade.ajusteIgual`, `movimentacao.form.quantidade.insuficiente` |
| movimentacao | `motivo` | `movimentacao.form.motivo.obrigatorio`, `movimentacao.form.motivo.tamanho` |

A regra de quantidade por tipo depende de `tipo` e do saldo, então é julgada no service (regra 11) e reportada no campo `quantidade`, para o app marcar o campo certo.

### Divergências entre código e ADR (conferidas em 2026-12-22, working tree de `feat/f14-saldos-movimentacao-estoque`)

| # | Ponto | Código hoje (onde) | ADR | Dono e prova |
|---|---|---|---|---|
| DC1 | Saldo insuficiente | 409, porque `EstoqueInsuficienteException` estende `ConflitoException` (`exception/EstoqueInsuficienteException.java:7`); o IT espera 409 (`MovimentacaoEstoqueIT.java:124-128`) | 400 (regra 7), como pedem os critérios 22 e 26 e a revisão de 22/12 | ESPRESSO: trocar a herança e o IT; IT do critério 26 com uma 201 e uma 400 |
| DC2 | `tipo` fora do enum | 400 `CORPO_INVALIDO` sem campo; `tipo` sem desserializador estrito (`dto/MovimentacaoEstoqueRequest.java:18-19`); o IT espera `CORPO_INVALIDO` (`MovimentacaoEstoqueIT.java:257-259`) | 400 `VALIDACAO_CAMPO` com `tipo` (regra 6), como pede o critério 25 | ESPRESSO: `EnumEstritoOuNuloDeserializer`; IT com `"TRANSFERENCIA"`, `"saida"`, `0`, `{}` e `[]` |
| DC3 | Campo não editável no PUT de peça | `codigo` e `quantidade` ignorados; o record não os declara (`dto/PecaAtualizarRequest.java:15-21`) | 400 com `peca.form.<campo>.naoEditavel` (regra 4), critério 18 | ESPRESSO (F15): os 4 componentes `JsonNode` com `@Null`; IT com valor e com `null` explícito, registrando se o Jackson 3 entrega `NullNode` |
| DC4 | Chaves | `tipo.obrigatorio`, `quantidade.invalida`, `quantidade.insuficiente`, `ajusteIgual`, `limite` | ajustado nesta rodada para as chaves do código | nenhum: o ADR seguiu o código |

### Fluxo

```mermaid
flowchart TD
  A[Requisição de escrita] --> B{JSON bem formado?}
  B -- não --> C[400 CORPO_INVALIDO, erros vazio]
  B -- sim --> D[Desserializadores estritos: tipo errado vira null]
  D --> E{Bean Validation}
  E -- violação --> F[400 VALIDACAO_CAMPO, campo e chave]
  E -- ok --> G{Recurso existe?}
  G -- não --> H[404 SERVICO_NAO_ENCONTRADO ou PECA_NAO_ENCONTRADA]
  G -- sim --> I[SELECT FOR UPDATE na peça, ADR-047]
  I -- timeout ou deadlock --> J[409 GRAVACAO_SIMULTANEA]
  I -- lock obtido --> K{Saldo suficiente?}
  K -- não --> L[400 ESTOQUE_INSUFICIENTE, campo quantidade]
  K -- sim --> M[Grava e responde 201 ou 200]
```

### Consequências

* Bom, porque o app marca o campo certo em todo 400 de entrada do Catálogo, com um único caminho de tratamento (`erros[].campo` → `strings.ts[chave]`).
* Bom, porque o critério 18 fecha sem quebrar o 27: só os campos listados na regra 4 são bloqueados; o resto continua ignorado.
* Bom, porque o critério 19 vira asserção de `codigo` (`PECA_NAO_ENCONTRADA` ≠ `RECURSO_NAO_ENCONTRADO`), sem depender do texto da `mensagem`.
* Bom, porque a corrida do critério 26 tem resposta determinística: a perdedora recebe 400 `ESTOQUE_INSUFICIENTE`, e 409 fica só para falha de lock.
* Ruim, porque o PR da F12 muda 2 asserções do `ServicoCriarIT` (`CORPO_INVALIDO` → `VALIDACAO_CAMPO`) e precisa de nota no changelog: um cliente que tratava tipo errado em `/servicos` por `CORPO_INVALIDO` passa a receber outro código. Hoje o único cliente é o app, que ainda não tem tela de serviço (F36).
* Ruim, porque o DTO de edição de peça carrega 4 componentes `JsonNode` que não são dados de negócio; o `@Schema(hidden = true)` os tira da documentação, mas quem lê o record precisa do comentário que aponta para este ADR.
* Ruim, porque Catálogo (estrito, com campo) e Clientes/Veículos (ADR-051, regra 2, sem campo) seguem regras diferentes para tipo errado até a F11/F12 de cliente e veículo pedirem a migração (ADR-054, regra 7).
* Neutro, porque o `codigo` do 404 de rota não muda; só deixa de ser usado para recurso de domínio no Catálogo.

### Modelo de ameaças (STRIDE) das escritas do Catálogo

| Ameaça | Vetor | Mitigação | Prova |
|---|---|---|---|
| Spoofing | `usuarioId` de outra pessoa no corpo da movimentação | campo não declarado, ignorado; autor só do `sub` do JWT | IT do critério 27 |
| Tampering | `quantidade`/`quantidadeEstoque` no PUT de peça para pular o histórico | regra 4: 400 com campo, nada gravado | IT do critério 18 com contagem e saldo antes e depois |
| Tampering | ordinal ou minúscula em `tipo` para cair num tipo inesperado | regra 6: só string exata | IT do critério 25 com `0`, `"saida"`, `"TRANSFERENCIA"` |
| Repudiation | movimentação sem autor | `usuario_id NOT NULL` + `sub` (ADR-050/053) | IT do critério 20 |
| Information disclosure | saldo atual ou nome de outro registro no corpo de 400/409 | regra 1: sem eco | asserção de que o corpo não contém o valor enviado nem o saldo |
| Information disclosure | e-mail do usuário no histórico ou no log | histórico traz usuário só como `{id, nome}` (ADR-040, pendente da D5); log mascarado (critério 29) | IT do critério 28 e linha de log do 29 |
| Denial of service | `size` alto na listagem do histórico | `size` máximo 100 (ADR-040) | P4 do ADR-040 |
| Denial of service | rajada de movimentações segurando lock | espera de lock de 3 s, 409 sem retry (ADR-047/027) | IT do critério 26 |
| Elevation of privilege | `FUNCIONARIO` editando catálogo | fora de escopo: todo autenticado acessa tudo (CLAUDE.md, Segurança) | risco aceito, registrado abaixo |

Dado pessoal: nenhum entra pelas escritas de serviço e peça. A movimentação liga `usuario_id` (titular: funcionário; base legal: execução de contrato e legítimo interesse de auditoria de estoque; retenção: a do `usuarios`, enquanto houver vínculo e anonimização em até 90 dias após o desligamento, V1). O que o histórico mostra do usuário desligado depende da D5, aberta.

### Risco residual

* A suposição da regra 4 (Jackson 3 entrega `NullNode` para null explícito em `JsonNode`) não foi verificada; o IT da F15 a prova ou aciona o plano B.
* Sem distinção de perfil, qualquer autenticado edita catálogo e ajusta estoque; o histórico com autor é o único controle.
* Lista de campos não editáveis é mantida à mão: campo novo da entidade que não deve ser editado precisa entrar na regra 4 no mesmo PR.
* Até a F36, nenhum cliente exibe o texto; a completude de `strings.ts` só é testada quando a tela existir.

### Confirmação

* IT por feature, um caso por linha do "Contrato de erro do Catálogo" que a feature emite, conferindo `status`, `codigo`, `erros[].campo` e `erros[].chave`; nas escritas, contagem de linhas e saldo antes e depois.
* Teste do `GlobalExceptionHandler`: chave fora de `FORMATO_CHAVE` sai `null` (já existe); `ESTOQUE_INSUFICIENTE` sai com `campo` preenchido.
* `CodigoErroTest` cobre os 3 códigos novos, cada um no PR que o cria.
* Teste de reflexão (ArchUnit ou JUnit simples) sobre os DTOs de escrita do pacote `dto` usados por `ServicoController` e `PecaController`: todo componente escalar tem `@JsonDeserialize` com um dos desserializadores estritos, e toda `message` de constraint casa com `FORMATO_CHAVE`.
* Revisão do CRIVO com `git grep -n "RECURSO_NAO_ENCONTRADO" apps/api/src/main/java/br/com/mecanicasaojorge/api/service` vazio e `git grep -n "nao_editavel\|estoque_insuficiente" apps/api` vazio.

## Prós e contras das opções

### O1. Manter como está

* Bom, porque custo zero agora e nenhum IT existente muda.
* Neutro, porque o `POST /pecas` já identifica o campo (ADR-054).
* Ruim, porque tipo errado em `/servicos` sai sem campo (F1) e o critério 25 não fecha na F16 sem decisão nova.
* Ruim, porque o critério 18 não fecha: `quantidade`/`codigo` no PUT seriam ignorados em silêncio, o que a revisão de 22/12 recusou.
* Ruim, porque o critério 19 não fecha: 404 de peça e de rota teriam o mesmo `codigo`.

### O2. Contrato único do Catálogo (escolhida)

* Bom, porque cumpre F1 a F5 e F7 com uma regra por situação.
* Bom, porque usa só peças que já existem no código (desserializadores do ADR-054, `@Null`, `JsonNode`), sem dependência nova (F6).
* Neutro, porque acrescenta 2 desserializadores (booleano e enum) do mesmo molde dos 3 existentes.
* Ruim, porque muda 2 asserções do `ServicoCriarIT` e o código de resposta do tipo errado em `/servicos`.
* Ruim, porque a lista de campos não editáveis é manual e depende de uma suposição do Jackson 3 ainda não provada.

### O3. O2 mais `mensagem` em pt-BR pelo `MessageSource`

* Bom, porque cliente sem catálogo próprio (Swagger, `curl`) lê texto em português.
* Neutro, porque o Spring já resolve `{chave}` via `ValidationMessages.properties`.
* Ruim, porque cria um segundo catálogo de texto que diverge do `strings.ts` do app sem teste que pegue (F7).
* Ruim, porque `mensagem` passa a ser lida por alguém e vira contrato de fato, contra o ADR-041.

### O4. `FAIL_ON_UNKNOWN_PROPERTIES` global

* Bom, porque qualquer campo não previsto responde 400, sem lista manual.
* Ruim, porque quebra o critério 27 (F5): `usuarioId` no corpo passaria a ser 400, não ignorado.
* Ruim, porque a falha é de desserialização: sai `CORPO_INVALIDO` sem campo, a não ser que o handler extraia o nome da `UnrecognizedPropertyException` (mais um caminho de erro a manter) (F1).
* Ruim, porque vale para toda a API: Clientes, Veículos e Auth mudam de comportamento sem pedido.

## Mais informações

* Registro de critérios da F05a: `docs/product/F05a-criterios-redistribuidos.md` (D10, D11, critérios 8, 16, 18, 19, 22, 25, 26, 27).
* Pendências: aceite pela pessoa deste ADR e dos ADR-023, 040, 051 e 054, dos quais ele depende; aceite do ADR-047 antes da F16 (critério 26); D5 (LGPD, usuário desligado no histórico) antes do critério 28; `docs/api/erros.md` atualizado pelo PERGAMINHO a cada código novo.
* Revisitar quando: Clientes e Veículos pedirem campo no 400 de tipo errado (estender as regras 3 e 6 a eles com ADR novo); a API ganhar um segundo cliente sem `strings.ts` (reavaliar O3); a distinção de perfil entrar (STRIDE, Elevation of privilege).
