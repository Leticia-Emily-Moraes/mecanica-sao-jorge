import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ListCard } from '@/components/ui/list-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatarMoeda } from '@/formatters/currency';
import { t } from '@/i18n/strings';
import type { PecaResumo } from '@/services/parts-types';

import { styles } from './part-card.styles';

export interface PartCardProps {
  readonly peca: PecaResumo;
  readonly onMovimentar: (peca: PecaResumo) => void;
}

/** O corpo não é tocável: a edição de peça espera a origem do custo atual (B2 do PRD). */
export function PartCard({ peca, onMovimentar }: PartCardProps): ReactElement {
  const alerta = peca.estoqueBaixo ? t('catalogo.pecas.estoqueBaixo') : null;
  const codigo = t('catalogo.pecas.card.codigo', { codigo: peca.codigo });
  const estoque = t('catalogo.pecas.card.estoque', {
    quantidade: peca.quantidadeEstoque,
    minimo: peca.estoqueMinimo,
  });
  const rotuloPreco = t('catalogo.pecas.card.preco');
  const preco = formatarMoeda(peca.precoVenda);

  return (
    <ListCard
      accessibilityLabel={[peca.nome, alerta, codigo, estoque, rotuloPreco, preco]
        .filter((parte) => parte !== null)
        .join(', ')}
      footer={
        <Button
          label={t('catalogo.pecas.card.movimentar')}
          accessibilityLabel={t('catalogo.pecas.card.movimentarAcessivel', { nome: peca.nome })}
          onPress={() => onMovimentar(peca)}
          variant="secondary"
          compact
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.name}>{peca.nome}</Text>
        {alerta === null ? null : <StatusBadge label={alerta} tone="lowStock" />}
      </View>
      <Text style={styles.secondary}>{codigo}</Text>
      <Text style={styles.secondary}>{estoque}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.secondary}>{rotuloPreco}</Text>
        <Text style={styles.value}>{preco}</Text>
      </View>
    </ListCard>
  );
}
