# F36 — Especificação das telas de Serviços, Peças e movimentação

Autor: ESQUADRO, em 2026-12-23. Destino: ORLA (React Native / Expo).

Os frames não foram redesenhados e nada foi escrito no Figma.

Limite da leitura: usei `get_metadata`, `get_screenshot` e `get_variable_defs`. A instrução exigida antes de `get_design_context` não pôde ser lida (não há ferramenta de leitura de skill nesta sessão). Por isso, medidas internas de tipografia e espaçamento vêm dos tokens do app e da árvore de nós, não do código de referência do Figma.

## 1. Aprovação do F27 (tarefa 1): registro incompleto

| Item | O que o repositório diz |
| --- | --- |
| Aprovação | `docs/design/figma.md`: "aprovado com ressalvas em 2026-11-24" (informado no briefing da revisão; o registro original não foi visto) |
| Gate ADR-007 | `docs/design/figma.md`, 2026-12-22: "NÃO liberado. A F36 não inicia." |
| Versão nomeada no Figma | Link pendente, a cargo da pessoa |
| Quadro | `quadro-sprint-03.md` dá a F36 como liberada (conflito registrado no PRD, B1) |

Conclusão: B1 aberto. Esta especificação não libera implementação de tela. A pessoa precisa salvar a versão nomeada e confirmar a aprovação em `figma.md`. A branch já tem tipos, serviços, validação e hooks (commits `e84860d` a `6d69919`).

Posição da aba: Catálogo é a 3ª de 4 (`Ordens · Clientes · Catálogo · Financeiro`), confirmada.

## 2. Dúvidas antes do código

Frame diferente do contrato ou do código. Cada uma precisa de resposta; a coluna "Recomendo" não é decisão.

| Nº | Divergência | Onde | Recomendo | Quem |
| --- | --- | --- | --- | --- |
| Q1 | S6 mostra "Tempo estimado em horas (opcional)"; a API exige o campo (`@NotNull` no cadastro e na edição) e o validador do app também | S6–S9, S15–S17 | Rótulo "Tempo estimado em horas *". Alternativa: a API passar a aceitar vazio | pessoa |
| Q2 | M1 abre sem tipo escolhido e M3 tem o erro "Selecione o tipo de movimentação"; a premissa 10 do PRD e o hook (`tipo: 'ENTRADA'`) abrem em Entrada | M1, M3 | Seguir o frame: sem seleção, evita lançar no tipo errado | BUSSOLA |
| Q3 | P12 mostra só a data; a premissa 9 do PRD pede data e hora | P12, M7 | Data e hora (várias movimentações no mesmo dia) | BUSSOLA |
| Q4 | Editar peça pede o custo, mas nenhuma leitura da API o devolve (B2) | P10, P11, P16, P18, P20 | A API expor o custo em `GET /pecas/{id}` | BUSSOLA e ESPRESSO |
| Q5 | S14 e P16 mostram "Carregando serviço…/peça…", mas não há `GET` por id | S14, P16 | Editar com o item da lista, sem S14. P16 só existe se Q4 criar o `GET` | ORLA |
| Q6 | S12 tem "Inativar serviço" em cima, "Voltar" embaixo e não tem X; o `ConfirmDialog` faz o contrário | S12 | Variante do componente, igual ao frame | pessoa |
| Q7 | Botões de ícone do cabeçalho: 44 no frame, 36 em `size.iconButton` | todos | 44 ou mais | ORLA (F41) |
| Q8 | Não há frame para: falha ao carregar mais páginas, registro não encontrado (404), estoque insuficiente sem número, aviso de dado pessoal no motivo | listas e formulários | Usar os componentes e textos da seção 6 marcados "sem frame" | pessoa |
| Q9 | M8 não avisa que a queda de rede pode ter gravado a movimentação (D7) | M8 | Acrescentar "Confira o histórico antes de tentar de novo." | pessoa |
| Q10 | Anotação de S1 cita "Revisão de freios, R$ 150,00"; o frame mostra "Revisão completa, R$ 1.234,50". Anotações de S3, P3 e P14 falam em blocos cinza; o frame mostra indicador giratório. Anotação de P7 põe "Salvar" antes de "Quantidade inicial" no foco | anotações | Valem os frames; foco: campos e depois botões | ESQUADRO |

