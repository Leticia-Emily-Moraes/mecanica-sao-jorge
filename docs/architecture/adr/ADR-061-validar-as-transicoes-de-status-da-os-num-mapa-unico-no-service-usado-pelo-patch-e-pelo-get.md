---
status: proposto
date: 2026-12-24
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: []
informed: [REGENTE, BUSSOLA, PRUMO, ESPRESSO, CRIVO, VIGIA, ORLA]
---

# Validar as transições de status da OS num mapa único no service, usado pelo PATCH e pelo GET

Histórico de status:

* 2026-12-24: proposto (F20, CARTOGRAFO). VIGIA ainda não revisou.
* 2026-12-24: revisto, ainda proposto, depois da revisão humana das 10:02. Mudaram as regras 6 e 10, a tabela de erros, o risco residual 3 e a Confirmação. A matriz não mudou.

Vínculos: F20 (F06d; US-OS-21 a 26, US-OS-STS-01 a 10). Par do ADR-062 (efeito do cancelamento no estoque). Bloqueia a F21 (parcelas ao finalizar) e a tela de status. Usa sem mudar: ADR-006 (enum como texto), ADR-041 (`codigo` do erro), ADR-054 (desserializador estrito), ADR-059 (detalhe como resposta) e ADR-060 (lock da OS).

## Contexto e problema

A F19 deixou o enum `StatusOS` com os sete valores, mas nenhuma rota muda o status: toda OS fica em `ABERTA`. A F20 cria a mudança de status e a consulta "para onde esta OS pode ir". Se as duas rotas tiverem regras próprias, a tela oferece opção que a API recusa. Além disso, os documentos do repositório discordam sobre cancelar uma OS `FINALIZADA`. Onde fica a regra, qual é a matriz completa e o que os critérios não definem?

Conferido no código em 2026-12-24 (HEAD `00375b1`):

* `entity.StatusOS` tem os sete valores e `permiteAlteracao()`. Não há mapa de transições.
* `ordens_servico.status` é `VARCHAR(20) NOT NULL`, sem `ENUM` nem `CHECK` (V2). O maior nome, `AGUARDANDO_PECA`, tem 15 caracteres. **A F20 não precisa de migration.**
* `OrdemServicoRepository.buscarParaAtualizar` já existe (lock da OS, ADR-060).
* Não existe `MessageSource` nem `messages.properties` na API.

## Fatores de decisão

* F1. `PATCH` e `GET` respondem igual nos 49 pares (US-OS-26, STS-10): 0 divergência.
* F2. Origem conferida sobre o valor que será trocado: 0 transição aceita a partir de status já superado por outra requisição.
* F3. Regra só na camada Service, como mandam o CLAUDE.md e o card.
* F4. Mudar a matriz custa 1 arquivo de produção e 1 de teste.
* F5. Custo: 0 migrations e 0 dependências novas.
* F6. O corpo do `PATCH` ganha campo opcional na F21 sem quebrar quem já usa.

## Opções consideradas

* A. Mapa imutável por status de origem numa classe única do pacote `service`.
* B. Transições dentro do enum `StatusOS` (`entity`), ao lado de `permiteAlteracao()`.
* C. Tabela de transições no banco.
* D. Biblioteca de máquina de estados (Spring Statemachine).
* E. Manter como está: sem rota de status, com `UPDATE` manual no banco.

## Resultado da decisão

Opção escolhida: "A", porque atende F1 a F6.

* B atende F1, F2, F4, F5 e F6 e é a alternativa mais próxima. Falha F3: o card pede o mapa no service, e o CLAUDE.md põe a validação de transição ali.
* C falha F4 e F5: migration, entidade, carga inicial e a chance de o banco e o teste divergirem.
* D falha F5 e traz configuração, contexto e persistência próprios para 11 transições sem hierarquia.
* E não entrega a feature.

### Matriz completa (49 pares)

Linha é a origem, coluna é o destino. **S** = aceita (11). `=` = mesmo status, recusada (7). `n` = recusada (31).

