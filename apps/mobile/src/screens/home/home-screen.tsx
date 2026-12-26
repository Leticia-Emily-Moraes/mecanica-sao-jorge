import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';
import { View } from 'react-native';

import { GarageSection } from '@/components/garagem/garage-section';
import { OccupySlotFlow } from '@/components/garagem/occupy-slot-flow';
import { ReleaseSlotDialog } from '@/components/garagem/release-slot-dialog';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useGarageScreen } from '@/hooks/use-garage-screen';
import { t } from '@/i18n/strings';

import { styles } from './home-screen.styles';

/**
 * Tela inicial pós-login: a seção Garagem (F53), com ver, ocupar e liberar
 * vaga. A tab bar vem do layout do menu (F47); "Pagamentos pendentes" é a F54.
 */
export default function HomeScreen(): ReactElement {
  const router = useRouter();
  const tela = useGarageScreen();
  const { garagem, fluxo, aviso, vagas } = tela;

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
        <GarageSection
          garagem={garagem}
          onPressVaga={tela.abrir}
          focusSlotId={tela.origemId}
          triggerRef={tela.triggerRef}
        />
        {aviso === null ? null : (
          <View style={styles.notice}>
            <InlineNotice
              tone={aviso.tom}
              message={aviso.mensagem}
              announcement={aviso.anuncio}
              assertive={aviso.tom === 'warningOutline'}
            />
          </View>
        )}
      </ScreenContainer>
      {fluxo?.tipo === 'ocupar' ? (
        <OccupySlotFlow
          vaga={fluxo.vaga}
          vagas={vagas}
          recarregando={garagem.estado.tipo === 'sucesso' && garagem.estado.atualizando}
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