Sem conflito: `ux-ui-mapeamento.md` cita "descrição" do serviço, que não existe nos frames nem na API (não implementar). M5 esconde "Saldo após a saída" quando a saída passa do saldo (D10). P10 traz "O saldo só muda por movimentação." (D12). O histórico não mostra quem registrou (D5).

## 3. Fluxo

1. Aba Catálogo abre em Serviços (S1). O seletor troca para Peças (P1).
2. Serviços: cartão abre edição (S10 ou S11); "Novo serviço" abre S6; salvar volta à lista com aviso (S13 ou S18).
3. Inativar: desligar a alternância abre S12. "Inativar serviço" grava na hora com os valores do formulário e a tela fica como S11; "Voltar" religa. Reativar não pede confirmação; grava no botão "Salvar alterações".
4. Peças: cartão abre edição (P10); "Movimentar estoque" abre M1; "Nova peça" abre P6; salvar volta à lista (P19 ou P20).
5. Movimentação: registrar com sucesso abre o histórico (M7). "Ver histórico desta peça" abre P12. Voltar do histórico vai para onde a pessoa veio (M1 ou P1).

## 4. Hierarquia da informação

| Tela | Ordem de importância |
| --- | --- |
| Lista de serviços | seletor, busca, cartões (nome e situação; mão de obra; tempo), botão de cadastro |
| Lista de peças | seletor, busca, cartões (selo de estoque baixo, nome, código, saldo e mínimo, preço, movimentar), botão de cadastro |
| Formulários | faixa de erro, campos na ordem do frame, botão principal, cancelar |
| Editar peça | nome, código bloqueado, quadro de estoque atual, custo, preço, mínimo |
| Movimentação | peça e saldo, tipo, quantidade, saldo resultante, motivo, histórico, registrar |
| Histórico | peça e saldo, movimentações da mais nova para a mais antiga (tipo, quantidade com sinal, motivo, data) |

## 5. Frames

Seção `191:4113`, página `02 — Alta fidelidade`. Telas de 362 × 742; P10 817, P11 937, P18 889. Link: `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=<id com hífen>`.

### Serviços

| Frame | Conteúdo | Estado | Link |
| --- | --- | --- | --- |
| S1 | Lista | sucesso | [194:4122](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=194-4122) |
| S2 | Nenhum serviço | vazio | [197:4195](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=197-4195) |
| S3 | Lista carregando | carregando | [197:4263](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=197-4263) |
| S4 | Falha na lista | erro | [197:4317](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=197-4317) |
| S5 | Busca sem resultado | vazio | [197:4387](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=197-4387) |
| S6 | Novo serviço | inicial | [198:4367](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4367) |
| S7 | Campos inválidos | erro | [198:4433](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4433) |
| S8 | Nome duplicado | erro | [198:4514](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4514) |
| S9 | Salvando | carregando | [198:4590](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4590) |
| S10 | Editar, ativo | inicial | [198:4750](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4750) |
| S11 | Editar, inativo | inicial | [198:4821](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4821) |
| S12 | Confirmar inativação | diálogo | [198:4897](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4897) |
| S13 | Cadastrado | sucesso | [198:4658](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4658) |
| S14 | Carregando serviço (Q5) | carregando | [246:855](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=246-855) |
| S15 | Edição inválida | erro | [247:884](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=247-884) |
| S16 | Sem conexão na edição | erro | [247:980](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=247-980) |
| S17 | Sem conexão no cadastro | erro | [247:1040](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=247-1040) |
| S18 | Atualizado | sucesso | [294:5907](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=294-5907) |

### Peças

