import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { ListCard } from '@/components/ui/list-card';
import { formatarMoeda } from '@/formatters/currency';
import { formatarDia } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { t } from '@/i18n/strings';
import type { Lancamento } from '@/services/financeiro-types';

import { styles } from './entry-card.styles';

export interface EntryCardProps {
  readonly lancamento: Lancamento;
  readonly onAbrir: (lancamento: Lancamento) => void;
}

/** Item da lista de lançamentos: o tipo vai em texto, e não há editar. */
export function EntryCard({ lancamento, onAbrir }: EntryCardProps): ReactElement {
  const entrada = lancamento.tipo === 'ENTRADA';
  const tipo = t(entrada ? 'fin.tipo.entrada' : 'fin.tipo.saida');
  const valor = formatarMoeda(lancamento.valor);
  const data = formatarDia(lancamento.data);
  const descricao = lancamento.descricao?.trim() || null;
  const numeroDaOs =
    lancamento.pagamentoId !== null && lancamento.ordemServicoId !== null
      ? formatarNumeroDaOs(lancamento.ordemServicoId)
      : null;
  // Sem descrição, o título diz a origem; o número da OS aparece uma vez só.
  const titulo =
    descricao ??
    (numeroDaOs === null
      ? t('fin.lancamentos.tituloManual')
      : t('fin.lancamentos.tituloPagamento', { numero: numeroDaOs }));
  let origem = t('fin.lancamentos.origemManual');
  if (numeroDaOs !== null) {
    origem =
      descricao === null
        ? t('fin.lancamentos.origemPagamentoSemNumero')
        : t('fin.lancamentos.origemPagamento', { numero: numeroDaOs });
  }

  return (
    <ListCard
      accessibilityLabel={t('fin.lancamentos.falado', {
        tipo,
        sinal: t(entrada ? 'fin.sinal.mais' : 'fin.sinal.menos'),
        valor,
        descricao: titulo,
        data,
        origem,
      })}
      onPress={() => onAbrir(lancamento)}
    >
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text style={styles.title}>{titulo}</Text>
          <Text style={styles.support}>{t('fin.lancamentos.tipoData', { tipo, data })}</Text>
          <Text style={styles.support}>{origem}</Text>
        </View>
        <Text style={styles.value}>
          {t(entrada ? 'fin.valor.entrada' : 'fin.valor.saida', { valor })}
        </Text>
      </View>
    </ListCard>
  );
}