| De / Para | ABERTA | EM_ANALISE | AGUARDANDO_PECA | EM_ANDAMENTO | FINALIZADA | ENTREGUE | CANCELADA |
|---|---|---|---|---|---|---|---|
| **ABERTA** | = | **S** | n | n | n | n | **S** |
| **EM_ANALISE** | n | = | **S** | **S** | n | n | **S** |
| **AGUARDANDO_PECA** | n | n | = | **S** | n | n | **S** |
| **EM_ANDAMENTO** | n | n | **S** | = | **S** | n | **S** |
| **FINALIZADA** | n | n | n | n | = | **S** | n |
| **ENTREGUE** | n | n | n | n | n | = | n |
| **CANCELADA** | n | n | n | n | n | n | = |

```mermaid
stateDiagram-v2
    [*] --> ABERTA: F18
    ABERTA --> EM_ANALISE
    EM_ANALISE --> AGUARDANDO_PECA
    EM_ANALISE --> EM_ANDAMENTO
    AGUARDANDO_PECA --> EM_ANDAMENTO
    EM_ANDAMENTO --> AGUARDANDO_PECA
    EM_ANDAMENTO --> FINALIZADA
    FINALIZADA --> ENTREGUE
    ABERTA --> CANCELADA
    EM_ANALISE --> CANCELADA
    AGUARDANDO_PECA --> CANCELADA
    EM_ANDAMENTO --> CANCELADA
    ENTREGUE --> [*]
    CANCELADA --> [*]
```

### Regras normativas

1. **Mapa único.** `service.TransicoesStatusOS` guarda o mapa imutável (`EnumMap`), com uma entrada para cada um dos sete status e conjunto vazio em `ENTREGUE` e `CANCELADA`. Expõe `permitidas(origem)` e `permite(origem, destino)`. `PATCH` e `GET` só consultam essa classe. Nenhum outro ponto compara status para decidir transição.
2. **Mesmo status é recusado.** Ele não aparece no mapa, então cai na regra geral com 422. Não há tratamento de "já está assim".
3. **Ligação com a edição de itens.** Nos sete status, `permiteAlteracao()` é igual a `permite(status, CANCELADA)`. A F20 fixa isso num teste: se alguém liberar o cancelamento de `FINALIZADA`, o teste cai e obriga a decidir itens, parcelas e peças juntos.
4. **PATCH.** `PATCH /api/v1/ordens-servico/{id}/status`, `application/json`, corpo com o campo `status`. Responde 200 com `OrdemServicoDetalheResponse`, como as outras escritas da OS (ADR-059, regra 3).
5. **Corpo extensível.** `TransicaoStatusRequest` é um objeto com o campo `status`. Campo desconhecido é ignorado, como no resto da API. A F21 acrescenta campos opcionais sem mudar este contrato.
6. **Leitura estrita do `status`.** `@NotNull` mais um desserializador próprio, no molde de `TipoMovimentacaoEstritoOuNuloDeserializer`: só aceita texto igual, com a mesma caixa, a um nome do enum. `PAGO`, `em_analise`, número, objeto e `null` viram nulo e dão 400 `VALIDACAO_CAMPO` com `erros[].campo` igual a `status`. Isso também impede que um número seja lido como posição do enum.
   * **Corpo ausente** (zero byte ou o literal JSON `null`) recebe o mesmo 400. O controller lê o corpo como opcional (`required = false`) e o service, antes de qualquer consulta, lança `CampoInvalidoException` com o campo `status` e a chave `TransicaoStatusRequest.STATUS_INVALIDO`, que o handler já converte. O OpenAPI continua mostrando o corpo como obrigatório. JSON malformado, inclusive só espaços, segue como `CORPO_INVALIDO`.