| Frame | Conteúdo | Estado | Link |
| --- | --- | --- | --- |
| P1 | Lista com estoque baixo | sucesso | [198:4976](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-4976) |
| P2 | Nenhuma peça | vazio | [198:5127](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-5127) |
| P3 | Lista carregando | carregando | [198:5201](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-5201) |
| P4 | Falha na lista | erro | [198:5259](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-5259) |
| P5 | Busca sem resultado | vazio | [198:5333](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=198-5333) |
| P6 | Nova peça | inicial | [199:4825](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=199-4825) |
| P7 | Campos inválidos | erro | [199:4903](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=199-4903) |
| P8 | Código duplicado | erro | [199:5001](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=199-5001) |
| P9 | Salvando | carregando | [199:5089](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=199-5089) |
| P10 | Editar peça (Q4) | inicial | [199:5169](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=199-5169) |
| P11 | Edição inválida (Q4) | erro | [201:4981](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=201-4981) |
| P12 | Histórico | sucesso | [202:5051](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=202-5051) |
| P13 | Sem movimentação | vazio | [202:5125](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=202-5125) |
| P14 | Histórico carregando | carregando | [202:5190](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=202-5190) |
| P15 | Falha no histórico | erro | [202:5246](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=202-5246) |
| P16 | Carregando peça (Q5) | carregando | [246:874](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=246-874) |
| P17 | Sem conexão no cadastro | erro | [248:1220](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=248-1220) |
| P18 | Sem conexão na edição | erro | [248:1332](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=248-1332) |
| P19 | Cadastrada | sucesso | [294:6031](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=294-6031) |
| P20 | Atualizada | sucesso | [294:6130](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=294-6130) |

### Movimentação e foco

| Frame | Conteúdo | Estado | Link |
| --- | --- | --- | --- |
| M1 | Formulário | inicial | [203:5082](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=203-5082) |
| M2 | Saída com saldo resultante | inicial | [203:5146](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=203-5146) |
| M3 | Campos inválidos | erro | [203:5217](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=203-5217) |
| M4 | Ajuste igual ao saldo | erro | [203:5299](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=203-5299) |
| M5 | Estoque insuficiente | erro | [203:5380](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=203-5380) |
| M6 | Registrando | carregando | [204:5214](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=204-5214) |
| M7 | Registrada, no histórico | sucesso | [204:5275](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=204-5275) |
| M8 | Sem conexão | erro | [204:5245](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=204-5245) |
| M9 | Ajuste com número inválido | erro | [294:5758](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=294-5758) |
| M10 | Outra gravação em andamento | erro | [294:5839](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=294-5839) |
| F27-F | Folha de foco visível | referência | [251:921](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=251-921) |

## 6. Textos e chaves

Telas usam `catalogo.*`. Erros de campo usam a mesma chave que a API e `validators/catalog-forms.ts` já devolvem (padrão do repositório). Aba: `menu.tabbar.catalogo.rotulo` (já existe); remover o uso de `menu.tabbar.catalogo.indisponivel` e habilitar a aba. `{x}` é valor inserido em tempo de execução.

### Comuns e navegação

| Chave | Texto |
| --- | --- |
| catalogo.tela.titulo | Catálogo |
| catalogo.secao.rotulo | Seção do catálogo |
| catalogo.secao.servicos | Serviços |
| catalogo.secao.pecas | Peças |
| catalogo.acao.salvar | Salvar |
| catalogo.acao.salvarAlteracoes | Salvar alterações |
| catalogo.acao.cancelar | Cancelar |
| catalogo.acao.salvando | Salvando… |
| catalogo.acao.tentarNovamente | Tentar novamente |
| catalogo.acao.voltar | Voltar |
| catalogo.acao.limparBusca | Limpar busca |
| catalogo.erro.revise | Revise os campos destacados. |
| catalogo.erro.carregarTitulo | Não foi possível carregar |
| catalogo.erro.salvarConexao | Não conseguimos salvar. Verifique a internet e tente de novo. |

### Serviços

