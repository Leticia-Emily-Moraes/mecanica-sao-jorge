import type { ReactElement } from 'react';
import { FlatList, Text, View } from 'react-native';

import { GarageCard } from '@/components/garagem/garage-card';
import { Button } from '@/components/ui/button';
import { StateView } from '@/components/ui/state-view';
import { StatusBadge } from '@/components/ui/status-badge';
import { numeroDaVaga } from '@/formatters/slot-number';
import { useClientVehicles } from '@/hooks/use-client-vehicles';
import { t } from '@/i18n/strings';
import type { ClienteResumo } from '@/services/clients-types';
import type { Vaga } from '@/services/garage-types';
import type { VeiculoResumo } from '@/services/vehicles-types';

import { Separador } from './client-step';
import { styles } from './occupy-slot-flow.styles';

export interface VehicleStepProps {
  readonly cliente: ClienteResumo;
  readonly numero: string;
  readonly vagas: ReadonlyArray<Vaga>;
  readonly onEscolher: (veiculo: VeiculoResumo) => void;
  readonly onAdicionarVeiculo: () => void;
  readonly onOutroCliente: () => void;
}

/** Segundo passo (O2): escolha do veículo, ou o aviso de cliente sem veículo (O2s). */
export function VehicleStep({
  cliente,
  numero,
  vagas,
  onEscolher,
  onAdicionarVeiculo,
  onOutroCliente,
}: VehicleStepProps): ReactElement {
  const { estado, tentarNovamente } = useClientVehicles(cliente.id);

  if (estado.tipo === 'carregando') {
    return <StateView state="loading" loadingLabel={t('inicio.garagem.veiculos.carregando')} />;
  }
  if (estado.tipo !== 'sucesso') {
    return (
      <StateView
        state="error"
        title={t('inicio.garagem.veiculos.erro')}
        message={t('inicio.garagem.erro.mensagem')}
        retryLabel={t('inicio.garagem.erro.tentar')}
        onRetry={tentarNovamente}
      />
    );
  }
  if (estado.dados.length === 0) {
    return (
      <View style={styles.step}>
        <Text style={styles.emptyTitle}>
          {t('inicio.garagem.semVeiculo.mensagem', { cliente: cliente.nome })}
        </Text>
        <Text style={styles.instruction}>{t('inicio.garagem.semVeiculo.explicacao')}</Text>
        <Button
          label={t('inicio.garagem.semVeiculo.adicionar')}
          accessibilityLabel={t('inicio.garagem.semVeiculo.adicionarRotulo', {
            cliente: cliente.nome,
          })}
          onPress={onAdicionarVeiculo}
        />
        <Button
          label={t('inicio.garagem.semVeiculo.outroCliente')}
          onPress={onOutroCliente}
          variant="secondary"
        />
      </View>
    );
  }

  return (
    <View style={styles.step}>
      <Text style={styles.instruction}>
        {t('inicio.garagem.veiculos.instrucao', { cliente: cliente.nome, numero })}
      </Text>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={estado.dados}
        extraData={vagas}
        keyExtractor={(veiculo) => String(veiculo.id)}
        renderItem={({ item }) => (
          <VehicleOption veiculo={item} vagas={vagas} onEscolher={onEscolher} />
        )}
        ItemSeparatorComponent={Separador}
      />
    </View>
  );
}

function VehicleOption({
  veiculo,
  vagas,
  onEscolher,
}: {
  readonly veiculo: VeiculoResumo;
  readonly vagas: ReadonlyArray<Vaga>;
  readonly onEscolher: (veiculo: VeiculoResumo) => void;
}): ReactElement {
  const { marca, modelo, placa } = veiculo;
  const alocado = vagas.find((vaga) => vaga.veiculo?.id === veiculo.id);
  const parametros = {
    marca,
    modelo,
    placa,
    numero: alocado === undefined ? '' : numeroDaVaga(alocado.numero),
  };

  return (
    <GarageCard
      icon="carro"
      overline={marca}
      title={t('inicio.garagem.veiculo', { modelo, placa })}
      badge={
        <StatusBadge
          tone="filled"
          label={
            alocado === undefined
              ? t('inicio.garagem.veiculos.disponivel')
              : t('inicio.garagem.veiculos.naVaga', parametros)
          }
        />
      }
      onPress={() => onEscolher(veiculo)}
      accessibilityLabel={t(
        alocado === undefined
          ? 'inicio.garagem.veiculos.rotuloDisponivel'
          : 'inicio.garagem.veiculos.rotuloNaVaga',
        parametros,
      )}
    />
  );
}
