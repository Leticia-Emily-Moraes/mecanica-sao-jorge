import { type ReactElement, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Modal, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { CloseButton } from '@/components/ui/close-button';

import { styles } from './confirm-dialog.styles';

export interface ConfirmDialogProps {
  readonly visible: boolean;
  readonly title: string;
  readonly message?: string;
  readonly cancelLabel: string;
  readonly confirmLabel: string;
  /** Nome acessível do X de fechar (padrão F38). */
  readonly closeLabel: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
  /**
   * Botões um sobre o outro, o seguro primeiro e em destaque (Cancelar vira o
   * primário) e o que descarta em contorno, como no frame X1 da F35. Sem isso,
   * o desenho lado a lado do diálogo de sair.
   */
  readonly stacked?: boolean;
  /** F36, S12: confirmar em cima e em destaque, cancelar embaixo e sem X. */
  readonly confirmFirst?: boolean;
  /** Envio em curso: confirmar carrega, cancelar trava e o diálogo não fecha. */
  readonly confirming?: boolean;
  /** Texto do botão durante o envio ("Ocupando…"). */
  readonly busyLabel?: string;
  /** Nome falado durante o envio, sem reticências. */
  readonly busyAccessibilityLabel?: string;
  /** Nome falado do botão de confirmar, quando o texto sozinho não basta. */
  readonly confirmAccessibilityLabel?: string;
  /** Leva o foco do leitor de tela ao título quando o diálogo abre (F53). */
  readonly focusTitle?: boolean;
}

/**
 * Diálogo de confirmação (US-PRF-FRONT-02/03) — nenhuma ação é destrutiva de
 * dado. Título à esquerda, mensagem e as duas ações lado a lado: Cancelar
 * (contorno petro) e Sair (Crail), como no frame `10:3886`. O X de fechar
 * (padrão F38) é fechamento adicional equivalente ao Cancelar.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  closeLabel,
  onCancel,
  onConfirm,
  stacked = false,
  confirmFirst = false,
  confirming = false,
  busyLabel,
  busyAccessibilityLabel,
  confirmAccessibilityLabel,
  focusTitle = false,
}: ConfirmDialogProps): ReactElement {
  const tituloRef = useRef<Text>(null);

  function focarTitulo(): void {
    const no = focusTitle ? findNodeHandle(tituloRef.current) : null;
    if (no !== null) {
      AccessibilityInfo.setAccessibilityFocus(no);
    }
  }

  function fecharPeloSistema(): void {
    if (!confirming) {
      onCancel();
    }
  }

  const envio = {
    loading: confirming,
    loadingLabel: busyLabel,
    accessibilityLabel: confirming ? busyAccessibilityLabel : confirmAccessibilityLabel,
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onShow={focarTitulo}
      onRequestClose={fecharPeloSistema}
    >
      <View style={styles.overlay}>
        <View
          style={styles.card}
          accessibilityViewIsModal
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
        >
          {confirmFirst ? null : <CloseButton label={closeLabel} onPress={onCancel} />}
          <Text ref={tituloRef} accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {confirmFirst ? (
            <View style={styles.actionsStacked}>
              <Button label={confirmLabel} onPress={onConfirm} variant="primary" {...envio} />
              <Button
                label={cancelLabel}
                onPress={onCancel}
                variant="secondary"
                disabled={confirming}
              />
            </View>
          ) : (
            <View style={stacked ? styles.actionsStacked : styles.actions}>
              <View style={stacked ? undefined : styles.action}>
                <Button
                  label={cancelLabel}
                  onPress={onCancel}
                  variant={stacked ? 'primary' : 'secondary'}
                  disabled={confirming}
                />
              </View>
              <View style={stacked ? undefined : styles.action}>
                <Button
                  label={confirmLabel}
                  onPress={onConfirm}
                  variant={stacked ? 'secondary' : 'primary'}
                  {...envio}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