7. **GET.** `GET /api/v1/ordens-servico/{id}/transicoes` responde 200 com um array JSON de textos, na ordem de declaração do enum. Para `EM_ANALISE`: `AGUARDANDO_PECA`, `EM_ANDAMENTO`, `CANCELADA`. Status final devolve array vazio. O card não fixa o formato: escolhi o array por ser a leitura direta de "lista de status". O custo é que acrescentar rótulo ou motivo por item, no futuro, quebra o contrato.
8. **Transação.** O `PATCH` abre `@Transactional` no service e começa por `buscarParaAtualizar` (ADR-060, regra 2). A origem é o status lido sob esse lock. O `GET` usa `readOnly = true`, sem lock: a resposta é orientação para a tela, e quem decide é o `PATCH`.
9. **Transição comum só grava `status`.** Itens, valores, desconto, totais e estoque ficam iguais. Só `CANCELADA` tem efeito extra, no ADR-062.
10. **Log.** Uma linha por transição, aceita ou recusada: `ordens-servico.status ordemId= origem= destino= resultado=`, com `ACEITA` ou `RECUSADA`. O card limita a linha a esses quatro campos, por isso ela **não** leva `usuarioId`, ao contrário das linhas da F19 (risco residual 1).
    * **`ACEITA` só sai depois do commit**, num `afterCommit` de `TransactionSynchronization` registrado pelo próprio service, com id e status já copiados. Transação desfeita não gera `ACEITA` nem um terceiro resultado: o 500 já é logado pelo handler, e o 409 segue sem log, como no resto da API.
    * `RECUSADA` é logada antes de lançar a exceção, porque continua verdadeira com o rollback.

### Erros

| HTTP | `codigo` | Mensagem | Quando |
|---|---|---|---|
| 400 | `VALIDACAO_CAMPO` | `erros[].campo` = `status` e `erros[].chave` = `os.form.status.invalido` | corpo de zero byte ou `null`; `status` ausente, nulo ou fora do enum |
| 400 | `CORPO_INVALIDO` | a do handler, `erros` vazio | JSON malformado ou só espaços |
| 400 | `PARAMETRO_INVALIDO` | a do handler | `id` não numérico, zero ou negativo |
| 401 | `NAO_AUTENTICADO` | a do entry point | antes do controller; nada é lido nem gravado |
| 404 | `ORDEM_SERVICO_NAO_ENCONTRADA` | a que já existe | OS inexistente, no `PATCH` e no `GET` |
| 409 | `GRAVACAO_SIMULTANEA` | a do handler | espera de lock acima de 3 s ou deadlock (ADR-027) |
| 422 | `OS_TRANSICAO_INVALIDA` (novo) | Transição de status inválida | par recusado na matriz |

Ordem das checagens: 401, 400, 404, 422. Corpo ausente numa OS inexistente responde 400, não 404. A exceção nova estende `AppError`, que o handler já responde com 422: o handler não muda. O código novo entra em `CodigoErro`, `CodigoErroTest` e `docs/api/erros.md`. A mensagem não cita origem nem destino.

**Chave de mensagem.** O card pede que erro e motivo venham de chave, "não de string solta". A API não tem `MessageSource`, e as mensagens da OS são texto pt-BR (ADR-059, regra 5). Mantenho o padrão: a chave estável é o `codigo`, e cada texto fica uma vez só, na exceção ou em constante nomeada. Criar `MessageSource` só para a F20 deixaria dois padrões na mesma API.

### Onde o código fica

| Pacote | Classe | Papel |
|---|---|---|
| `controller` | `OrdemServicoStatusController` (nova) | as duas rotas, sem regra |
| `dto` | `TransicaoStatusRequest`, `StatusOsEstritoOuNuloDeserializer` (novas) | regra 6 |
| `service` | `TransicoesStatusOS` (nova) | regra 1 |
| `service` | `OrdemServicoStatusService` (nova) | transação, conferência, log, chamada da devolução |
| `exception` | `TransicaoStatusInvalidaException` (nova), `CodigoErro` | 422 |

O guia da squad cita arquitetura hexagonal. O repositório organiza por camada (ADR-001), e vale o repositório.

