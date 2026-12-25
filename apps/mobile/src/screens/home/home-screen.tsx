import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';

import { ScreenContainer } from '@/components/ui/screen-container';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StateView } from '@/components/ui/state-view';
import { t } from '@/i18n/strings';

/**
 * Tela inicial pós-login (F41, P-01 do PRD, opção A, aguardando confirmação da
 * pessoa): a tela mostra o cabeçalho com o botão de usuário e o estado vazio,
 * sem conteúdo de negócio. A tab bar de 5 abas vem do layout do menu (F47),
 * onde o Início é a primeira aba.
 */
export default function HomeScreen(): ReactElement {
  const router = useRouter();

  return (
    <>
      <ScreenHeader
        title={t('inicio.titulo')}
        user={{ label: t('cabecalho.usuario.rotulo'), onPress: () => router.push('/perfil') }}
      />
      <ScreenContainer>
        <StateView
          state="empty"
          title={t('inicio.vazio.titulo')}
          message={t('inicio.vazio.mensagem')}
        />
      </ScreenContainer>
    </>
  );
}
