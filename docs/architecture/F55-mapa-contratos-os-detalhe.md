# F55: mapa de contratos do detalhe da OS

- Autor: CARTOGRAFO (etapa 1 de 4). Data: 2026-12-24, conferido de novo após a revisão humana do mesmo dia.
- Base: `8ca0f71` mais as alterações locais da branch. O backend é o da `origin/main` (`fbd927a`), sem alteração.
- Itens, desconto e status: código lido e testes do backend executados contra MySQL 8.4 (seção 10). Parcelas: só leitura do ramo da F21.
- Pendência: nos arquivos, os ADR-056 e 059 a 063 estão com `status: proposto`, e a regra da casa pede ADR aceito antes da implementação.
- Decisões aplicadas: ADR-059 (detalhe, itens, desconto), ADR-060 (lock e total), ADR-061 (transições), ADR-062 (devolução de peças), ADR-030 (serviço e hooks), ADR-029 (rota só com id), ADR-015 (rota, tela, estilo). Sem ADR novo (seção 7).

## 1. Situação

Detalhe, itens, desconto e status (F19, F20) estão na `main` e podem ser consumidos. Parcelas (F21) estão bloqueadas.

| # | Bloqueio | Critérios | Quem resolve |
|---|---|---|---|
| B1 | A F21 não está na `main`. A PR #104 entrou no ramo da F20 depois de a F20 já ter sido mesclada (PR #102). O código, a V16 e o contrato só existem em `origin/feat/f21-f06e-geracao-de-parcelas-da-os`. O `git merge-tree` com esta branch não acusou conflito | 21, 22, 23 | Quem administra o repositório: nova PR do ramo da F21 para a `main` |
| B2 | Não há leitura de parcelas: nem `GET`, nem campo no detalhe. Depois de sair da tela, o app não sabe se a OS tem parcelas nem quais são | 1, 21, 22 | Backend |
| B3 | A resposta da F21 não traz `status` da parcela; o contrato o atribui à F07 | 21 | Backend (F07) |
| B4 | O critério 21 e o frame P2 pedem "primeiro vencimento" (data). A API recebe `periodicidade` e `diaVencimento`, sem data | 21, 23 | Pessoa dona do produto |

Proposta para B2 e B3, a validar com o backend: `GET /ordens-servico/{id}/parcelas` devolvendo `[{numero,totalParcelas,valorPrevisto,dataVencimento,status}]`, vazia se não houver, com `status` calculado na leitura.
Para B4, a saída mais barata é a tela pedir periodicidade e dia; aceitar data exige mudar DTO, cálculo e testes da F21.

Não contornar no app: guardar parcelas em memória ou usar o 409 `OS_PARCELAS_JA_GERADAS` para descobrir que elas existem mostraria uma ação que o critério 22 manda esconder.

### Respostas às dúvidas 1 a 3

| Dúvida | Resposta | Prova |
|---|---|---|
| 1. De onde vêm as opções de status | De `GET /ordens-servico/{id}/transicoes`, a mesma regra que o `PATCH /status` aplica. A API não informa se a OS é editável (seção 7) | `OrdemServicoStatusIT` |
| 2. Em quais status a edição é bloqueada | `FINALIZADA`, `ENTREGUE` e `CANCELADA`: incluir, remover e descontar respondem 409 `OS_STATUS_NAO_EDITAVEL` e nada é gravado | `OrdemServicoItemIT` |
| 3. Falta de estoque recusa? | Sim, ao **incluir a peça**, com 422 `ESTOQUE_INSUFICIENTE`, sem gravar. Não é motivo de recusa de mudança de status. Remover a peça estorna; cancelar a OS devolve todas | `OrdemServicoItemIT`, `OrdemServicoStatusIT` |

## 2. Endpoints

Caminhos relativos à base do app, que já inclui `/api/v1`. Todos exigem Bearer. `Detalhe` é o corpo da seção 3.