| Chave | Texto |
| --- | --- |
| catalogo.servicos.busca | Buscar serviço |
| catalogo.servicos.novo | Novo serviço |
| catalogo.servicos.editar | Editar serviço |
| catalogo.servicos.card.maoDeObra | Mão de obra |
| catalogo.servicos.card.tempo | Tempo estimado: {horas} (plural: "1 hora", "1,5 hora", "2 horas") |
| catalogo.servicos.card.semTempo | Tempo não informado (sem frame, D8) |
| catalogo.servicos.ativo | Ativo |
| catalogo.servicos.inativo | Inativo |
| catalogo.servicos.carregando | Carregando serviços… |
| catalogo.servicos.carregandoUm | Carregando serviço… |
| catalogo.servicos.vazio.titulo | Nenhum serviço cadastrado ainda |
| catalogo.servicos.vazio.mensagem | Cadastre os serviços que a oficina oferece para usá-los nas ordens de serviço. |
| catalogo.servicos.vazio.acao | Cadastrar serviço |
| catalogo.servicos.semResultado.titulo | Nenhum serviço encontrado |
| catalogo.servicos.semResultado.mensagem | Nada corresponde a “{termo}”. Confira a grafia ou limpe a busca. |
| catalogo.servicos.erro.lista | Não conseguimos buscar os serviços. Verifique a internet da oficina e tente de novo. |
| catalogo.servicos.form.nome.rotulo | Nome do serviço * |
| catalogo.servicos.form.nome.exemplo | Ex.: Troca de óleo |
| catalogo.servicos.form.valor.rotulo | Valor da mão de obra (R$) * |
| catalogo.servicos.form.valor.exemplo | R$ 0,00 |
| catalogo.servicos.form.tempo.rotulo | Tempo estimado em horas * (texto final depende de Q1) |
| catalogo.servicos.form.tempo.exemplo | Ex.: 1,5 |
| catalogo.servicos.situacao | Situação do serviço |
| catalogo.servicos.avisoInativo | Este serviço está inativo. |
| catalogo.servicos.inativar.titulo | Inativar este serviço? |
| catalogo.servicos.inativar.mensagem | Ele deixa de aparecer na escolha de serviços das novas ordens. As ordens já feitas não mudam. |
| catalogo.servicos.inativar.confirmar | Inativar serviço |
| catalogo.servicos.cadastrado | Serviço cadastrado. |
| catalogo.servicos.atualizado | Serviço atualizado. |
| catalogo.servicos.erro.salvar | Não foi possível salvar o serviço. |
| servico.form.nome.obrigatorio | Informe o nome do serviço |
| servico.form.nome.tamanho | Use até 100 caracteres no nome (sem frame) |
| servico.form.nome.duplicado | Já existe um serviço com este nome. |
| servico.form.valorPadraoMaoObra.invalido | Informe um valor válido (maior que zero) |
| servico.form.tempoEstimadoHoras.invalido | Informe um tempo em horas maior que zero (sem frame) |

### Peças

| Chave | Texto |
| --- | --- |
| catalogo.pecas.busca | Buscar por nome ou código |
| catalogo.pecas.nova | Nova peça |
| catalogo.pecas.editar | Editar peça |
| catalogo.pecas.card.codigo | Código {codigo} |
| catalogo.pecas.card.estoque | Em estoque: {quantidade} un. · mínimo {minimo} un. |
| catalogo.pecas.card.preco | Preço de venda |
| catalogo.pecas.card.movimentar | Movimentar estoque |
| catalogo.pecas.estoqueBaixo | Estoque baixo |
| catalogo.pecas.carregando | Carregando peças… |
| catalogo.pecas.carregandoUma | Carregando peça… |
| catalogo.pecas.vazio.titulo | Nenhuma peça cadastrada ainda |
| catalogo.pecas.vazio.mensagem | Cadastre as peças que a oficina usa para acompanhar o estoque e o estoque mínimo. |
| catalogo.pecas.vazio.acao | Cadastrar peça |
| catalogo.pecas.semResultado.titulo | Nenhuma peça encontrada |
| catalogo.pecas.semResultado.mensagem | Nada corresponde a “{termo}”. Confira o nome ou o código, ou limpe a busca. |
| catalogo.pecas.erro.lista | Não conseguimos buscar as peças. Verifique a internet da oficina e tente de novo. |
| catalogo.pecas.form.nome.rotulo | Nome da peça * |
| catalogo.pecas.form.nome.exemplo | Ex.: Filtro de óleo |
| catalogo.pecas.form.codigo.rotulo | Código * |
| catalogo.pecas.form.codigo.exemplo | Ex.: FO-1023 |
| catalogo.pecas.form.custo.rotulo | Custo (R$) * |
| catalogo.pecas.form.preco.rotulo | Preço de venda (R$) * |
| catalogo.pecas.form.valor.exemplo | R$ 0,00 |
| catalogo.pecas.form.minimo.rotulo | Estoque mínimo (un.) * |
| catalogo.pecas.form.minimo.exemplo | Ex.: 5 |
| catalogo.pecas.form.quantidadeInicial.rotulo | Quantidade inicial em estoque (un.) * |
| catalogo.pecas.form.quantidadeInicial.exemplo | Ex.: 12 |
| catalogo.pecas.editar.codigoRotulo | Código (não pode ser alterado) |
| catalogo.pecas.editar.codigoNaoEditavel | O código não pode ser alterado depois do cadastro. |
| catalogo.pecas.editar.estoqueAtual | Estoque atual |
| catalogo.pecas.editar.saldo | {quantidade} un. · mínimo {minimo} un. |
| catalogo.pecas.editar.saldoPorMovimentacao | O saldo só muda por movimentação. |
| catalogo.pecas.cadastrada | Peça cadastrada. |
| catalogo.pecas.atualizada | Peça atualizada. |
| catalogo.pecas.erro.salvar | Não foi possível salvar a peça. |
| peca.form.nome.obrigatorio | Informe o nome da peça |
| peca.form.nome.tamanho | Use até 120 caracteres no nome (sem frame) |
| peca.form.codigo.obrigatorio | Informe o código da peça (sem frame) |
| peca.form.codigo.tamanho | Use até 50 caracteres no código (sem frame) |
| peca.form.codigo.duplicado | Código já cadastrado |
| peca.form.custo.invalido | Informe um custo válido |
| peca.form.precoVenda.invalido | Informe um preço de venda válido |
| peca.form.estoqueMinimo.invalido | Informe um número inteiro maior ou igual a zero. |
| peca.form.quantidadeInicial.invalida | Informe um número inteiro maior ou igual a zero. |

