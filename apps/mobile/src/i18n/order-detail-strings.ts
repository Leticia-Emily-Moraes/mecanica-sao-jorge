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
} as const;
