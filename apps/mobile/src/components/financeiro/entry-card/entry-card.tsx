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
  const origem =
    lancamento.pagamentoId !== null && lancamento.ordemServicoId !== null
      ? t('fin.lancamentos.origemPagamento', {
          numero: formatarNumeroDaOs(lancamento.ordemServicoId),
        })
      : t('fin.lancamentos.origemManual');

  return (
    <ListCard
      accessibilityLabel={t('fin.lancamentos.falado', {
        tipo,
        sinal: t(entrada ? 'fin.sinal.mais' : 'fin.sinal.menos'),
        valor,
        descricao: descricao ?? t('fin.lancamentos.semDescricao'),
        data,
        origem,
      })}
      onPress={() => onAbrir(lancamento)}
    >
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text style={descricao === null ? styles.noDescription : styles.title}>
            {descricao ?? t('fin.lancamentos.semDescricao')}
          </Text>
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