### Movimentação e histórico

| Chave | Texto |
| --- | --- |
| catalogo.movimentacao.titulo | Movimentar estoque |
| catalogo.movimentacao.peca | Peça: {nome} — {codigo} |
| catalogo.movimentacao.saldoAtual | Estoque atual: {quantidade} un. · mínimo {minimo} un. |
| catalogo.movimentacao.tipo.rotulo | Tipo de movimentação * |
| catalogo.movimentacao.tipo.entrada | Entrada |
| catalogo.movimentacao.tipo.saida | Saída |
| catalogo.movimentacao.tipo.ajuste | Ajuste |
| catalogo.movimentacao.quantidade.rotulo | Quantidade (un.) * |
| catalogo.movimentacao.quantidade.exemplo | Ex.: 2 |
| catalogo.movimentacao.contagem.rotulo | Contagem final (un.) * |
| catalogo.movimentacao.contagem.ajuda | Informe quantas unidades existem agora. O sistema calcula a diferença. |
| catalogo.movimentacao.motivo.rotulo | Motivo * |
| catalogo.movimentacao.motivo.exemplo | Ex.: Uso em OS-0001 |
| catalogo.movimentacao.motivo.exemploAjuste | Ex.: Contagem do estoque |
| catalogo.movimentacao.motivo.ajuda | Não informe nome, placa ou telefone. (sem frame, D9) |
| catalogo.movimentacao.saldoAposSaida | Saldo após a saída: {quantidade} un. |
| catalogo.movimentacao.verHistorico | Ver histórico desta peça |
| catalogo.movimentacao.registrar | Registrar movimentação |
| catalogo.movimentacao.registrando | Registrando… |
| catalogo.movimentacao.registrada | Movimentação registrada. |
| catalogo.movimentacao.erro.conexao | Não conseguimos registrar. Verifique a internet e tente de novo. |
| catalogo.movimentacao.erro.gravacaoSimultanea | Outra gravação está em andamento nesta peça. Tente novamente em instantes. |
| catalogo.movimentacao.erro.tipo | Selecione o tipo de movimentação |
| movimentacao.form.tipo.obrigatorio | Selecione o tipo de movimentação |
| movimentacao.form.quantidade.invalida | Informe um valor maior que zero (no Ajuste: Informe um número inteiro maior ou igual a zero.) |
| movimentacao.form.quantidade.ajusteIgual | A contagem é igual ao estoque atual. Informe um valor diferente. |
| movimentacao.form.quantidade.insuficiente | O estoque atual é {saldo} un. Informe até {saldo}. (sem número: A saída é maior que o estoque atual.) |
| movimentacao.form.quantidade.limite | A quantidade passa do limite permitido. (sem frame) |
| movimentacao.form.motivo.obrigatorio | Informe o motivo da movimentação. |
| movimentacao.form.motivo.tamanho | Use até 255 caracteres no motivo. (sem frame) |
| catalogo.historico.titulo | Histórico da peça |
| catalogo.historico.peca | {nome} — {codigo} |
| catalogo.historico.carregando | Carregando histórico… |
| catalogo.historico.vazio.titulo | Nenhuma movimentação ainda |
| catalogo.historico.vazio.mensagem | Registre uma entrada, uma saída ou um ajuste para começar o histórico desta peça. |
| catalogo.historico.erro | Não conseguimos buscar o histórico desta peça. Verifique a internet da oficina e tente de novo. |

