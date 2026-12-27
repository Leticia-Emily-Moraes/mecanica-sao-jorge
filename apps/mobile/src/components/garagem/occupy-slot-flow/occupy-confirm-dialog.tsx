import type { ReactElement } from 'react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useAnnounce } from '@/hooks/use-announce';
import { t } from '@/i18n/strings';
import type { ClienteResumo } from '@/services/clients-types';
import type { VeiculoResumo } from '@/services/vehicles-types';

export interface OccupyConfirmDialogProps {
  readonly numero: string;
  readonly cliente: ClienteResumo;
  readonly veiculo: VeiculoResumo;
  readonly enviando: boolean;
  readonly falhou: boolean;
  readonly onCancelar: () => void;
  readonly onConfirmar: () => void;
}

/** Confirmação de ocupar (O3), envio (O4) e falha de rede com reenvio (O6). */
export function OccupyConfirmDialog({
  numero,
  cliente,
  veiculo,
  enviando,
  falhou,
  onCancelar,
  onConfirmar,
}: OccupyConfirmDialogProps): ReactElement {
  useAnnounce(enviando ? t('inicio.garagem.ocupar.enviandoRotulo') : null);
  useAnnounce(falhou ? t('inicio.garagem.ocupar.erroAnuncio', { numero }) : null);

  return (
    <ConfirmDialog
      visible
      confirmFirst
      focusTitle
      title={
        falhou
          ? t('inicio.garagem.ocupar.erroTitulo')
          : t('inicio.garagem.ocupar.titulo', { numero })
      }
      message={
        falhou
          ? t('inicio.garagem.ocupar.erroTexto', { numero })
          : t('inicio.garagem.ocupar.texto', {
              veiculo: t('inicio.garagem.veiculo', {
                modelo: veiculo.modelo,
                placa: veiculo.placa,
              }),
              cliente: cliente.nome,
            })
      }
      confirmLabel={t(falhou ? 'inicio.garagem.erro.tentar' : 'inicio.garagem.ocupar.confirmar')}
      confirmAccessibilityLabel={
        falhou ? t('inicio.garagem.ocupar.tentarRotulo', { numero }) : undefined
      }
      cancelLabel={t('inicio.garagem.cancelar')}
      closeLabel={t('inicio.garagem.cancelar')}
      confirming={enviando}
      busyLabel={t('inicio.garagem.ocupar.enviando')}
      busyAccessibilityLabel={t('inicio.garagem.ocupar.enviandoRotulo')}
      onCancel={onCancelar}
      onConfirm={onConfirmar}
    />
  );
}