| Chamada | Corpo | Sucesso | Recusas próprias |
|---|---|---|---|
| `GET /ordens-servico/{id}` | | 200 `Detalhe` | |
| `GET /ordens-servico/{id}/transicoes` | | 200 `StatusOS[]`, vazia em estado final | |
| `PATCH /ordens-servico/{id}/status` | `{status}` | 200 `Detalhe` | 422 `OS_TRANSICAO_INVALIDA` |
| `POST /ordens-servico/{id}/itens-servico` | `{servicoId, quantidade}` | 201 `Detalhe` | 404 `SERVICO_NAO_ENCONTRADO`; 409 `OS_STATUS_NAO_EDITAVEL`; 422 `SERVICO_INATIVO`, `OS_VALOR_ACIMA_DO_LIMITE` |
| `POST /ordens-servico/{id}/itens-pecas` | `{pecaId, quantidade}` | 201 `Detalhe` | 404 `PECA_NAO_ENCONTRADA`; 409 `OS_STATUS_NAO_EDITAVEL`; 422 `PECA_INATIVA`, `ESTOQUE_INSUFICIENTE`, `OS_VALOR_ACIMA_DO_LIMITE` |
| `DELETE /ordens-servico/{id}/itens-servico/{itemId}` e `.../itens-pecas/{itemId}` | | **204 sem corpo** | 404 `OS_ITEM_NAO_ENCONTRADO`; 409 `OS_STATUS_NAO_EDITAVEL`; 422 `OS_DESCONTO_IMPEDE_REMOCAO` |
| `PATCH /ordens-servico/{id}/desconto` | `{desconto}`, de 0 à soma dos itens, 2 decimais | 200 `Detalhe` | 409 `OS_STATUS_NAO_EDITAVEL`; 422 `OS_DESCONTO_MAIOR_QUE_ITENS` |
| `POST /ordens-servico/{id}/parcelas` (**fora da `main`**) | `{numeroParcelas: 1..12, periodicidade: MENSAL ou SEMANAL, diaVencimento: 1..31}`; o dia é obrigatório em `MENSAL` e proibido em `SEMANAL` | 201 `[{numero,totalParcelas,valorPrevisto,dataVencimento}]` | 409 `OS_PARCELAS_STATUS_INVALIDO`, `OS_PARCELAS_JA_GERADAS`; 422 `OS_PARCELAS_TOTAL_ZERO` |

Erros comuns:

| HTTP | `codigo` | Onde | `erros[]` |
|---|---|---|---|
| 400 | `PARAMETRO_INVALIDO` | todos: `id` ou `itemId` não numérico, zero ou negativo | vazio |
| 400 | `VALIDACAO_CAMPO` | `POST` e `PATCH` | `campo` preenchido |
| 400 | `CORPO_INVALIDO` | `POST` e `PATCH`: JSON malformado | vazio |
| 401 | `NAO_AUTENTICADO` | todos: sem token, token inválido ou expirado, usuário inativo | não usar |
| 404 | `ORDEM_SERVICO_NAO_ENCONTRADA` | todos | vazio |
| 409 | `GRAVACAO_SIMULTANEA` | escritas: outra gravação segurou a OS ou a peça por mais de 3 s | vazio |
| 415 | `TIPO_CONTEUDO_NAO_SUPORTADO` | `POST` e `PATCH` sem `application/json` | vazio |
| 500 | `ERRO_INTERNO` | todos | vazio |

O `DELETE` não tem corpo, então nunca responde `VALIDACAO_CAMPO`, `CORPO_INVALIDO` nem 415.

Corpo do erro: `{timestamp,status,erro,codigo,mensagem,path,erros[{campo,chave}]}`. O app decide por `codigo`, nunca por `mensagem`. Na OS, `erros[].chave` vem nula, menos em `status` (ADR-059, regra 5) e em parcelas: escolher o texto por `codigo` e `campo`.