### O que os critérios não definem

O STS-10 manda seguir a matriz, então nenhum dos 49 pares fica sem resposta na API. Mas 17 pares são recusados só porque a matriz não os lista, sem premissa nem cenário que explique o motivo. A tabela traz os que merecem decisão e as outras lacunas. Enquanto não houver resposta, vale a coluna "Vale até lá".

| # | Ponto | Vale até lá | Quem decide |
|---|---|---|---|
| T1 | `FINALIZADA` → `CANCELADA`: o card recusa; o CLAUDE.md permite ("de qualquer estado anterior a ENTREGUE") e o protótipo F28 oferece a opção. É a D3 do card | recusada (422). CLAUDE.md e F28 não foram alterados | pessoa dona do produto |
| T2 | `FINALIZADA` → `EM_ANDAMENTO` (retrabalho antes da entrega) | recusada; não há como voltar, e os itens ficam travados (409) | pessoa dona do produto |
| T3 | `CANCELADA` → qualquer (reabrir cancelada por engano) | recusada; abre-se outra OS. As peças já voltaram ao estoque | pessoa dona do produto |
| T4 | Voltar etapa: `EM_ANALISE` → `ABERTA`; `AGUARDANDO_PECA` ou `EM_ANDAMENTO` → `EM_ANALISE` ou `ABERTA` | recusadas; toque errado em "avançar" não tem desfazer | pessoa dona do produto |
| T5 | Pular o diagnóstico: `ABERTA` → `EM_ANDAMENTO` ou `AGUARDANDO_PECA` (serviço rápido, como troca de óleo) | recusadas; exige passar por `EM_ANALISE` | pessoa dona do produto |
| T6 | `EM_ANALISE` → `EM_ANDAMENTO`: aceita pelo card, ausente do desenho do CLAUDE.md e "a confirmar na F20" no F28 | aceita | confirmar no aceite deste ADR |
| T7 | Finalizar OS sem itens ou com total zero | aceita: nenhum critério impede | pessoa; afeta a F21 (parcela de zero) |
| T8 | Entregar OS com pagamento pendente | aceita: pagamento é separado do status (CLAUDE.md) | pessoa; F21 e F22 |
| T9 | Itens, desconto e total da OS cancelada | ficam gravados como estavam; relatório de faturamento precisa filtrar por status | F31 e financeiro |
| T10 | `data_fechamento`: o ADR-038 e o `overview.md` a atribuem à F20, e a retenção de 5 anos conta a partir de `ENTREGUE` ou `CANCELADA`. O card não a cita | **não é gravada** (risco residual 2); proposta no ADR-063 | pessoa e VIGIA, antes do merge |

Os outros nove dos 17 pares não trazem dúvida de negócio aparente: `ABERTA`, `EM_ANALISE`, `AGUARDANDO_PECA` e `EM_ANDAMENTO` → `ENTREGUE`; `EM_ANALISE` e `AGUARDANDO_PECA` → `FINALIZADA`; `FINALIZADA` → `ABERTA`, `EM_ANALISE` e `AGUARDANDO_PECA`.

Entre as aceitas, `EM_ANDAMENTO` → `FINALIZADA` e `FINALIZADA` → `ENTREGUE` só têm o STS-10 como cenário.

### Decisões pedidas à pessoa antes do merge

| Decisão | Recomendação | Se a resposta for a outra |
|---|---|---|
| Aceitar este ADR e o ADR-062 | aceitar os dois. O ADR-059 e o ADR-060, dos quais dependem, também estão `Proposto` | a F20 não pode ser mesclada: o código segue os dois |
| Cancelar OS `FINALIZADA` (T1, D3 do card) | manter recusada. Liberar depois só acrescenta um destino; retirar depois quebra quem já usa. O custo é que uma OS finalizada por engano só sai para `ENTREGUE` | mudam o mapa, o teste dos 49 pares e a regra 3, e a F21 define o destino das parcelas |
| Gravar `data_fechamento` (T10) | gravar agora, pelo ADR-063: a data não se recupera depois | rejeitar o ADR-063 e registrar a perda no inventário LGPD |

