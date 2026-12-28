/** Textos de Pagamentos pendentes (F54, `docs/design/F54-especificacao-pagamentos-pendentes.md`). */
export const paymentsStrings = {
  'inicio.pagamentos.titulo': 'Pagamentos pendentes',
  'inicio.pagamentos.quantidade': '{n} parcelas',
  'inicio.pagamentos.quantidadeUma': '1 parcela',
  'inicio.pagamentos.resumo.total': 'Total a receber',
  'inicio.pagamentos.resumo.atraso': 'Em atraso',
  'inicio.pagamentos.resumo.nota': 'O valor em atraso já está incluído no total.',
  'inicio.pagamentos.resumo.falado':
    'Total a receber, {total}. Em atraso, {atraso}, já incluído no total.',
  'inicio.pagamentos.resumo.erroTitulo': 'Não foi possível carregar os totais',
  'inicio.pagamentos.resumo.tentarRotulo': 'Tentar novamente, carregar os totais',
  'inicio.pagamentos.linha.meta': 'OS #{numero} · vence {data}',
  'inicio.pagamentos.linha.metaParcelada': 'OS #{numero} · {parcela}/{parcelas} · vence {data}',
  'inicio.pagamentos.linha.falado':
    '{cliente}, ordem de serviço {numero}, vence em {data}, {valor}, {status}.',
  'inicio.pagamentos.linha.faladoParcelada':
    '{cliente}, ordem de serviço {numero}, parcela {parcela} de {parcelas}, vence em {data}, {valor}, {status}.',
  'inicio.pagamentos.status.atrasado': 'Atrasado',
  'inicio.pagamentos.status.parcial': 'Parcial',
  'inicio.pagamentos.status.pendente': 'Pendente',
  'inicio.pagamentos.carregando': 'Carregando pagamentos…',
  'inicio.pagamentos.carregado': 'Pagamentos carregados.',
  'inicio.pagamentos.vazio.titulo': 'Não há valores pendentes',
  'inicio.pagamentos.vazio.texto': 'Quando houver parcelas a receber, elas aparecem aqui.',
  'inicio.pagamentos.erro.titulo': 'Não foi possível carregar os pagamentos',
  'inicio.pagamentos.erro.mensagem': 'Verifique a internet da oficina e tente de novo.',
  'inicio.pagamentos.erro.tentar': 'Tentar novamente',
  'inicio.pagamentos.erro.tentarRotulo': 'Tentar novamente, carregar os pagamentos',
  'inicio.pagamentos.mais.carregando': 'Carregando mais parcelas…',
  'inicio.pagamentos.mais.erro': 'Não foi possível carregar mais parcelas.',
  'inicio.pagamentos.mais.tentarRotulo': 'Tentar novamente, carregar mais parcelas',
  'inicio.pagamentos.falhaAtualizar': 'Não foi possível atualizar os pagamentos.',
} as const;