Ordem das checagens (a primeira que falha responde):
- Incluir: 400, 404 da OS, 409 do status, 404 do serviço ou peça, 422 inativo, 422 `OS_VALOR_ACIMA_DO_LIMITE`, 422 `ESTOQUE_INSUFICIENTE`. Uma quantidade enorme de peça pode responder limite, não estoque.
- Remover: 400, 404 da OS, 409 do status, 404 do item, 422 `OS_DESCONTO_IMPEDE_REMOCAO`.
- Desconto: 400, 404 da OS, 409 do status, 422 `OS_DESCONTO_MAIOR_QUE_ITENS`.
- Status: 400, 404 da OS, 422 `OS_TRANSICAO_INVALIDA`. Não responde `OS_STATUS_NAO_EDITAVEL`.

Limites dos campos:
- `quantidade`: inteiro JSON de 1 a 2147483647. Zero, negativo, decimal (até `2.0`), texto, nulo ou maior que isso: 400 em `quantidade`.
- `desconto`: número JSON a partir de 0, até 8 inteiros e 2 decimais. Texto, nulo, negativo, terceira casa ou 100000000: 400 em `desconto`. Dentro disso e acima da soma dos itens: 422.
- `servicoId` e `pecaId`: ausente, nulo, zero ou negativo é 400 no próprio campo; número sem registro é 404.
- `OS_VALOR_ACIMA_DO_LIMITE`: a soma bruta dos itens, sem abater o desconto, passaria de 99999999,99.
- `status` ausente, fora da lista ou corpo vazio: 400 em `status`, chave `os.form.status.invalido`.

Cuidados:
- `POST` de item não é idempotente: dois envios gravam dois itens e, em peça, baixam o estoque duas vezes.
- Repetir um `PATCH /status` que já deu certo responde 422. Reler o detalhe antes de mostrar erro.

Parcelas (ramo da F21, por leitura):
- Ordem: 400, 404 da OS, 409 `OS_PARCELAS_STATUS_INVALIDO`, 409 `OS_PARCELAS_JA_GERADAS`, 422 `OS_PARCELAS_TOTAL_ZERO`.
- Chaves do 400: `os.parcelas.form.numeroParcelas.invalido`, `os.parcelas.form.periodicidade.invalida` e `os.parcelas.form.diaVencimento.` com final `faixa`, `obrigatorio` ou `proibido`. Corpo ausente é `CORPO_INVALIDO`.
- Os dois 409 e o 422 trazem `erros[]` preenchido (`os.parcelas.status_invalido`, `os.parcelas.ja_geradas`, `os.parcelas.total_zero`), ao contrário do 409 de itens. No app, `ErroDeValidacaoError.conflito` fica nulo nesse caso: decidir por `codigo`.
- Vencimentos: mensal começa neste mês se o dia ainda não passou (hoje conta), e mês curto usa o último dia; semanal vence a cada 7 dias a partir de hoje. A última parcela recebe a diferença de centavos.

Catálogo para os seletores:
- `GET /servicos?q&ativo=true&page&size`. O seletor do app já envia `ativo=true` (`buscarServicosParaOs`).
- `GET /pecas?q&page&size` não filtra nem informa peça inativa. Ela aparece no seletor e só é recusada na inclusão, com 422 `PECA_INATIVA`. Lacuna menor, não bloqueia.

## 3. Corpo do detalhe

`id`, `status`, `dataAbertura` (instante UTC), `previsaoEntrega` (`AAAA-MM-DD` ou nula), `descricaoProblema`, `cliente{id,nome}`, `veiculo{id,placa,marca,modelo}`, `itensServico[{id,servicoId,nome,valorCobrado,quantidade,subtotal}]`, `itensPecas[{id,pecaId,nome,codigo,valorUnitarioCobrado,quantidade,subtotal}]`, `subtotalServicos`, `subtotalPecas`, `desconto`, `valorTotal`.

Não traz parcelas, telefone, transições, indicação de editável, motivo nem data de cancelamento.

