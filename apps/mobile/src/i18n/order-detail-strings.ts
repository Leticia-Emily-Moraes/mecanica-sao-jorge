/**
 * F55 · Detalhe da OS. Chaves e textos de docs/design/F28-textos-i18n.md; o que
 * não está lá é texto novo, de docs/design/F55-especificacao-os-detalhe.md
 * (seção 8), marcado com "F55".
 */
export const orderDetailStrings = {
  'os.detalhe.voltar.rotulo': 'Voltar', // F55
  'os.detalhe.titulo': 'Ordem de serviço', // F55
  'os.detalhe.cliente': 'Cliente',
  'os.detalhe.veiculo': 'Veículo',
  'os.detalhe.veiculo.valor': '{placa} · {modelo}', // F55
  'os.detalhe.abertaEm': 'Aberta em',
  'os.detalhe.previsao': 'Previsão',
  'os.detalhe.problema': 'Problema',
  'os.detalhe.servicos': 'Serviços',
  'os.detalhe.pecas': 'Peças',
  'os.detalhe.valorCongelado': 'Valores congelados na venda: não mudam se o catálogo mudar.',
  'os.detalhe.item.calculo': '{quantidade} × {valor}',
  /** F55: o item é lido como um bloco só pelo leitor de tela. */
  'os.detalhe.item.rotulo': '{nome}, {quantidade} vezes {valor}, total {subtotal}, valor congelado',
  'os.detalhe.servicos.vazio': 'Nenhum serviço adicionado ainda.',
  'os.detalhe.pecas.vazio': 'Nenhuma peça adicionada ainda.',
  'os.detalhe.servicos.vazioFinal': 'Nenhum serviço adicionado.',
  'os.detalhe.pecas.vazioFinal': 'Nenhuma peça adicionada.',
  'os.detalhe.desconto.rotulo': 'Desconto',
  'os.detalhe.desconto.valor': '− {valor}', // F55
  'os.detalhe.total': 'Total',
  'os.desconto.editar': 'Editar desconto',
  'os.desconto.editar.texto': 'Editar', // F55
  'os.desconto.titulo': 'Desconto da OS #{numero}',
  'os.desconto.campo.rotulo': 'Desconto (R$)',
  'os.desconto.aviso':
    'O desconto vale em reais e não pode passar da soma de serviços e peças ({maximo}).',
  'os.desconto.salvar': 'Salvar desconto',
  'os.desconto.salvando': 'Salvando…',
  'os.desconto.cancelar': 'Cancelar',
  'os.desconto.sucesso': 'Desconto salvo.', // F55
  'os.desconto.erro.salvar': 'Não foi possível salvar o desconto. O valor digitado foi mantido.',
  'os.desconto.erro.invalido': 'Informe um valor igual ou maior que zero, com até 2 casas.', // F55
  'os.desconto.erro.acimaDoMaximo': 'O desconto não pode ser maior que {maximo}.',
  'os.desconto.erro.resumo': 'Corrija o desconto. Enquanto ele for inválido, o total não muda.',
  'os.detalhe.parcelas.titulo': 'Parcelas',
  'os.detalhe.parcelas.aviso': 'As parcelas ficam disponíveis quando a OS for finalizada.',
  'os.detalhe.parcelas.cancelada':
    'OS cancelada não tem parcelas. Parcelas existem só para OS finalizada ou entregue.',
  'os.detalhe.finalizada.aviso': 'OS finalizada: aguardando a entrega ao cliente.',
  'os.detalhe.entregue.aviso':
    'OS entregue: o status é final. Não é possível alterar o status nem os itens.',
  'os.detalhe.cancelada.avisoSemMotivo': 'Esta OS foi cancelada e não pode ser alterada.', // F55
  'os.detalhe.carregando': 'Carregando a OS…',
  'os.detalhe.erro.titulo': 'Não foi possível carregar a OS',
  'os.detalhe.erro.voltar': 'Voltar para a lista',
  'os.detalhe.erroAtualizar': 'Não foi possível atualizar. A OS pode estar desatualizada.', // F55
  'os.detalhe.naoEncontrada.titulo': 'OS não encontrada', // F55
  'os.detalhe.naoEncontrada.descricao': 'Ela pode ter sido removida ou o endereço está errado.', // F55
  'os.lista.cartao.dica': 'Abre o detalhe da OS', // F55

  'os.detalhe.alterarStatus': 'Alterar status',
  'os.status.titulo': 'Alterar status',
  'os.status.atual': 'OS #{numero} · Status atual',
  'os.status.atual.rotulo': 'OS #{numero}, status atual: {status}', // F55
  'os.status.proximo': 'Escolha o próximo status',
  'os.status.emAnalise.ajuda': 'A oficina está avaliando o problema do veículo.',
  'os.status.aguardandoPeca.ajuda': 'A OS fica parada até a peça chegar.',
  'os.status.emAndamento.ajuda': 'O serviço está sendo feito.',
  'os.status.finalizada.ajuda': 'O serviço terminou. As parcelas passam a ficar disponíveis.',
  'os.status.entregue.ajuda': 'O veículo foi entregue ao cliente. Depois disso a OS não muda mais.',
  'os.status.cancelada.ajudaSemMotivo': 'Encerra a OS. Não dá para voltar atrás.', // F55
  'os.status.opcao.rotulo': '{status}. {ajuda}', // F55
  'os.status.confirmar': 'Confirmar transição',
  'os.status.desistir': 'Cancelar',
  'os.status.salvando': 'Salvando…',
  'os.status.sucesso': 'Status alterado para {status}.',
  'os.status.erro.salvar':
    'Não foi possível alterar o status. Sua escolha foi mantida. Tente de novo.',
  'os.status.erro.transicao': 'Essa mudança de status não é mais permitida. Atualizamos as opções.', // F55
  'os.status.erro.carregar': 'Não foi possível carregar as opções de status.', // F55
  'os.status.carregando': 'Carregando opções de status…', // F55
  'os.status.escolha.obrigatoria': 'Escolha o próximo status.', // F55
  'os.status.final.aviso':
    'Esta OS foi entregue e não tem próximo status. OS entregues ou canceladas ficam só para consulta.',
  'os.status.voltar': 'Voltar para a OS',
  'os.cancelar.titulo': 'Cancelar OS',
  'os.cancelar.aviso':
    'Cancelar encerra a OS. Depois disso ela fica só para consulta e não volta a ser editada.',
  'os.cancelar.confirmar': 'Confirmar',
  'os.cancelar.voltar': 'Voltar',
  'os.status.cancelar.salvando': 'Cancelando OS…', // F55
  'os.detalhe.erro.gravacaoSimultanea':
    'Outra pessoa alterou esta OS. Confira os dados e tente de novo.', // F55

  'os.detalhe.adicionarServico': 'Adicionar serviço',
  'os.detalhe.adicionarPeca': 'Adicionar peça',
  'os.detalhe.item.servico.rotulo': 'Serviço *',
  'os.detalhe.item.peca.rotulo': 'Peça *',
  'os.detalhe.item.quantidade.rotulo': 'Quantidade *',
  'os.detalhe.item.valorCongeladoServico':
    'Valor congelado nesta OS: {valor} (preço do catálogo hoje).',
  'os.detalhe.item.valorCongeladoPeca':
    'Valor congelado nesta OS: {quantidade} × {valor} = {total} (preço do catálogo hoje)',
  'os.detalhe.item.adicionar.confirmar': 'Adicionar à OS',
  'os.detalhe.item.adicionar.cancelar': 'Cancelar',
  'os.detalhe.item.adicionar.salvando': 'Adicionando…',
  'os.detalhe.item.adicionar.erroServico':
    'Não foi possível adicionar o serviço. Nada mudou na OS.',
  'os.detalhe.item.adicionar.erroPeca': 'Não foi possível adicionar a peça. Nada mudou na OS.',
  'os.detalhe.item.servico.placeholder': 'Escolher serviço', // F55
  'os.detalhe.item.peca.placeholder': 'Escolher peça', // F55
  'os.detalhe.item.servico.busca': 'Buscar serviço', // F55
  'os.detalhe.item.peca.busca': 'Buscar peça', // F55
  'os.detalhe.item.opcao': '{nome} · {valor}', // F55
  'os.detalhe.item.catalogo.carregando': 'Carregando o catálogo…', // F55
  'os.detalhe.item.catalogo.erro': 'Não foi possível carregar o catálogo.', // F55
  'os.detalhe.item.catalogo.semResultado': 'Nenhum item encontrado.', // F55
  'os.detalhe.item.catalogoVazio.servico': 'Nenhum serviço ativo no catálogo.', // F55
  'os.detalhe.item.catalogoVazio.peca': 'Nenhuma peça no catálogo.', // F55
  'os.detalhe.item.escolher.servico': 'Escolha o serviço.', // F55
  'os.detalhe.item.escolher.peca': 'Escolha a peça.', // F55
  'os.detalhe.item.quantidade.invalida': 'Informe um número inteiro maior que zero.', // F55
  'os.detalhe.item.semConfirmacao':
    'Não foi possível confirmar se a mudança entrou. Confira a OS antes de tentar de novo.', // F55
  'os.detalhe.item.adicionado': 'Item adicionado à OS.', // F55
  'os.detalhe.item.removido': 'Item removido da OS.', // F55
  'os.detalhe.item.removendo': 'Removendo…', // F55
  'os.detalhe.item.remover.rotulo': 'Remover {item}', // F55
  'os.detalhe.item.remover.titulo': 'Remover item?',
  'os.detalhe.item.remover.descricao':
    '“{item}” ({quantidade} × {valor}) sai da OS. O total passa de {totalAtual} para {totalNovo}.',
  'os.detalhe.item.remover.descricaoSemTotal': '“{item}” ({quantidade} × {valor}) sai da OS.', // F55
  'os.detalhe.item.remover.confirmar': 'Remover item',
  'os.detalhe.item.remover.manter': 'Manter item',
  'os.detalhe.item.remover.erro':
    'Não foi possível remover o item. A OS não foi alterada. Tente de novo.',
  'os.detalhe.item.remover.descontoImpede':
    'Não é possível remover: o desconto ficaria maior que os itens. Reduza o desconto primeiro.', // F55
  'os.detalhe.total.anuncio': 'Total atualizado: {total}', // F55
  'os.detalhe.erro.estoque': 'Estoque insuficiente para esta quantidade.', // F55
  'os.detalhe.erro.itemInativo': 'Este item está inativo no catálogo. Escolha outro.', // F55
  'os.detalhe.erro.itemNaoExiste': 'Este item não existe mais. Atualizamos a tela.', // F55
  'os.detalhe.erro.statusNaoEditavel':
    'O status da OS mudou e ela não aceita mais alterações. Atualizamos a tela.', // F55
  'os.detalhe.erro.valorLimite': 'O total da OS passaria do limite permitido.', // F55
} as const;
