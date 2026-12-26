import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { GarageNotice } from '@/components/garagem/garage-notice';
import { GarageSection } from '@/components/garagem/garage-section';
import { OccupySlotFlow } from '@/components/garagem/occupy-slot-flow';
import { ReleaseSlotDialog } from '@/components/garagem/release-slot-dialog';
import { InstallmentList } from '@/components/pagamentos/installment-list';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useGarageScreen } from '@/hooks/use-garage-screen';
import { usePendingPayments } from '@/hooks/use-pending-payments';
import { t } from '@/i18n/strings';

/**
 * Tela inicial pós-login: a seção Garagem (F53), com ver, ocupar e liberar vaga,
 * e Pagamentos pendentes (F54), numa rolagem só. A tab bar vem do layout (F47).
 */
export default function HomeScreen(): ReactElement {
  const router = useRouter();
  const tela = useGarageScreen();
  const { garagem, fluxo, aviso, vagas } = tela;
  const pagamentos = usePendingPayments();
  const recarregandoGaragem = garagem.estado.tipo === 'sucesso' && garagem.estado.atualizando;

  function atualizarTudo(): void {
    garagem.atualizar();
    pagamentos.atualizar();
  }

  function adicionarVeiculo(clienteId: number): void {
    tela.fechar();
    router.push({
      pathname: '/clientes/[clienteId]/veiculos/novo',
      params: { clienteId: String(clienteId) },
    });
  }

  return (
    <>
      <ScreenHeader
        title={t('inicio.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: () => router.push('/perfil') }}
      />
      <ScreenContainer constrained>
        <InstallmentList
          pagamentos={pagamentos}
          refreshing={recarregandoGaragem || pagamentos.atualizando}
          onRefresh={atualizarTudo}
          header={
            <GarageSection
              garagem={garagem}
              onPressVaga={tela.abrir}
              focusSlotId={tela.origemId}
              triggerRef={tela.triggerRef}
            />
          }
        />
        {aviso === null ? null : <GarageNotice resultado={aviso} />}
      </ScreenContainer>
      {fluxo?.tipo === 'ocupar' ? (
        <OccupySlotFlow
          vaga={fluxo.vaga}
          vagas={vagas}
          recarregando={recarregandoGaragem}
          onFechar={tela.fechar}
          onOcupada={tela.concluirOcupacao}
          onRecusada={tela.recusar}
          onRecarregar={garagem.atualizar}
          onAdicionarVeiculo={adicionarVeiculo}
        />
      ) : null}
      {fluxo?.tipo === 'liberar' ? (
        <ReleaseSlotDialog
          vaga={fluxo.vaga}
          vagas={vagas}
          onFechar={tela.fechar}
          onLiberada={tela.concluirLiberacao}
          onRecusada={tela.recusar}
          onRecarregar={garagem.atualizar}
        />
      ) : null}
    </>
  );
}