## 4. Status

| Status | Próximos | Itens e desconto | Gerar parcelas |
|---|---|---|---|
| `ABERTA` | `EM_ANALISE`, `CANCELADA` | editável | não |
| `EM_ANALISE` | `AGUARDANDO_PECA`, `EM_ANDAMENTO`, `CANCELADA` | editável | não |
| `AGUARDANDO_PECA` | `EM_ANDAMENTO`, `CANCELADA` | editável | não |
| `EM_ANDAMENTO` | `AGUARDANDO_PECA`, `FINALIZADA`, `CANCELADA` | editável | não |
| `FINALIZADA` | `ENTREGUE` | bloqueado | sim |
| `ENTREGUE` | nenhum | bloqueado | sim |
| `CANCELADA` | nenhum | bloqueado | não |

`FINALIZADA` não pode ser cancelada, ao contrário do que diz o CLAUDE.md (pendência 25 do `overview.md`). A tela monta as opções com `GET /transicoes`; as transições desta tabela não devem ser copiadas para o app.

Estoque: a baixa acontece ao **incluir a peça**, não numa transição. Remover a peça estorna; cancelar a OS devolve todas. Se faltar peça, a inclusão responde 422 `ESTOQUE_INSUFICIENTE` e nada é gravado.

## 5. Critério por endpoint

| Critério | Fonte | Situação e cuidado |
|---|---|---|
| 1 detalhe | `GET {id}` | Pronto, menos parcelas (B2) |
| 2 carregando, 3 404, 4 rede | `GET {id}` | Pronto: modelo em `use-vehicle-detail.ts` |
| 5 401 | todos | Pronto: `use-authenticated-request.ts` centraliza |
| 6 sem itens | `GET {id}` | Listas vazias e totais 0 |
| 7, 8 opções de status | `GET transicoes` | Pronto. Lista vazia: sem ação |
| 9 mudança de status | `PATCH status` | Pronto. A lista recarrega ao receber foco, só a primeira página |
| 10 desistir | nenhuma | Só app |
| 11 transição recusada | 422, depois `GET {id}` e `GET transicoes` | Pronto |
| 12, 13 incluir item | `POST itens-*` | Pronto |
| 14 quantidade inválida | nenhuma | Validar no app: inteiro a partir de 1 |
| 15 item recusado | 404, 409, 422 | Pronto. Falta de estoque é motivo de recusa (dúvida 3) |
| 16 toque repetido | `POST`, `PATCH` | Trava pronta em itens e status (H4); repetir em desconto. Parcelas: B1 |
| 17 remover | `DELETE`, depois `GET {id}` | O total vem do `GET`, porque o 204 não tem corpo |
| 18, 19 desconto | `PATCH desconto` | API pronta; **o app ainda não chama**. O 422 vai para o campo. Teto: `subtotalServicos + subtotalPecas` |
| 20 não editável | `status` do detalhe | Bloqueado em `FINALIZADA`, `ENTREGUE` e `CANCELADA` (dúvida 2, seção 7) |
| 21, 22, 23 parcelas | `POST parcelas` | **Bloqueado**: B1 a B4 |
| 24, 25, 26 a11y e i18n | nenhuma | Só app. `dataAbertura` no fuso da oficina, por formatador próprio |
| 27 log | nenhuma | Seção 9 |

## 6. Reaproveitar da F40 e da F42

