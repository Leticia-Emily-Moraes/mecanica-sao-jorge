# F54: especificação da seção Pagamentos pendentes (Início)

Autoria: ESQUADRO, 2026-12-25. Para: ORLA (implementa) e CRIVO (confere).

## 1. Origem e situação

- Figma [FPdB8RymAnN81pbKfizdzE](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE), seção `373:9123`. Somente leitura: nada foi criado nem alterado.
- Documento da F46: `docs/design/F46-prototipo-inicio.md`, só na branch `origin/feat/f46-prototipo-do-inicio-estados-e-fluxo-de-v`.
- O documento e o nome da seção no Figma dizem **aguardando aprovação**; o comando da operação diz aprovado. Esta especificação assume aprovado (divergência 1).
- Lidos: metadados da seção, `get_design_context` de `373:9161`, `373:9888`, `373:9848`, `376:9842`, variáveis de `373:9124` e capturas de A5, A6, A7, L2, L3.
- Não vistos em captura: L1, L4, A8, A9, N1 a N4 (estrutura e textos de acessibilidade vieram dos metadados e do documento da F46). Não há frame em 768 e 1280.

## 2. Frames

| Frame | Estado | Link |
|---|---|---|
| A1 | preenchido | [373:9124](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9124) |
| A5 | carregando | [373:9608](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9608) |
| A6 | vazio | [373:9735](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9735) |
| A7 | erro | [373:9851](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9851) |
| A8 | tudo vazio | [373:9969](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-9969) |
| A9 | tudo carregando | [373:10101](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=373-10101) |
| L1 | lista longa, 45 parcelas | [376:9601](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=376-9601) |
| L2 | carregando próxima página | [376:9843](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=376-9843) |
| L3 | erro na próxima página | [376:10190](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=376-10190) |
| L4 | próxima página carregada | [376:10559](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=376-10559) |

## 3. Fluxo e hierarquia

Início é **uma única lista virtualizada** com rolagem vertical:

1. Cabeçalho da lista: Garagem (F53), título e quantidade, cartão de resumo.
2. Itens: parcelas, na ordem da API (vencimento mais antigo primeiro).
3. Rodapé: carregando mais, ou erro da próxima página.

Hierarquia: total a receber e em atraso, depois cada parcela (cliente e saldo; depois OS, vencimento e status).

Fluxo: abrir o Início → carregando → preenchido, vazio ou erro. Rolar até o fim carrega a próxima página (20 por vez). Voltar à aba recarrega Garagem, resumo e lista desde a primeira página. Puxar para atualizar (já existe na Garagem) também recarrega os três. Linhas **sem toque**; nenhuma tela nova.

## 4. Medidas, tokens e tipografia

Largura 328 no frame de 360 (margem 16). Garagem → Pagamentos: 24 (`spacing.lg`).

| Elemento (nó) | Medidas | Cor | Tipografia |
|---|---|---|---|
| Seção `373:9161` | espaço entre blocos 10 (`spacing.s10`) | fundo `color.surface.background` #F7F5F2 | |
| Título `373:9163` | linha 28; quantidade à direita, na mesma linha | `color.text.primary` #1E3A3F | `typography.title` (24) |
| Quantidade `373:9164` | | `color.text.secondary` #6E6A66 | `typography.caption` (12) |
| Cartão de resumo `373:9165` | 328×112; padding 14; espaço 12; raio 8; borda 1 | fundo `color.surface.default` #FFFFFF; borda `color.border.divider` #E2DEDA | |
| Rótulos `373:9168`, `373:9171` | espaço até o valor 3; "Em atraso" alinhado à direita | #6E6A66 | `typography.caption` |
| Total `373:9169` | | #1E3A3F | **novo** `typography.amount` (Inter SemiBold 20) |
| Em atraso `373:9172` | | **novo** `color.text.overdue` #8C4A44 | `typography.amount` |
| Divisor `373:9173` e nota `373:9174` | divisor 298×1 | #E2DEDA; nota #6E6A66 | `typography.caption` |
| Cartão da lista `373:9175` | padding horizontal 14; raio 8; borda 1 | como o resumo | |
| Linha `373:9176` | 298×52 (mínimo, cresce); padding vertical 9; espaço 2 | divisor #E2DEDA entre linhas | |
| Cliente `373:9178` | | #1E3A3F | `typography.label` (14) |
| Meta `373:9179` | "OS #0141 · vence …" | #6E6A66 | `typography.caption` |
| Saldo `373:9181` | à direita | #1E3A3F; atrasado #8C4A44 | `typography.label` |
| Status `373:9182` | abaixo do saldo, à direita, espaçamento de letra 0,24 | ver abaixo | `typography.badge` (12) |

