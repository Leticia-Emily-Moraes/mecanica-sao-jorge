import type { OperacaoDeItem } from '@/hooks/use-order-item-editor';
import type { ErroDoItem } from '@/hooks/use-order-item-mutations';
import { type ChaveTexto, t } from '@/i18n/strings';

const TEXTO_DA_FALHA: Readonly<Record<OperacaoDeItem, ChaveTexto>> = {
  servico: 'os.detalhe.item.adicionar.erroServico',
  peca: 'os.detalhe.item.adicionar.erroPeca',
  remocao: 'os.detalhe.item.remover.erro',
};

/** Recusas com texto do app; as demais mostram o que a API disse. */
const TEXTO_DA_RECUSA: Readonly<Record<string, ChaveTexto>> = {
  ESTOQUE_INSUFICIENTE: 'os.detalhe.erro.estoque',
  SERVICO_INATIVO: 'os.detalhe.erro.itemInativo',
  PECA_INATIVA: 'os.detalhe.erro.itemInativo',
  SERVICO_NAO_ENCONTRADO: 'os.detalhe.erro.itemNaoExiste',
  PECA_NAO_ENCONTRADA: 'os.detalhe.erro.itemNaoExiste',
  OS_STATUS_NAO_EDITAVEL: 'os.detalhe.erro.statusNaoEditavel',
  OS_VALOR_ACIMA_DO_LIMITE: 'os.detalhe.erro.valorLimite',
  OS_DESCONTO_IMPEDE_REMOCAO: 'os.detalhe.item.remover.descontoImpede',
};

export function mensagemDoErroDoItem(erro: ErroDoItem, operacao: OperacaoDeItem): string {
  switch (erro.tipo) {
    case 'recusado': {
      const chave = erro.codigo === null ? undefined : TEXTO_DA_RECUSA[erro.codigo];
      return chave === undefined ? (erro.mensagem ?? t(TEXTO_DA_FALHA[operacao])) : t(chave);
    }
    case 'conflito':
      return t('os.detalhe.erro.gravacaoSimultanea');
    case 'semConfirmacao':
      return t('os.detalhe.item.semConfirmacao');
    case 'quantidadeInvalida':
      return t('os.detalhe.item.quantidade.invalida');
    case 'falha':
      return t(TEXTO_DA_FALHA[operacao]);
  }
}