Pronto para uso, em `apps/mobile/src`:
- Tela: `hooks/use-vehicle-detail.ts` e `screens/vehicle-detail/vehicle-detail-screen.tsx` são o modelo do detalhe com estados, voltar e atualizar.
- Dados: `services/api-request.ts`, `hooks/use-authenticated-request.ts`, `hooks/use-resource.ts`, `hooks/use-form-submit.ts`, `hooks/use-refresh-on-focus.ts`.
- Seletor com busca: `components/ordens/order-client-field/order-client-field.tsx` como padrão; `usePartList` e `useServiceList` como fonte.
- Formato: `formatters/os-status.ts`, `formatters/currency.ts`, `formatters/decimal-input.ts`, `formatters/order-date.ts`, `formatters/order-number.ts`; ids por `navigation/route-params.ts`.
- Interface: `ConfirmDialog`, `PickerSheet`, `SelectField`, `TextField`, `Button`, `InfoCard`, `StatusBadge`, `StateView`, `DetailScroll`, `InlineNotice`, `InlineAlert`, `SectionTitle`, `EmptyCard`.
- Textos: `i18n/orders-strings.ts`, com as chaves já escritas em `docs/design/F28-textos-i18n.md`.

Situação dos ajustes no código da branch:

| # | Ajuste | Situação |
|---|---|---|
| H1 | `MetodoHttp` com `PATCH` e `DELETE`; guarda para o 204 | Feito: `services/api-request.ts`, `isSemCorpo` em `services/order-items-service.ts` |
| H2 | `ErroDeValidacaoError` levar o `codigo` | Feito: `services/api-errors.ts` |
| H3 | Ligar o 400 ao campo certo pelo `campo` | **Parcial**: `recusaDe`, em `hooks/use-order-item-mutations.ts`, trata todo 400 como quantidade inválida, até o de `servicoId`, `pecaId` ou id de rota. Usar `erro.campos` |
| H4 | Trava por `ref` em status e itens | Feito: `use-order-item-mutations.ts`, `use-change-order-status.ts` |
| H5 | Reler a OS depois de gravar | Feito em itens: `recarregar()` em `use-order-item-editor.ts` |
| H6 | Card da lista abre o detalhe | Feito no commit `da088a9` |

Falta no app, embora as tarefas estejam marcadas como concluídas: nenhum código chama `PATCH /desconto` (tarefa 9) nem `POST /parcelas` (tarefa 10, bloqueada por B1 a B4).

`osPermiteEdicao` lista os três status bloqueados, então um status desconhecido conta como editável. A API recusaria, sem gravar; preferir listar os quatro editáveis (seção 7).

### Defeitos da F42 que atingem a F55

Fonte: `docs/design/F42-qa.md` e `docs/design/F42-conferencia-esquadro.md`. Situação por leitura do código; nada foi reproduzido em aparelho.

| Defeito | Situação na branch | Critérios |
|---|---|---|
| A1: erro não é anunciado no iOS (`ErrorState`, `InlineAlert`) | Corrigido em `4b43251` e `8ac8d26`. Falta ouvir no VoiceOver | 4, 11, 14, 15, 19, 23, 24 |
| A2 e D3: barra de status some no seletor | Corrigido nas alterações locais (`picker-panel.tsx`) | 12, 13, 25 |
| M1 e D2: borda de erro presa no `select-field` depois da escolha | **Aberto**: `focus()` liga o destaque e só um `onBlur` o desliga | 12, 13 |
| M2: opção do seletor sem anel de foco | **Aberto**: `picker-panel.tsx` só muda o estilo ao pressionar | 24 |
| M3: `POST` não idempotente e `fetch` sem tempo limite | Itens: releitura antes de reenviar. **Aberto**: sem tempo limite no `fetch`, a tela pode ficar salvando por muito tempo | 12, 13, 16 |
| D7: `InlineAlert` anuncia como "polite" | Resolvido onde se usa `tone="warning"`, como no aviso de item | 11, 15 |
| D22: texto de exemplo sobre fundo de erro com contraste 4,46 | Não reconferido | 25 |

Os quatro `it.failing` de A1, M1 e M2 seguem em `qa/f42-qa-real-api.test.tsx`. Os dois de A1 devem virar `it`; os de M1 e M2, quando corrigidos. Essa suíte exige API real e não foi executada nesta etapa. B1 da F42 (cadastrar veículo), D4 e D5 não atingem a F55.

## 7. Como o app sabe se a OS é editável

