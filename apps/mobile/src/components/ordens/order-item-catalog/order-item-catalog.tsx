import type { ReactElement } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { PickerPanel } from '@/components/ui/picker-sheet';
import { SearchField } from '@/components/ui/search-field';
import { StateView } from '@/components/ui/state-view';
import { formatarMoeda } from '@/formatters/currency';
import {
  type OpcaoDeItem,
  type OrderItemOptions,
  type TipoDeItem,
  useOrderItemOptions,
} from '@/hooks/use-order-item-options';
import { type ChaveTexto, t } from '@/i18n/strings';

import { styles } from './order-item-catalog.styles';

const MAX_BUSCA = 100;

interface Textos {
  readonly titulo: ChaveTexto;
  readonly busca: ChaveTexto;
  readonly vazio: ChaveTexto;
}

const TEXTOS: Readonly<Record<TipoDeItem, Textos>> = {
  servico: {
    titulo: 'os.detalhe.item.servico.placeholder',
    busca: 'os.detalhe.item.servico.busca',
    vazio: 'os.detalhe.item.catalogoVazio.servico',
  },
  peca: {
    titulo: 'os.detalhe.item.peca.placeholder',
    busca: 'os.detalhe.item.peca.busca',
    vazio: 'os.detalhe.item.catalogoVazio.peca',
  },
};

export interface OrderItemCatalogProps {
  readonly tipo: TipoDeItem;
  readonly selectedId: number | null;
  readonly onSelect: (opcao: OpcaoDeItem) => void;
  readonly onClose: () => void;
}

/** Catálogo com busca para escolher o serviço ou a peça. */
export function OrderItemCatalog({
  tipo,
  selectedId,
  onSelect,
  onClose,
}: OrderItemCatalogProps): ReactElement {
  const opcoes = useOrderItemOptions(tipo);
  const { estado } = opcoes;
  const itens = estado.tipo === 'sucesso' ? estado.itens : [];
  const textos = TEXTOS[tipo];

  return (
    <PickerPanel
      title={t(textos.titulo)}
      closeLabel={t('os.criar.seletor.fechar')}
      options={itens.map(({ id, nome, valor }) => ({
        id,
        label: t('os.detalhe.item.opcao', { nome, valor: formatarMoeda(valor) }),
      }))}
      selectedId={selectedId}
      onSelect={(id) => {
        const escolhida = itens.find((item) => item.id === id);
        if (escolhida) {
          onSelect(escolhida);
        }
      }}
      onClose={onClose}
      onEndReached={
        estado.tipo === 'sucesso' && !estado.falhaAoCarregarMais ? opcoes.carregarMais : undefined
      }
      header={
        <SearchField
          value={opcoes.termo}
          onChangeText={opcoes.alterarTermo}
          onSubmit={opcoes.buscarAgora}
          onClear={opcoes.limpar}
          placeholder={t(textos.busca)}
          label={t(textos.busca)}
          clearLabel={t('os.lista.busca.limpar')}
          maxLength={MAX_BUSCA}
        />
      }
      empty={<Vazio opcoes={opcoes} mensagemVazio={t(textos.vazio)} />}
      footer={<Mais opcoes={opcoes} />}
    />
  );
}

function Vazio({
  opcoes,
  mensagemVazio,
}: {
  readonly opcoes: OrderItemOptions;
  readonly mensagemVazio: string;
}): ReactElement | null {
  const { tipo } = opcoes.estado;
  if (tipo === 'carregando') {
    return <StateView state="loading" loadingLabel={t('os.detalhe.item.catalogo.carregando')} />;
  }
  if (tipo === 'erroConexao') {
    return (
      <View style={styles.message}>
        <InlineAlert message={t('os.detalhe.item.catalogo.erro')} />
        <Button
          label={t('app.erro.tentarNovamente')}
          variant="secondary"
          onPress={opcoes.tentarNovamente}
        />
      </View>
    );
  }
  if (tipo === 'sucesso') {
    return null;
  }
  return (
    <View style={styles.message}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {tipo === 'vazio' ? mensagemVazio : t('os.detalhe.item.catalogo.semResultado')}
      </Text>
    </View>
  );
}

function Mais({ opcoes }: { readonly opcoes: OrderItemOptions }): ReactElement | null {
  const { estado } = opcoes;
  if (estado.tipo !== 'sucesso' || (!estado.carregandoMais && !estado.falhaAoCarregarMais)) {
    return null;
  }
  return (
    <View style={styles.message}>
      <Button
        label={t('os.lista.carregarMais')}
        variant="secondary"
        loading={estado.carregandoMais}
        loadingLabel={t('os.lista.carregarMais')}
        onPress={opcoes.carregarMais}
      />
    </View>
  );
}
