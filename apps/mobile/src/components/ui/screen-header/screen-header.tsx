import { StatusBar } from 'expo-status-bar';
import type { ReactElement, ReactNode } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderIconButton, type HeaderIconName } from '@/components/ui/header-icon-button';

import { styles, topInset } from './screen-header.styles';

export interface ScreenHeaderAction {
  /** Nome acessível do botão (só tem ícone). */
  readonly label: string;
  readonly onPress: () => void;
}

export interface ScreenHeaderIconAction extends ScreenHeaderAction {
  readonly icon: HeaderIconName;
}

export interface ScreenHeaderProps {
  readonly title: string;
  /** Seta de voltar no canto esquerdo (Perfil). */
  readonly back?: ScreenHeaderAction;
  /** Botão de usuário no canto direito (telas do menu). */
  readonly user?: ScreenHeaderAction;
  /** Ação de ícone no canto direito (ex.: lápis de editar); vale no lugar de `user`. */
  readonly action?: ScreenHeaderIconAction;
  /** Selo depois do título (status da OS no detalhe, F28 D1). */
  readonly badge?: ReactNode;
}

/**
 * Cabeçalho petro de 56 de altura, sob a barra de status. A ordem de foco é a
 * ordem da leitura: seta de voltar, título, botão de usuário. A barra de
 * status fica com ícones claros porque o fundo atrás dela é petro.
 */
export function ScreenHeader({
  title,
  back,
  user,
  action,
  badge,
}: ScreenHeaderProps): ReactElement {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const trailing: ScreenHeaderIconAction | undefined =
    action ?? (user ? { ...user, icon: 'person-outline' } : undefined);

  return (
    <View testID="screen-header" style={[styles.wrapper, topInset(insets.top)]}>
      <StatusBar style="light" />
      <View testID="screen-header-bar" style={[styles.bar, back && styles.barWithBack]}>
        {back ? (
          <HeaderIconButton
            icon="chevron-back"
            accessibilityLabel={back.label}
            onPress={back.onPress}
          />
        ) : null}
        {/* A chave refaz a medida quando o tamanho do texto muda com o app aberto. */}
        <Text key={fontScale} accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {title}
        </Text>
        {/* O invólucro centraliza o selo: ele se alinha ao topo quando está solto na linha. */}
        {badge === undefined ? null : <View>{badge}</View>}
        {trailing ? (
          <HeaderIconButton
            icon={trailing.icon}
            accessibilityLabel={trailing.label}
            onPress={trailing.onPress}
          />
        ) : null}
      </View>
    </View>
  );
}
