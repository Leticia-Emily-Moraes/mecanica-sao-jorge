# F28 · Textos de interface e chaves de i18n

Uma chave por texto de interface dos frames da seção `170:2912`. Reaproveita os nomes já usados nas anotações de acessibilidade. `{…}` é valor variável (nome, número, data, moeda), formatado com `Intl` em pt-BR.

Fora do dicionário: dados fictícios (nomes, placas, veículos, serviços, peças, motivo digitado), valores isolados, rótulos dos frames no canvas e o quadro T7 (documentação, não é tela).

As chaves ficam neste arquivo, e o cartão de anotação de cada tela cita as chaves dos textos dela (o T7 é referência). `os.desconto.editar` é nome acessível, sem texto visível.

| Chave | Texto |
|---|---|
| `os.lista.titulo` | Ordens de Serviço |
| `os.lista.busca.placeholder` | Buscar por cliente ou placa |
| `os.lista.filtro.todas` | Todas |
| `os.status.aberta.filtro` | Aberta |
| `os.status.emAnalise.filtro` | Em análise |
| `os.status.aguardandoPeca.filtro` | Aguardando peça |
| `os.lista.filtro.emAndamento` | Em andamento |
| `os.status.finalizada.filtro` | Finalizada |
| `os.status.entregue.filtro` | Entregue |
| `os.status.cancelada.filtro` | Cancelada |
| `os.status.aberta` | ABERTA |
| `os.status.emAnalise` | EM ANÁLISE |
| `os.status.aguardandoPeca` | AGUARDANDO PEÇA |
| `os.status.emAndamento` | EM ANDAMENTO |
| `os.status.finalizada` | FINALIZADA |
| `os.status.entregue` | ENTREGUE |
| `os.status.cancelada` | CANCELADA |
| `os.cartao.numero` | OS #{numero} |
| `os.lista.nova` | Nova OS |
| `app.abas.ordens` | Ordens |
| `app.abas.clientes` | Clientes |
| `app.abas.catalogo` | Catálogo |
| `app.abas.financeiro` | Financeiro |
| `os.lista.vazio.titulo` | Nenhuma ordem de serviço |
| `os.lista.vazio.descricao` | Abra a primeira OS para acompanhar prazo e valor do serviço. |
| `os.lista.vazio.acao` | Abrir primeira OS |
| `os.lista.carregando` | Carregando ordens de serviço… |
| `os.lista.erro.titulo` | Não foi possível carregar |
| `app.erro.internet` | Verifique a internet da oficina e tente de novo. |
| `app.erro.tentarNovamente` | Tentar novamente |
| `os.lista.filtro.vazio.titulo` | Nenhuma OS cancelada |
| `os.lista.filtro.vazio.descricao` | Não há ordens com este status no momento. |
| `os.lista.filtro.vazio.emAndamento` | Nenhuma OS em andamento |
| `os.lista.filtro.vazio.mudou` | A OS #{numero} passou para Finalizada. Não há outras ordens neste filtro. |
| `os.lista.filtro.limpar` | Limpar filtro |
| `os.lista.busca.semResultado.titulo` | Nenhuma OS para “{termo}” |
| `os.lista.busca.semResultado.descricao` | Confira o nome do cliente ou a placa digitada. |
| `os.lista.busca.limpar` | Limpar busca |
| `os.criar.titulo` | Nova OS |
| `os.criar.cliente.rotulo` | Cliente * |
| `os.criar.cliente.placeholder` | Selecione o cliente |
| `os.criar.veiculo.rotulo` | Veículo * |
| `os.criar.veiculo.placeholder` | Selecione o veículo |
| `os.criar.veiculo.dependeCliente` | Escolha o cliente primeiro |
| `os.criar.veiculo.nenhum` | Nenhum veículo cadastrado |
| `os.criar.problema.rotulo` | Descrição do problema * |
| `os.criar.problema.placeholder` | Descreva o problema relatado |
| `os.criar.previsao.rotulo` | Previsão de entrega * |
| `os.criar.previsao.placeholder` | dd/mm/aaaa |
| `os.criar.aviso.statusInicial` | A OS começa com o status Aberta. Você poderá incluir serviços e peças depois. |
| `os.criar.aviso.semVeiculo` | {cliente} ainda não tem veículo. Cadastre o veículo para abrir a OS. |
| `os.criar.cadastrarVeiculo` | Cadastrar veículo |
| `os.criar.abrir` | Abrir OS |
| `os.criar.cancelar` | Cancelar |
| `os.criar.abrindo` | Abrindo OS… |
| `os.criar.erro.resumo.um` | Corrija 1 campo destacado para abrir a OS. |
| `os.criar.erro.resumo.varios` | Corrija os {quantidade} campos destacados para abrir a OS. |
| `os.criar.erro.clienteObrigatorio` | Escolha o cliente. |
| `os.criar.erro.veiculoObrigatorio` | Escolha o veículo do cliente. |
| `os.criar.erro.problemaObrigatorio` | Informe a descrição do problema. |
| `os.criar.erro.previsaoObrigatoria` | Informe a previsão de entrega. |
| `os.criar.erro.previsaoPassada` | A previsão não pode ser anterior a hoje ({data}). |
| `os.criar.erro.salvar` | Não foi possível abrir a OS. Seus dados foram mantidos. Tente de novo. |
| `os.criar.carregando` | Carregando clientes e veículos… |
| `os.criar.erro.carregar.titulo` | Não foi possível carregar clientes e veículos |
| `os.criar.sucesso.titulo` | OS aberta |
| `os.criar.sucesso.mensagem` | OS #{numero} aberta com sucesso. |
| `os.criar.sucesso.acaoDetalhe` | Ver detalhe da OS |
| `os.criar.sucesso.acaoLista` | Voltar para a lista |
| `os.detalhe.cliente` | Cliente |
| `os.detalhe.veiculo` | Veículo |
| `os.detalhe.abertaEm` | Aberta em |
| `os.detalhe.previsao` | Previsão |
| `os.detalhe.problema` | Problema |
| `os.detalhe.alterarStatus` | Alterar status |
| `os.detalhe.servicos` | Serviços |
| `os.detalhe.pecas` | Peças |
| `os.detalhe.valorCongelado` | Valores congelados na venda: não mudam se o catálogo mudar. |
| `os.detalhe.item.calculo` | {quantidade} × {valor} |
| `os.detalhe.adicionarServico` | Adicionar serviço |
| `os.detalhe.adicionarPeca` | Adicionar peça |
| `os.detalhe.desconto.rotulo` | Desconto |
| `os.detalhe.desconto.acao` | Editar |
| `os.detalhe.total` | Total |
| `os.detalhe.parcelas.titulo` | Parcelas |
| `os.detalhe.parcelas.aviso` | As parcelas ficam disponíveis quando a OS for finalizada. |
| `os.detalhe.parcelas.cancelada` | OS cancelada não tem parcelas. Parcelas existem só para OS finalizada ou entregue. |
| `os.detalhe.servicos.vazio` | Nenhum serviço adicionado ainda. |
| `os.detalhe.pecas.vazio` | Nenhuma peça adicionada ainda. |
| `os.detalhe.servicos.vazioFinal` | Nenhum serviço adicionado. |
| `os.detalhe.pecas.vazioFinal` | Nenhuma peça adicionada. |
| `os.detalhe.entregue.aviso` | OS entregue: o status é final. Não é possível alterar o status nem os itens. |
| `os.detalhe.entregue.avisoCurto` | OS entregue: não é possível alterar o status nem os itens. |
| `os.detalhe.cancelada.aviso` | OS cancelada em {data}. Motivo: {motivo}. O status é final e não pode ser alterado. |
| `os.detalhe.finalizada.aviso` | OS finalizada: aguardando a entrega ao cliente. |
| `os.detalhe.carregando` | Carregando a OS… |
| `os.detalhe.erro.titulo` | Não foi possível carregar a OS |
| `os.detalhe.erro.voltar` | Voltar para a lista |
| `os.detalhe.item.remover.titulo` | Remover item? |
| `os.detalhe.item.remover.descricao` | “{item}” ({quantidade} × {valor}) sai da OS. O total passa de {totalAtual} para {totalNovo}. |
| `os.detalhe.item.remover.confirmar` | Remover item |
| `os.detalhe.item.remover.manter` | Manter item |
| `os.detalhe.item.remover.erro` | Não foi possível remover o item. A OS não foi alterada. Tente de novo. |
| `os.detalhe.item.servico.rotulo` | Serviço * |
| `os.detalhe.item.peca.rotulo` | Peça * |
| `os.detalhe.item.quantidade.rotulo` | Quantidade * |
| `os.detalhe.item.valorCongeladoServico` | Valor congelado nesta OS: {valor} (preço do catálogo hoje). |
| `os.detalhe.item.valorCongeladoPeca` | Valor congelado nesta OS: {quantidade} × {valor} = {total} (preço do catálogo hoje) |
| `os.detalhe.item.adicionar.confirmar` | Adicionar à OS |
| `os.detalhe.item.adicionar.cancelar` | Cancelar |
| `os.detalhe.item.adicionar.salvando` | Adicionando… |
| `os.detalhe.item.adicionar.erroServico` | Não foi possível adicionar o serviço. Nada mudou na OS. |
| `os.detalhe.item.adicionar.erroPeca` | Não foi possível adicionar a peça. Nada mudou na OS. |
| `os.desconto.editar` | Editar desconto |
| `os.desconto.titulo` | Desconto da OS #{numero} |
| `os.desconto.campo.rotulo` | Desconto (R$) |
| `os.desconto.aviso` | O desconto vale em reais e não pode passar da soma de serviços e peças ({maximo}). |
| `os.desconto.salvar` | Salvar desconto |
| `os.desconto.salvando` | Salvando… |
| `os.desconto.cancelar` | Cancelar |
| `os.desconto.erro.salvar` | Não foi possível salvar o desconto. O valor digitado foi mantido. |
| `os.desconto.erro.acimaDoMaximo` | O desconto não pode ser maior que {maximo}. |
| `os.desconto.erro.resumo` | Corrija o desconto. Enquanto ele for inválido, o total não muda. |
| `os.status.titulo` | Alterar status |
| `os.status.atual` | OS #{numero} · Status atual |
| `os.status.proximo` | Escolha o próximo status |
| `os.status.aguardandoPeca.ajuda` | A OS fica parada até a peça chegar. |
| `os.status.finalizada.ajuda` | O serviço terminou. As parcelas passam a ficar disponíveis. |
| `os.status.cancelada.ajuda` | Encerra a OS. O motivo é opcional e não dá para voltar atrás. |
| `os.status.emAnalise.ajuda` | A oficina está avaliando o problema do veículo. |
| `os.status.emAndamento.ajuda` | O serviço está sendo feito. |
| `os.status.entregue.ajuda` | O veículo foi entregue ao cliente. Depois disso a OS não muda mais. |
| `os.status.confirmar` | Confirmar transição |
| `os.status.final.aviso` | Esta OS foi entregue e não tem próximo status. OS entregues ou canceladas ficam só para consulta. |
| `os.status.voltar` | Voltar para a OS |
| `os.status.salvando` | Salvando… |
| `os.status.erro.salvar` | Não foi possível alterar o status. Sua escolha foi mantida. Tente de novo. |
| `os.status.sucesso` | Status alterado para {status}. |
| `os.status.semParcelamento` | Esta OS ainda não tem parcelamento definido. |
| `os.status.desistir` | Cancelar |
| `os.status.matriz.titulo` | Matriz de transições de status da OS (provisória até a F20) |
| `os.cancelar.titulo` | Cancelar OS |
| `os.cancelar.aviso` | Cancelar encerra a OS. Depois disso ela fica só para consulta e não volta a ser editada. |
| `os.cancelar.motivo` | Motivo do cancelamento (opcional) |
| `os.cancelar.confirmar` | Confirmar |
| `os.cancelar.voltar` | Voltar |
| `os.parcela.titulo` | Parcelas |
| `os.parcela.totalOs` | Total da OS |
| `os.parcela.recebido` | Recebido |
| `os.parcela.emAberto` | Em aberto |
| `os.parcela.numero` | Parcela {numero} de {total} |
| `os.parcela.venceEm` | Vence em {data} |
| `os.parcela.valorPrevisto` | Valor previsto |
| `os.parcela.pagoSaldo` | Pago {pago} · Saldo {saldo} |
| `os.parcela.status.pago` | PAGO |
| `os.parcela.status.atrasado` | ATRASADO |
| `os.parcela.status.parcial` | PARCIAL |
| `os.parcela.status.pendente` | PENDENTE |
| `os.parcela.registrarPagamento` | Registrar pagamento |
| `os.parcela.gerar.titulo` | Configurar parcelamento |
| `os.parcela.gerar.resumo` | OS #{numero} · Total |
| `os.parcela.gerar.numero` | Número de parcelas |
| `os.parcela.gerar.vencimento` | Primeiro vencimento |
| `os.parcela.gerar.previa` | Prévia das parcelas |
| `os.parcela.gerar.previaLinha` | {numero}/{total} · vence em {data} |
| `os.parcela.gerar.centavos` | Vencimentos mensais. A última parcela absorve a diferença de centavos. |
| `os.parcela.gerar.confirmar` | Gerar parcelas |
| `os.parcela.gerar.erro` | Não foi possível gerar as parcelas. Nada foi alterado. Tente de novo. |
| `os.parcela.vazio.titulo` | Esta OS ainda não tem parcelamento definido |
| `os.parcela.vazio.descricao` | Defina em quantas parcelas o cliente vai pagar. |
| `os.parcela.vazio.acao` | Configurar parcelamento |
| `os.parcela.carregando` | Carregando as parcelas… |
| `os.parcela.erro.titulo` | Não foi possível carregar as parcelas |
| `financeiro.pagamento.titulo` | Registrar pagamento |
| `financeiro.pagamento.resumo` | Parcela {numero} de {total} · {status} |
| `financeiro.pagamento.saldo` | Saldo {valor} |
| `financeiro.pagamento.valor.rotulo` | Valor do pagamento |
| `financeiro.pagamento.forma.rotulo` | Forma de pagamento |
| `financeiro.pagamento.forma.dinheiro` | Dinheiro |
| `financeiro.pagamento.forma.pix` | Pix |
| `financeiro.pagamento.forma.cartao` | Cartão |
| `financeiro.pagamento.forma.boleto` | Boleto |
| `financeiro.pagamento.registrar` | Registrar pagamento |
| `financeiro.pagamento.registrando` | Registrando… |
| `financeiro.pagamento.cancelar` | Cancelar |
| `financeiro.pagamento.semSaldo` | Esta parcela não tem saldo em aberto. Não há pagamento para registrar. |
| `financeiro.pagamento.erro.acimaDoSaldo` | O valor não pode ser maior que o saldo da parcela ({saldo}). |
| `financeiro.pagamento.erro.registrar` | Não foi possível registrar o pagamento. Seus dados foram mantidos. Tente de novo. |
| `financeiro.pagamento.erro.valorInvalido` | Informe um valor válido. |
| `financeiro.pagamento.erro.formaObrigatoria` | Selecione a forma de pagamento. |
| `financeiro.pagamento.erro.valorZero` | O valor precisa ser maior que R$ 0,00. |
| `financeiro.pagamento.sucessoTotal` | Parcela {numero} de {total}: PAGO. Recebido {recebido}, saldo {saldo}. |
| `financeiro.pagamento.sucessoParcial` | Parcela {numero} de {total}: PARCIAL. Recebido {recebido}, falta {saldo}. |
| `prototipo.foraDoRoteiro.titulo` | Fora do roteiro |
| `prototipo.foraDoRoteiro.descricao` | Este passo não faz parte do roteiro do protótipo. Nada foi alterado. |
| `prototipo.foraDoRoteiro.fechar` | Fechar |
