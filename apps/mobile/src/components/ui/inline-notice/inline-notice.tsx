import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';

import { DISMISS_SLOP, styles, toneStyle, visual } from './inline-notice.styles';

/** `success` é a faixa verde; os dois de contorno são o aviso de resultado da F53. */
export type InlineNoticeTone = 'success' | 'successOutline' | 'warningOutline';

export interface InlineNoticeProps {
  readonly message: string;
  /** Sem estes dois, o aviso não tem botão de fechar. */
  readonly onDismiss?: () => void;
  readonly dismissLabel?: string;
  readonly tone?: InlineNoticeTone;
  /** Fala no lugar de `message` quando o texto visível é curto demais para ser ouvido. */
  readonly announcement?: string;
  /** Interrompe o leitor no Android (o anúncio explícito do iOS já interrompe). */
  readonly assertive?: boolean;
}

/**
 * Aviso de sucesso (faixa verde de 44): ícone, mensagem e, se houver, fechar.
 * É anunciado ao aparecer (região viva no Android, anúncio explícito no iOS) sem
 * roubar o foco. O verde mais o ícone e o texto: o sentido não depende da cor.
 */
export function InlineNotice({
  message,
  onDismiss,
  dismissLabel,
  tone = 'success',
  announcement,
  assertive = false,
}: InlineNoticeProps): ReactElement {
  const falado = announcement ?? message;
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(falado);
  }, [falado]);

  const { icon, iconColor } = visual.byTone[tone];
  // Com fala própria, a região viva leria o texto visível por cima do anúncio.
  const regiaoViva = announcement !== undefined ? 'none' : assertive ? 'assertive' : 'polite';

  return (
    <View
      testID="inline-notice"
      accessibilityRole="alert"
      accessibilityLiveRegion={regiaoViva}
      style={[styles.notice, toneStyle[tone]]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Ionicons name={icon} size={visual.iconSize} color={iconColor} />
      </View>
      <Text style={[styles.message, tone !== 'success' && styles.messageOutline]}>{message}</Text>
      {onDismiss && dismissLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          hitSlop={DISMISS_SLOP}
          onPress={onDismiss}
          style={styles.dismiss}
        >
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name="close" size={visual.iconSize} color={iconColor} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
