import { forwardRef, type ReactElement, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineAlert } from '@/components/ui/inline-alert';
import { PickerSheet } from '@/components/ui/picker-sheet';
import { SelectField, type SelectFieldHandle } from '@/components/ui/select-field';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import type { OpcoesDeVeiculo } from '@/hooks/use-order-vehicle-options';
import { type ChaveTexto, t } from '@/i18n/strings';
import type { VeiculoDaOs } from '@/services/orders-types';

import { styles } from './order-vehicle-field.styles';

export interface OrderVehicleFieldProps {
  readonly opcoes: OpcoesDeVeiculo;
  readonly veiculoId: number | null;
  /** Nome do cliente escolhido, para o aviso de cliente sem veículo. */
  readonly nomeDoCliente: string;
  readonly errorMessage?: string;
  readonly disabled: boolean;
  readonly onSelect: (veiculoId: number) => void;
  readonly onRetry: () => void;
}

const PLACEHOLDER: Record<Exclude<OpcoesDeVeiculo['tipo'], 'sucesso'>, ChaveTexto> = {
  semCliente: 'os.criar.veiculo.dependeCliente',
  carregando: 'os.criar.veiculo.carregando',
  erro: 'os.criar.veiculo.placeholder',
};

function descrever({ placa, modelo }: VeiculoDaOs): string {
  return t('os.criar.veiculo.opcao', { placa, modelo });
}

/** Veículo do cliente escolhido: depende dele, pode carregar, falhar ou não existir. */
export const OrderVehicleField = forwardRef<SelectFieldHandle, OrderVehicleFieldProps>(
  function OrderVehicleField(
    { opcoes, veiculoId, nomeDoCliente, errorMessage, disabled, onSelect, onRetry },
    ref,
  ): ReactElement {
    const [aberto, setAberto] = useState(false);
    const boxRef = useRestoreFocusOnClose(aberto);
    const veiculos = opcoes.tipo === 'sucesso' ? opcoes.veiculos : [];
    const semVeiculo = opcoes.tipo === 'sucesso' && veiculos.length === 0;
    const escolhido = veiculos.find((veiculo) => veiculo.id === veiculoId);

    function placeholder(): string {
      if (opcoes.tipo !== 'sucesso') {
        return t(PLACEHOLDER[opcoes.tipo]);
      }
      return semVeiculo ? t('os.criar.veiculo.nenhum') : t('os.criar.veiculo.placeholder');
    }

    return (
      <>
        <SelectField
          ref={ref}
          boxRef={boxRef}
          label={t('os.criar.veiculo.rotulo')}
          placeholder={placeholder()}
          value={escolhido ? descrever(escolhido) : undefined}
          errorMessage={errorMessage}
          disabled={disabled || veiculos.length === 0}
          open={aberto}
          onPress={() => setAberto(true)}
        />
        {opcoes.tipo === 'erro' ? (
          <View style={styles.notice}>
            <InlineAlert message={t('os.criar.veiculo.erro')} />
            <Button label={t('app.erro.tentarNovamente')} variant="secondary" onPress={onRetry} />
          </View>
        ) : null}
        {semVeiculo ? (
          <View style={styles.notice}>
            <InlineAlert
              tone="warning"
              message={t('os.criar.aviso.semVeiculo', { cliente: nomeDoCliente })}
            />
          </View>
        ) : null}
        <PickerSheet
          visible={aberto}
          title={t('os.criar.veiculo.placeholder')}
          closeLabel={t('os.criar.seletor.fechar')}
          options={veiculos.map((veiculo) => ({ id: veiculo.id, label: descrever(veiculo) }))}
          selectedId={veiculoId}
          onSelect={(id) => {
            onSelect(id);
            setAberto(false);
          }}
          onClose={() => setAberto(false)}
        />
      </>
    );
  },
);