Formatação: dinheiro com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`; horas com vírgula; data com `Intl.DateTimeFormat('pt-BR')` (Q3); quantidade do histórico sempre com sinal ("+20 un.", "−4 un.").

## 7. Estados por tela

| Área | Carregando | Vazio | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| Lista de serviços | S3 | S2, S5 | S4 | S1, S13, S18 |
| Formulário de serviço | S9, S14 | não se aplica (S6 é o inicial) | S7, S8, S15, S16, S17 | S13, S18 |
| Lista de peças | P3 | P2, P5 | P4 | P1, P19, P20 |
| Formulário de peça | P9, P16 | não se aplica (P6 é o inicial) | P7, P8, P11, P17, P18 | P19, P20 |
| Movimentação | M6 | não se aplica (M1 é o inicial) | M3, M4, M5, M8, M9, M10 | M7 |
| Histórico | P14 | P13 | P15 | P12, M7 |

Sem frame: atualizar ao voltar para a lista mantém os itens na tela; carregando mais mostra indicador no fim; falha mostra `InlineAlert` com "Tentar novamente". Os hooks já expõem `carregandoMais`, `falhaAoCarregarMais` e `falhaAoAtualizar`.

Durante o envio: botão principal ocupado, "Cancelar" e campos desabilitados, sem segundo toque. Em erro de conexão, o que foi digitado permanece.

## 8. Tokens

Usar apenas `theme/tokens.ts`. Contraste calculado dos valores do app pelo teste da seção 12.

| Uso | Variável no Figma (valor) | Token no app |
| --- | --- | --- |
| Fundo de tela | #f7f5f2 | `color.surface.background` |
| Cartão e campo | #fff | `color.surface.default` |
| Cabeçalho, aba, segmento selecionado | petro #1E3A3F | `color.surface.brand` |
| Texto principal | petro #1E3A3F | `color.text.primary` |
| Texto sobre petro | #fff | `color.text.onBrand` |
| Texto secundário | #6e6a66 | `color.text.secondary` |
| Exemplo no campo | #6e6a66 | `color.text.placeholder` |
| Botão principal | red #b5453d | `color.action.primaryBackground` |
| Erro | #b5453d | `color.text.error`, `color.border.error` |
| Faixa de erro | #f6e7e5, #e2b5b0, #923631 | `color.surface.errorTint`, `color.border.errorBanner`, `color.text.errorOnBanner` |
| Borda de campo | #8c8780 | `color.border.default` |
| Divisor e contorno de cartão | #e2deda | `color.border.divider` |
| Selo Inativo | #EDE9E4 | `color.surface.neutral` |
| Selo Ativo, Entrada | #3e6e4a | `color.feedback.success` |
| Ícone de estado | #33575D | `color.icon.state` |
| Aba inativa e selecionada | #B7B2AC, #ee8279 | `color.text.onBrandMuted`, `color.text.tabSelected` |

Falta no app: `color/text/placeholderError` (#66625e, nó `209:2039`), ainda sem aprovação. Até lá, usar `color.text.placeholder` e medir o campo em erro.

Raios `radius.sm`, `radius.md`, `radius.dialog`, `radius.pill`; espaçamentos observados: conteúdo com 16 (`spacing.md`), 10 entre cartões (`spacing.s10`), 12 entre campos (`spacing.s12`). Tipografia: `typography.appBarTitle`, `cardTitle`, `body`, `rowLabel`, `rowValue`, `badge`, `fieldLabel`, `input`, `banner`, `stateTitle`, `button`, `tabLabel`.

Primário sobre petro fica perto de 2,2:1: não usar.

Medidas lidas na árvore de nós (frame de 362):

| Elemento | Medida |
| --- | --- |
| Cabeçalho, barra de abas | 358 × 56, 358 × 62 |
| Seletor, busca, botão inferior | 326 × 50, 326 × 46, 326 × 50 |
| Cartão de serviço | 326 × 99 |
| Cartão de peça | 326 × 164; 171 com estoque baixo |
| Botão compacto de P10 | 300 × 44 |
| Campo, campo com erro | 326 × 70; 91 (106 em M4, erro e ajuda) |
| Alternância | 326 × 56 |
| Diálogo, botões do diálogo | 310 × 219, 270 × 50 |
| Faixa de sucesso | 326 × 44 |
| Ícone de estado, mensagem, botões de estado | círculo 72, 289 de largura, 288 × 50 com 10 entre eles |
| Linha de movimentação | 326 × 84, 12 entre linhas |
| Rodapé fixo de formulário de peça | 358 × 145 |
| Selo de estoque baixo | 126 × 25 |

Componentes no Figma: selo `191:4124`, cartão de serviço `192:4154`, cartão de peça `192:4185`, seletor `193:4158`, alternância `198:4357`, diálogo `198:4358`, linha de movimentação `202:5048`.

## 9. Ícones (Ionicons)

| Uso | Nome |
| --- | --- |
| Perfil no cabeçalho | `person-outline` |
| Voltar | `chevron-back` |
| Busca | `search-outline` |
| Aba Catálogo e vazios | `cube-outline` |
| Selo Inativo | `pause` |
| Selo Estoque baixo, erro de campo, faixa de erro | `warning-outline` |
| Aviso de inativo | `information-circle-outline` |
| Sucesso | `checkmark-circle-outline` |
| Falha de conexão (o frame desenha wifi cortado) | `cloud-offline-outline` |

Ícones ao lado de texto são decorativos: ocultos do leitor de tela.

## 10. Componentes (F40 antes de novo)

Caminhos em `apps/mobile/src/components/`.

Reuso sem mudança: `ui/button`, `ui/search-field` (`maxLength` 100), `ui/inline-notice`, `ui/screen-header`, `ui/read-only-field`, `ui/screen-container`, `ui/screen-footer`, `ui/form-actions`, `ui/detail-scroll`, `ui/section-title`, `menu/menu-tab-bar`.

Variante de componente existente:

| Componente | Mudança | Motivo |
| --- | --- | --- |
| `ui/status-badge` | tons `lowStock`, `active`, `inactive` e ícone | os tons atuais não cobrem os selos |
| `ui/text-field` | `required`; ícone no erro; manter a ajuda junto do erro | M4 e M9 mostram erro e ajuda ao mesmo tempo |
| `ui/state-view` | `actionVariant` no vazio | "Limpar busca" é secundário em S5 e P5 |
| `ui/error-state` | layout dentro da área de conteúdo | S4, P4 e P15 mantêm cabeçalho, seletor e botões logo abaixo da mensagem |
| `ui/confirm-dialog` | confirmar em cima, sem X | S12 (Q6) |
| `ui/inline-alert` | ícone de triângulo e variante informativa | faixas de erro e aviso de S11 |
| `ui/button` | tamanho compacto, área de toque 48 | "Movimentar estoque" em P1 e P10 |
| `ui/header-icon-button` | 44 ou mais | Q7 |

Novos (nenhum existente resolve):

| Componente | Frame | Justificativa |
| --- | --- | --- |
| `ui/list-card` | S1, P1 | cartão tocável com ação irmã; não há cartão de lista genérico nas peças listadas |
| `catalogo/service-card` | `192:4154` | composição de domínio |
| `catalogo/part-card` | `192:4185` | composição de domínio com selo e ação |
| `ui/segmented-control` | `193:4158` | não há seletor; atende seção (abas) e tipo (opções) |
| `ui/toggle-row` | `198:4357` | não há interruptor; o toque pede confirmação antes de mudar o valor |
| `catalogo/movement-row` | `202:5048` | linha de histórico sem equivalente |

## 11. Comportamento responsivo

| Largura | Regra |
| --- | --- |
| 360 | igual ao frame: uma coluna, margem 16, botão de cadastro fixo acima das abas |
| 768 | conteúdo centrado até `layout.contentMaxWidth` (560); abas até `layout.tabBarMaxWidth` (480); diálogo até 320 |
| 1280 | mesma coluna centrada; sem segunda coluna |

Cartões crescem em altura com o texto (nada de altura fixa). Com fonte ampliada em 200%, os três segmentos e o par nome e selo quebram linha sem cortar. Formulários rolam; o rodapé fixo não pode cobrir o campo focado com o teclado aberto. Só há frames em 362: 768 e 1280 são regra proposta.

## 12. Acessibilidade (WCAG 2.2 AA)

Foco, na ordem:

| Tela | Ordem |
| --- | --- |
| Lista | título, perfil, seletor, busca, cartões (em peças: cartão e depois "Movimentar estoque"), botão de cadastro, abas |
| Formulário | voltar, título, faixa de erro, campos, alternância, botão principal, cancelar |
| Movimentação | voltar, título, resumo, tipo, quantidade, saldo resultante, motivo, histórico, registrar, cancelar |
| Diálogo | título, mensagem, "Inativar serviço", "Voltar"; foco preso enquanto aberto e devolvido à alternância ao fechar |

Alvo de toque: mínimo 44 nos frames; usar `minTouchTarget` (48) no app. "Movimentar estoque" é irmão do corpo do cartão, nunca filho.

O que o leitor de tela anuncia:

| Elemento | Anúncio |
| --- | --- |
| Perfil | "Perfil do usuário, botão" |
| Seletor de seção | "Seção do catálogo, Serviços, aba, selecionada" |
| Busca | "Buscar serviço, campo de busca" |
| Cartão de serviço | "Troca de óleo, Ativo, Mão de obra, R$ 80,00, Tempo estimado: 1 hora, botão, abre a edição" |
| Cartão de peça | "Pastilha de freio, Estoque baixo, Código PF-2045, Em estoque: 3 un. · mínimo 5 un., Preço de venda, R$ 120,00, botão, abre a edição" |
| Ação do cartão | "Movimentar estoque, Pastilha de freio, botão" |
| Campo com erro | rótulo, "obrigatório", valor, "inválido" e a mensagem |
| Tipo | "Tipo de movimentação, grupo de opções, Saída, selecionada" |
| Alternância | "Situação do serviço: Ativo, interruptor, ligado" |
| Envio | "Salvando…, botão, ocupado e indisponível" |
| Faixa de erro | anunciada na hora (`assertive`); `InlineAlert` usa `polite` hoje, ajustar |
| Sucesso e aviso | `polite` |
| Carregando | anunciado uma vez; o desenho fica oculto |
| Linha do histórico | "Item do histórico: Saída, −4 un., Uso em OS-0002, 23/11/2026" |

Texto alternativo: não há imagem de conteúdo. Situação e tipo nunca dependem só de cor (há texto, ícone, sinal e borda tracejada no cartão inativo). Foco visível conforme a folha `251:921`.

Badge de estoque mínimo: aparece quando a API devolve `estoqueBaixo` (saldo menor ou igual ao mínimo; "4 un. · mínimo 4 un." é baixo). O app não recalcula. Aparece no cartão da lista e no resumo após movimentar (M7).

Medições registradas no F27 em 2026-11-24, não refeitas por mim: texto mínimo 4,68:1; ícones 3,56:1. Leitor de tela real não foi testado.

## 13. LGPD

Não há dado pessoal novo na tela. O motivo é texto livre e pode receber dado pessoal: não vai para log, rota nem armazenamento do aparelho. O `usuario` do histórico é descartado na leitura. Base legal registrada no PRD: art. 7º, IX. Prazo de retenção em aberto (D6: enquanto a peça existir, ou 5 anos).

## 14. Verificação

`node --test docs/design/f36-spec.test.mjs`, a partir de `projects/app-mecanica-sao-jorge`.

Cobre: os 49 nós e seus links, tokens citados contra `tokens.ts`, contraste dos pares de cor, nomes de ícone, componentes reutilizados, chaves de erro contra API e app, e a regra de tempo obrigatório. Não cobre: fidelidade visual, textos contra o Figma (conferidos a olho), comportamento no aparelho e leitor de tela.
