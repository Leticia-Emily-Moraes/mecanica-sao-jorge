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
} as const;
