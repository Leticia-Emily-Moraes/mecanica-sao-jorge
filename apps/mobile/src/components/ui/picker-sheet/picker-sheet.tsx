import type { ReactElement } from 'react';
import { Modal } from 'react-native';

import { PickerPanel, type PickerPanelProps } from './picker-panel';

export type { PickerOption } from './picker-panel';

export interface PickerSheetProps extends PickerPanelProps {
  readonly visible: boolean;
}

/**
 * Lista de opções em tela cheia, virtualizada, para escolher um item. O F28 não
 * desenha o seletor aberto; segue as superfícies e o X de fechar do app.
 */
export function PickerSheet({ visible, ...painel }: PickerSheetProps): ReactElement {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={painel.onClose}>
      <PickerPanel {...painel} />
    </Modal>
  );
}