### Ameaças e dado pessoal

| Ameaça (STRIDE) | Vetor | Mitigação | Verificação |
|---|---|---|---|
| Spoofing | chamar sem token | rotas protegidas, 401 antes do controller | STS-07 |
| Tampering | mandar valor fora do enum, número ou objeto em `status` | regra 6 | STS-02, STS-03 |
| Tampering | duas mudanças simultâneas partindo do mesmo status | origem lida sob lock (regra 8) | IT concorrente do ADR-062 |
| Repudiation | negar ter finalizado ou entregado | só o log, sem autor | risco residual 1 |
| Information disclosure | nome, placa ou valor enviado em log ou erro | log com quatro campos; mensagem fixa | STS-09 |
| Denial of service | prender o lock da OS | espera de 3 s e 409 (ADR-047) | ITs da F19 |
| Elevation of privilege | `FUNCIONARIO` cancelar ou entregar qualquer OS | sem distinção de perfil nesta fase (CLAUDE.md) | aceito |

Dado pessoal: nenhum entra. O `PATCH` devolve ao app os dados pessoais que o detalhe da F19 já devolve. O `GET` de transições não devolve nenhum. Base legal e retenção: as da própria OS, no registro LGPD (5 anos após `ENTREGUE` ou `CANCELADA`, prazo provisório).

### Consequências

* Bom, porque a tela mostra exatamente o que a API aceita, sem regra duplicada no app.
* Bom, porque a matriz cabe numa tela e muda num lugar só.
* Bom, porque não há migration, dependência nem mudança no handler.
* Ruim, porque o mapa fica no service e `permiteAlteracao()` no enum: são dois lugares sobre status, ligados só pelo teste da regra 3.
* Ruim, porque repetir um `PATCH` cuja resposta se perdeu devolve 422, mesmo com a primeira tendo dado certo. O app precisa reler o detalhe antes de mostrar erro.
* Ruim, porque o `PATCH` não leva o status que a pessoa via na tela: se outra pessoa mudou a OS, a mudança vale desde que seja permitida a partir do status atual.

### Risco residual

1. **Transição sem autor.** Só o cancelamento com peças guarda quem fez, na movimentação. As demais ficam numa linha de log sem usuário, e o histórico está fora do escopo (D1). Recomendo a feature de histórico: uma tabela, uma migration e uma linha por transição.
2. **Data de encerramento perdida.** Sem `data_fechamento`, a API não sabe quando a OS foi entregue ou cancelada, e o prazo de retenção não pode ser calculado. O dado **não se recupera depois**. Está fora do card; a proposta pronta para aceite é o ADR-063.
3. **Linha `ACEITA` perdida.** Se o processo cair entre o commit e o log, a mudança vale e não deixa linha. O log é apoio; a fonte da verdade é o banco.

### Confirmação

* Teste unitário parametrizado de `TransicoesStatusOS` com os 49 pares, com a matriz escrita **no teste**, sem ler o mapa de produção: 11 aceitos e 38 recusados.
* Teste unitário da regra 3 nos sete status.
* IT (Testcontainers, MySQL 8.4) por API: para cada status, o conjunto do `GET` é igual ao conjunto de destinos que o `PATCH` aceita.
* IT de `PAGO`, `em_analise`, número, nulo e objeto vazio: 400 com `erros[].campo` = `status` e status igual no banco.
* IT de corpo de zero byte e de `null`: 400 `VALIDACAO_CAMPO` com `erros[0].campo` = `status` e status igual no banco. JSON malformado continua `CORPO_INVALIDO`.
* IT de token expirado, assinado com a chave certa e de usuário ativo, no `PATCH` e no `GET`: 401 e status igual no banco. Um token igual, dentro da validade, responde 200, para provar que a causa do 401 é o prazo.
* IT de log: linha aceita e linha recusada com os quatro campos e sem nome, telefone, CPF nem placa.
* IT de log com falha **depois** de gravadas as movimentações: `CHECK` temporário em `ordens_servico` que recusa `CANCELADA`. Resposta 500, status e saldo iguais, nenhuma linha `resultado=ACEITA`. O teste precisa falhar no código anterior à regra 10. A falha na segunda movimentação não serve de prova: ela ocorre antes do ponto em que o log era escrito (executado em 2026-12-24: a linha já não aparecia).
* Revisão de PR: fora da criação (F18), só `OrdemServicoStatusService` grava o status da OS.

