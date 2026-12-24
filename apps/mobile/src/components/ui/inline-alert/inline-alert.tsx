import { Ionicons } from '@expo/vector-icons';
import { type ReactElement, useEffect } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';

import { AlertIcon } from '@/components/ui/alert-icon';

import { styles, visual } from './inline-alert.styles';

export interface InlineAlertProps {
  readonly message: string;
  /** F27: `warning` (triângulo, anúncio imediato) e `info` (aviso neutro). */
  readonly tone?: 'default' | 'warning' | 'info';
  /** Sem a margem de baixo, quando o contêiner já espaça os blocos. */
  readonly flush?: boolean;
}

/**
 * Faixa de erro dentro do formulário (a tela continua utilizável): fundo Pot
 * Pourri, contorno Rose Fog, ícone de alerta e texto El Salva. Sempre com
 * texto — nunca só cor — e anunciada como alerta ao leitor de tela. A altura
 * vem da margem e do texto (sem altura fixa): 1 linha ≈ 48, 2 linhas = 67.
 */
export function InlineAlert({
  message,
  tone = 'default',
  flush = false,
}: InlineAlertProps): ReactElement {
  // Aviso neutro faz parte da tela e é lido na ordem; só erro interrompe.
  useEffect(() => {
    if (tone !== 'info') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message, tone]);

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion={tone === 'warning' ? 'assertive' : 'polite'}
      accessible
      accessibilityLabel={message}
      style={[styles.container, tone === 'info' && styles.info, flush && styles.flush]}
    >
      {tone === 'default' ? (
        <AlertIcon />
      ) : (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons
            name={tone === 'info' ? 'information-circle-outline' : 'warning-outline'}
            size={visual.iconSize}
            color={tone === 'info' ? visual.info : visual.warning}
          />
        </View>
      )}
      <Text style={[styles.message, tone === 'info' && styles.messageInfo]}>{message}</Text>
    </View>
  );
}
