import { type ReactElement, useState } from 'react';
import { Modal, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenFooter } from '@/components/ui/screen-footer';
import { ScreenHeader } from '@/components/ui/screen-header';
import { numeroDaVaga } from '@/formatters/slot-number';
import { useClientList } from '@/hooks/use-client-list';
import { useOccupySlot } from '@/hooks/use-slot-change';
import { t } from '@/i18n/strings';
import type { ClienteResumo } from '@/services/clients-types';
import type { RecusaDeVaga } from '@/services/garage-service';
import type { Vaga } from '@/services/garage-types';
import type { VeiculoResumo } from '@/services/vehicles-types';

import { ClientStep } from './client-step';
import { OccupyConfirmDialog } from './occupy-confirm-dialog';
import { styles } from './occupy-slot-flow.styles';
import { VehicleStep } from './vehicle-step';

export interface OccupySlotFlowProps {
  /** A vaga livre que abriu o fluxo. */
  readonly vaga: Vaga;
  readonly vagas: ReadonlyArray<Vaga>;
  /** Vagas em recarga: segura o aviso de veículo alocado até o número chegar. */
  readonly recarregando: boolean;
  readonly onFechar: () => void;
  readonly onOcupada: (vaga: Vaga) => void;
  /** Recusa que encerra o fluxo; a de veículo em outra vaga é tratada aqui. */
  readonly onRecusada: (recusa: Exclude<RecusaDeVaga, 'falha' | 'veiculoEmOutraVaga'>) => void;
  readonly onRecarregar: () => void;
  readonly onAdicionarVeiculo: (clienteId: number) => void;
}

/**
 * Ocupar uma vaga: cliente, veículo e confirmação, em tela cheia. Monte só
 * enquanto estiver aberto: fechar descarta a escolha sem enviar nada.
 */
export function OccupySlotFlow({
  vaga,
  vagas,
  recarregando,
  onFechar,
  onOcupada,
  onRecusada,
  onRecarregar,
  onAdicionarVeiculo,
}: OccupySlotFlowProps): ReactElement {
  // A lista fica aqui para o termo da busca sobreviver à volta do passo 2.
  const lista = useClientList();
  const envio = useOccupySlot();
  const [cliente, setCliente] = useState<ClienteResumo | null>(null);
  const [veiculo, setVeiculo] = useState<VeiculoResumo | null>(null);
  const [alocado, setAlocado] = useState<VeiculoResumo | null>(null);
  const numero = numeroDaVaga(vaga.numero);

  function voltar(): void {
    if (cliente === null) {
      onFechar();
      return;
    }
    setCliente(null);
    setAlocado(null);
  }

  function escolherVeiculo(escolhido: VeiculoResumo): void {
    if (vagas.some((atual) => atual.veiculo?.id === escolhido.id)) {
      setAlocado(escolhido);
      return;
    }
    setAlocado(null);
    setVeiculo(escolhido);
  }

  function fecharConfirmacao(): void {
    envio.limparFalha();
    setVeiculo(null);
  }

  async function confirmar(escolhido: VeiculoResumo): Promise<void> {
    const desfecho = await envio.enviar(vaga.id, escolhido.id);
    if (desfecho.tipo === 'feito') {
      onOcupada(desfecho.valor);
      return;
    }
    if (desfecho.tipo !== 'recusado') {
      return;
    }
    if (desfecho.recusa === 'veiculoEmOutraVaga') {
      setVeiculo(null);
      setAlocado(escolhido);
      onRecarregar();
      return;
    }
    onRecusada(desfecho.recusa);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={voltar}>
      <ScreenHeader
        title={t(
          cliente === null ? 'inicio.garagem.cliente.titulo' : 'inicio.garagem.veiculos.titulo',
        )}
        back={{ label: t('inicio.garagem.cliente.voltar'), onPress: voltar }}
      />
      <ScreenContainer constrained>
        <View style={styles.body}>
          {cliente === null ? (
            <ClientStep lista={lista} numero={numero} onEscolher={setCliente} />
          ) : (
            <VehicleStep
              cliente={cliente}
              numero={numero}
              vagas={vagas}
              onEscolher={escolherVeiculo}
              onAdicionarVeiculo={() => onAdicionarVeiculo(cliente.id)}
              onOutroCliente={voltar}
            />
          )}
        </View>
        {alocado === null || recarregando ? null : (
          <AvisoDeAlocado veiculo={alocado} vagas={vagas} />
        )}
        <ScreenFooter>
          <Button label={t('inicio.garagem.cancelar')} onPress={onFechar} variant="secondary" />
        </ScreenFooter>
      </ScreenContainer>
      {cliente === null || veiculo === null ? null : (
        <OccupyConfirmDialog
          numero={numero}
          cliente={cliente}
          veiculo={veiculo}
          enviando={envio.enviando}
          falhou={envio.falhou}
          onCancelar={fecharConfirmacao}
          onConfirmar={() => void confirmar(veiculo)}
        />
      )}
    </Modal>
  );
}

function AvisoDeAlocado({
  veiculo,
  vagas,
}: {
  readonly veiculo: VeiculoResumo;
  readonly vagas: ReadonlyArray<Vaga>;
}): ReactElement {
  const outra = vagas.find((vaga) => vaga.veiculo?.id === veiculo.id);
  const { modelo, placa } = veiculo;
  const nome = { veiculo: t('inicio.garagem.veiculoFalado', { modelo, placa }) };
  const curto = { veiculo: t('inicio.garagem.veiculo', { modelo, placa }) };

  if (outra === undefined) {
    return (
      <InlineNotice
        tone="warningOutline"
        message={t('inicio.garagem.veiculos.emOutraVagaSemNumero', curto)}
      />
    );
  }
  const numero = numeroDaVaga(outra.numero);
  return (
    <InlineNotice
      tone="warningOutline"
      message={t('inicio.garagem.veiculos.emOutraVaga', { ...curto, numero })}
      announcement={t('inicio.garagem.veiculos.emOutraVagaFalado', { ...nome, numero })}
    />
  );
}