O cartão da lista é um só, mas a lista é virtualizada: cada item desenha as bordas laterais; o primeiro e o último arredondam os cantos.

Tokens a acrescentar em `theme/tokens.ts` (nenhum hex fora dele): `color.text.overdue` (primitivo `#8C4A44`, `color/red/41`); `color.text.partial` → primitivo `bronze` #8A6A2F; `typography.amount`; `spacing.s2`, `spacing.s3`, `spacing.s9`.

### Status (os "badges")

No frame o status é **texto colorido, sem selo nem fundo**, com só a inicial maiúscula. Não usar `StatusBadge` (é pílula preenchida).

| API | Texto | Cor do status | Cor do saldo |
|---|---|---|---|
| `ATRASADO` | Atrasado | `color.text.overdue` #8C4A44 | #8C4A44 |
| `PARCIAL` | Parcial | `color.text.partial` #8A6A2F | #1E3A3F |
| `PENDENTE` | Pendente | `color.text.secondary` #6E6A66 | #1E3A3F |

O app não calcula status. Valor fora desses três é resposta inválida (erro), não um palpite.

## 5. Estados

| Estado | Quando | O que aparece |
|---|---|---|
| Carregando (A5) | primeira carga: até resumo **e** lista responderem (sucesso ou falha) | título sem quantidade; 4 cartões 328×62 (padding 14, espaço 8, barras 90×12 e 180×14, `color.surface.skeleton` #F1F5F9, 8 entre cartões); "Carregando pagamentos…" à esquerda, `caption`. Nenhum zero, nenhum "nada a receber" |
| Preenchido (A1) | os dois com sucesso e há parcela | título, quantidade, resumo, lista |
| Vazio (A6) | lista com `totalItens = 0` | título, "0 parcelas", cartão 328×89 (padding 14, espaço 8, centralizado; título `label`, texto `rowLabel` 14). Sem resumo e sem erro, mesmo que o resumo tenha falhado |
| Erro das duas (A7) | resumo e lista falham | título sem quantidade; um cartão com "Tentar novamente", que refaz as duas chamadas |
| Erro só da lista (sem frame) | lista falha | resumo normal; o cartão de A7 no lugar da lista; refaz só a lista |
| Erro só do resumo (sem frame) | resumo falha | cartão de A7 com "Não foi possível carregar os totais" no lugar do resumo; lista normal; refaz só o resumo; quantidade vem do `totalItens` da lista |
| Carregando mais (L2) | página seguinte em andamento | "Carregando mais parcelas…" no rodapé (44 de altura) |
| Erro na próxima (L3) | página seguinte falha | linhas ficam; frase e botão 328×50; busca só a página que falhou |
| Falha ao recarregar (sem frame) | recarga ao voltar falha com dados na tela | dados ficam; `InlineAlert` abaixo do título, como na Garagem |
| Sucesso após "Tentar novamente" | o bloco que falhou respondeu | esqueleto durante a chamada, depois o conteúdo; anúncio "Pagamentos carregados." |

Falha da Garagem não afeta a seção, e o contrário também.

Cartão de erro `373:9964`: padding 14, espaço 8, centralizado; título `label` #1E3A3F, mensagem `rowLabel` #6E6A66, `Button` `variant="secondary"` 298×50.

## 6. Textos

| Chave (`inicio.pagamentos.` + sufixo) | Texto |
|---|---|
| titulo | Pagamentos pendentes |
| quantidade | {n} parcelas |
| quantidadeUma | 1 parcela |
| resumo.total | Total a receber |
| resumo.atraso | Em atraso |
| resumo.nota | O valor em atraso já está incluído no total. |
| resumo.falado | Total a receber, {total}. Em atraso, {atraso}, já incluído no total. |
| resumo.erroTitulo | Não foi possível carregar os totais |
| resumo.tentarRotulo | Tentar novamente, carregar os totais |
| linha.meta | OS #{numero} · vence {data} |
| linha.metaParcelada | OS #{numero} · {parcela}/{parcelas} · vence {data} |
| linha.falado | {cliente}, ordem de serviço {numero}, vence em {data}, {valor}, {status}. |
| linha.faladoParcelada | {cliente}, ordem de serviço {numero}, parcela {parcela} de {parcelas}, vence em {data}, {valor}, {status}. |
| status.atrasado | Atrasado |
| status.parcial | Parcial |
| status.pendente | Pendente |
| carregando | Carregando pagamentos… |
| carregado | Pagamentos carregados. |
| vazio.titulo | Não há valores pendentes |
| vazio.texto | Quando houver parcelas a receber, elas aparecem aqui. |
| erro.titulo | Não foi possível carregar os pagamentos |
| erro.mensagem | Verifique a internet da oficina e tente de novo. |
| erro.tentar | Tentar novamente |
| erro.tentarRotulo | Tentar novamente, carregar os pagamentos |
| mais.carregando | Carregando mais parcelas… |
| mais.erro | Não foi possível carregar mais parcelas. |
| mais.tentarRotulo | Tentar novamente, carregar mais parcelas |
| falhaAtualizar | Não foi possível atualizar os pagamentos. |

Propostas sem origem no Figma nem na F46 (PO confirma): `quantidadeUma`, `resumo.erroTitulo`, `resumo.tentarRotulo`, `carregado`, `falhaAtualizar`. "{n} parcelas" também serve para 0.

Formatos, com o que já existe em `formatters/`: valor `formatarMoeda`; vencimento `formatarDia` (dd/mm/aaaa em UTC, não muda de dia); número `formatarNumeroDaOs(ordemServicoId)`. "1/1" não aparece.

## 7. Reaproveitamento

| Necessidade | Usar |
|---|---|
| Cartão de erro e de vazio | extrair o cartão de `components/garagem/garage-placeholder` (mesmas medidas de A7) para `components/ui`, e usar na Garagem e aqui. `EmptyCard` e `ErrorState` não batem com o frame (padding 16, textos 15/13; tela cheia) |
| Esqueleto | mesmo desenho do `GarageLoading`; só muda o padding vertical (14) e a quantidade (4) |
| Botão | `components/ui/button`, `variant="secondary"` |
| Falha ao recarregar | `components/ui/inline-alert` |
| Paginação | `hooks/use-paginated-list` |
| Recarga ao voltar | `hooks/use-refresh-on-focus` |
| Anúncios | `hooks/use-announce` |
| 401 | `hooks/use-authenticated-request` (encerra a sessão via `tratarSessaoExpirada`; chamar o resumo e a lista por ele) |

Componentes novos, só dois, porque nenhum existente resolve: **cartão de resumo** (dois totais lado a lado) e **linha de parcela** (`ListRow` tem seta e é tocável).

Cuidados no código atual:

- `GarageSection` tem `FlatList` própria. Para a lista única, a Garagem vira conteúdo do cabeçalho (são 3 vagas); não aninhar listas.
- `usePaginatedList.atualizar` não recarrega no estado `vazio`: parcela nova não apareceria ao voltar. Corrigir.
- Depois de falha na próxima página, `onEndReached` não pode chamar `carregarMais` sozinho (o hook permite); só o botão.

## 8. Acessibilidade (WCAG 2.2 AA)

- Ordem de foco: título "Início", Perfil, Garagem, "Pagamentos pendentes" (cabeçalho), quantidade, resumo, parcelas, rodapé, barra.
- Resumo: um único elemento com `resumo.falado`.
- Linha: `View` com `accessible` e `accessibilityLabel` da frase; **sem** `onPress`, papel de botão ou dica. Data por extenso com ano ("5 de novembro de 2026"). Filhos não são lidos à parte.
- Vazio: título e texto lidos juntos. Esqueletos escondidos; o bloco anuncia `carregando` (`progressbar`, `busy`).
- Anúncios: carregando, vazio e "mais" de forma polida; erros de forma imediata (título + mensagem). Com os dois erros separados, cada um anuncia o próprio título.
- Depois de "Tentar novamente" com sucesso, o botão some: levar o foco ao título da seção.
- Alvo de toque: único controle é o botão (50, acima de 48).
- Contraste: #1E3A3F em #FFFFFF 12,12; #6E6A66 em #FFFFFF 5,36 e em #F7F5F2 4,93; #8C4A44 em #FFFFFF 6,61; #8A6A2F em #FFFFFF 5,02. Status sempre em texto, nunca só cor. Borda #E2DEDA é decorativa.
- Fonte 200%: sem `numberOfLines` nem altura fixa; título e resumo quebram (`flexWrap`), com "Em atraso" indo para baixo; na linha, a coluna do cliente quebra e o saldo não é cortado.

## 9. Responsivo

360 é o frame. Coluna única que cresce com o contêiner; em 768 e 1280, centrada em `layout.contentMaxWidth` (560) com `ScreenContainer constrained`, como a Garagem. Nenhuma largura fixa: os valores 328 e 298 são resultado da margem e do padding.

## 10. Dados e LGPD

- `GET /api/v1/parcelas?page=N&size=20` (sem `status`): `PaginaResponse` com `itens`, `pagina`, `totalItens`, `totalPaginas`. Item: `id`, `ordemServicoId`, `clienteNome`, `numeroParcela`, `totalParcelas`, `vencimento`, `valorPrevisto`, `valorPago`, `saldo`, `status`. Atende a premissa 1.
- `GET /api/v1/parcelas/resumo`: `totalAReceber`, `totalEmAtraso`, `quantidadeEmAberto`. Atende a premissa 2, **mas só existe em `origin/feat/f52-api-de-resumo-das-parcelas-em-aberto`**, não nesta branch.
- Dado pessoal na tela: nome do cliente e valor devido. Sem telefone nem CPF. Não gravar no aparelho nem em log, rota ou analytics. Finalidade (controle de recebimentos e cobrança), base legal (art. 7º, V) e retenção no backend (5 anos): a confirmar.
- Textos vindos da API são exibidos só como texto. Testes com dados fictícios.

## 11. Divergências

| # | Divergência | Seguir | Quem decide |
|---|---|---|---|
| 1 | F46 "aguardando aprovação"; comando diz aprovado | o frame | PO registra a aprovação |
| 2 | PAG-06 e PAG-12 pedem erros independentes; F46 §5 diz erro único e só há o frame A7 | critérios; A7 único quando as duas falham | PO |
| 3 | PAG-02 pede dd/mm/aaaa; frame mostra dd/mm | critério (com ano) | PO ajusta o frame |
| 4 | Pedido cita selos ATRASADO, PARCIAL, PENDENTE; frame mostra texto "Atrasado", sem selo | frame (PAG-04 atendido) | PO |
| 5 | Erro só do resumo, erro só da lista, falha ao recarregar e "1 parcela" não têm frame | seções 5 e 6 | PO |
| 6 | PAG-13 pede anúncio da recuperação; F46 N3 não traz o texto | `carregado` | PO |
| 7 | F46 fala a data sem ano; o visível tem ano (PAG-02) | falar com ano | ESQUADRO (decidido) |
| 8 | Frames mostram as 5 abas ativas | F54 não mexe na barra | F47 ou F43 |

## 12. Pronto para implementar

ORLA pode implementar tudo com o contrato acima. Teste contra a API real do resumo depende da F52 entrar nesta branch.

Conferência desta especificação: `node --test docs/design/f54-spec.test.mjs`.