A API informa as transições, mas não se a OS aceita edição. No backend a regra é `StatusOS.permiteAlteracao()`.

| Opção | Custo |
|---|---|
| **Escolhida: função única no app, `osPermiteEdicao(status)`, com os quatro status** | Repete uma regra do servidor. Se ela mudar, o app mostra uma ação que o 409 recusa, sem gravar nada |
| Deduzir de `CANCELADA` estar nas transições | Funciona hoje por coincidência; quebra se a OS `FINALIZADA` puder ser cancelada, o que está em aberto |
| Campo `editavel` no detalhe | O melhor a longo prazo, mas muda o backend, fora do escopo |

Não virou ADR: fica num componente só, é reversível numa função e o servidor continua decidindo. Confirmação: teste da função com os sete status e nenhuma outra comparação de status para edição nas telas. Rever se a regra mudar no backend.

## 8. Protótipo F28

Conferido de novo: a F28 não tem registro de aprovação, e o ADR-056 exige protótipo aprovado antes do front. A premissa 2 depende disso.

Mostrado no F28 e sem contrato, não implementar:
- Motivo e data do cancelamento (T3, T9, D7, D24). O motivo seria texto livre, com risco de dado pessoal.
- Pago, saldo, recebido, em aberto e "Registrar pagamento" (P12, D10): F07, F22 e F43.
- "Primeiro vencimento" e prévia por data (P2): B4.

Estados sem frame. Os textos propostos estão na seção 8 de `docs/design/F55-especificacao-os-detalhe.md` e aguardam aprovação:
- 404 da OS; catálogo vazio nas folhas de item.
- Quantidade zero ou negativa; desconto negativo.
- Recusa da API com motivo: estoque, item inativo, status, transição.
- Salvando e erro em cancelar (T3, T9); salvando em remover (D5).
- Confirmação de sucesso ao incluir, remover e descontar.
- Previsão ausente. O critério 1 pede previsão, e a maioria dos frames de detalhe não a mostra.

## 9. Dado pessoal e ameaças

Entra: nada novo, só id, quantidade, desconto e status. Circula: nome, placa, marca, modelo e descrição do problema, por HTTPS, só em memória. Sai: para a tela; nenhum terceiro.
Base legal: execução de contrato e obrigação fiscal. Retenção: 5 anos após `ENTREGUE` ou `CANCELADA`, provisória até a contabilidade confirmar. Fonte: `docs/security/lgpd-registro-dados-pessoais.md`. A F55 não altera o registro.

| Ameaça | Tratamento no app |
|---|---|
| Id de rota forjado | `lerIdDaRota` antes de chamar; 404 com voltar |
| Dado pessoal em rota, aviso ou log | Rota só com id; aviso por lista fechada; nenhum `console` com corpo, URL ou erro cru |
| Texto livre do problema com conteúdo hostil | Mostrar só em `Text`, sem interpretar link nem marcação |
| Resposta fora do contrato | Guarda de tipo no detalhe e nas transições |
| Envio duplicado | H4 e releitura após falha de rede |
| Qualquer pessoa autenticada altera qualquer OS | Aceito nesta fase (premissa 3, sem RBAC) |

## 10. Como foi conferido

Comando, na raiz do projeto:

```
apps/api/mvnw -B -f apps/api/pom.xml verify \
  -Dtest=OrdemServicoItemServiceTest,OrdemServicoStatusServiceTest \
  -Dit.test=OrdemServicoItemIT,OrdemServicoItemBordaIT,OrdemServicoStatusIT,OrdemServicoStatusBordaIT \
  -Dsurefire.failIfNoSpecifiedTests=false
```

Saída: 35 testes unitários e 165 de integração contra MySQL 8.4, 0 falha, `BUILD SUCCESS`.

Só por leitura, sem execução: todo o contrato de parcelas (ramo da F21), limite antes de estoque na mesma requisição e `erros[]` vazio em cada linha da tabela de erros.