## Prós e contras das opções

### A. Mapa no service

* Bom, porque cumpre F1 a F6 com uma classe pequena e testável sem Spring.
* Neutro, porque a F21 usa o mesmo service para gerar parcelas ao finalizar.
* Ruim, porque nada no compilador obriga outro service a passar pelo mapa. A Confirmação depende de revisão.

### B. Transições no enum

* Bom, porque a regra fica junto do tipo e de `permiteAlteracao()`.
* Neutro, porque o teste dos 49 pares seria o mesmo.
* Ruim, porque põe regra de negócio no pacote `entity`, contra o card e o CLAUDE.md. Custo do descarte: um arquivo a mais e o teste da regra 3.

### C. Tabela no banco

* Bom, porque muda a matriz sem publicar versão.
* Neutro, porque uma consulta a mais por requisição não pesa neste volume.
* Ruim, porque exige migration, entidade e carga, e um `UPDATE` manual muda regra de negócio sem teste. Custo do descarte: mudar a matriz exige publicar versão.

### D. Spring Statemachine

* Bom, porque traz ações por transição e guardas prontas.
* Neutro, porque é biblioteca do ecossistema Spring. A compatibilidade com o Boot 4.1.2 não foi verificada.
* Ruim, porque é dependência nova para 11 transições. Custo do descarte: efeitos por transição (devolução, parcelas) ficam em código próprio.

### E. Manter como está

* Bom, porque não custa nada agora.
* Neutro, porque a F19 continua funcionando com OS em `ABERTA`.
* Ruim, porque a OS nunca avança, e a F21 e o financeiro ficam bloqueados.

## Mais informações

* Pendências: aceite da pessoa; respostas de T1 a T5 e T10; revisão do VIGIA. Se T1 for confirmada como recusada, ajustar o CLAUDE.md (fluxo e lista do enum, que ainda cita dois valores) e a tabela D2 do `docs/product/F28-prototipo-os.md`.
* Alternativas ao `afterCommit` (regra 10): `@TransactionalEventListener` faz o mesmo com um evento e uma classe a mais; logar no controller exigiria devolver o status de origem para uma camada que não deve conhecê-lo.
* O protótipo F28 (D10) registra que detalhe e status não têm feature de front visível. O PRUMO precisa apontar a dona.
* Revisitar se T1, T2 ou T3 mudarem, se surgir permissão por perfil ou se a oficina pedir histórico.
* ADRs relacionados: [ADR-006](ADR-006-persistir-enum-de-dominio-como-string.md), [ADR-041](ADR-041-acrescentar-codigo-estavel-ao-corpo-de-erro-com-catalogo-fechado-em-codigoerro.md), [ADR-054](ADR-054-identificar-o-campo-no-400-de-tipo-errado-da-criacao-de-peca-com-desserializador-estrito-que-devolve-nulo.md), [ADR-059](ADR-059-fixar-o-contrato-de-detalhe-itens-e-desconto-da-os-com-valor-congelado-do-catalogo.md), [ADR-060](ADR-060-serializar-as-escritas-da-os-com-lock-na-os-antes-da-peca-e-recalcular-o-total-na-mesma-transacao.md) e [ADR-062](ADR-062-devolver-as-pecas-no-cancelamento-da-os-com-um-ajuste-por-peca-na-mesma-transacao-sob-o-lock-da-os.md).
