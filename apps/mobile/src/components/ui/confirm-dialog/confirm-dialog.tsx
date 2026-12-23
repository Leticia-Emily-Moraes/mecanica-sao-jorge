import type { ReactElement } from 'react';
import { Modal, Text, View } from 'react-native';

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
}: ConfirmDialogProps): ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View
          style={styles.card}
          accessibilityViewIsModal
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
        >
          {confirmFirst ? null : <CloseButton label={closeLabel} onPress={onCancel} />}
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {confirmFirst ? (
            <View style={styles.actionsStacked}>
              <Button label={confirmLabel} onPress={onConfirm} variant="primary" />
              <Button label={cancelLabel} onPress={onCancel} variant="secondary" />
            </View>
          ) : (
            <View style={stacked ? styles.actionsStacked : styles.actions}>
              <View style={stacked ? undefined : styles.action}>
                <Button
                  label={cancelLabel}
                  onPress={onCancel}
                  variant={stacked ? 'primary' : 'secondary'}
                />
              </View>
              <View style={stacked ? undefined : styles.action}>
                <Button
                  label={confirmLabel}
                  onPress={onConfirm}
                  variant={stacked ? 'secondary' : 'primary'}
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
