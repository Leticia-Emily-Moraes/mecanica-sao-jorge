import { type ReactElement, useEffect, useRef } from 'react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { numeroDaVaga } from '@/formatters/slot-number';
import { useAnnounce } from '@/hooks/use-announce';
import { useReleaseSlot } from '@/hooks/use-slot-change';
import { t } from '@/i18n/strings';
import type { RecusaDeVaga } from '@/services/garage-service';
import type { Vaga, VeiculoDaVaga } from '@/services/garage-types';

export interface ReleaseSlotDialogProps {
  /** A vaga como estava quando foi tocada. */
  readonly vaga: Vaga;
  /** As vagas em tela, que se atualizam com o diálogo aberto. */
  readonly vagas: ReadonlyArray<Vaga>;
  readonly onFechar: () => void;
  readonly onLiberada: (vagaId: number) => void;
  readonly onRecusada: (recusa: Exclude<RecusaDeVaga, 'falha'>) => void;
  readonly onRecarregar: () => void;
}

/** Liberar uma vaga (R1, R2 e R4). Monte só enquanto estiver aberto. */
export function ReleaseSlotDialog({
  vaga,
  vagas,
  onFechar,
  onLiberada,
  onRecusada,
  onRecarregar,
}: ReleaseSlotDialogProps): ReactElement {
  const { enviar, enviando, falhou } = useReleaseSlot();
  const numero = numeroDaVaga(vaga.numero);
  const atual = vagas.find((item) => item.id === vaga.id);
  const veiculo: VeiculoDaVaga | null = atual?.veiculo ?? vaga.veiculo;

  // O DELETE não diz qual veículo sai: recarregar ao abrir encurta a janela em
  // que outra pessoa trocou o carro da vaga.
  const recarregarRef = useRef(onRecarregar);
  useEffect(() => {
    recarregarRef.current();
  }, []);

  useAnnounce(enviando ? t('inicio.garagem.liberar.enviandoRotulo') : null);
  useAnnounce(falhou ? t('inicio.garagem.liberar.erroAnuncio', { numero }) : null);

  async function confirmar(): Promise<void> {
    const desfecho = await enviar(vaga.id);
    if (desfecho.tipo === 'feito') {
      onLiberada(vaga.id);
    } else if (desfecho.tipo === 'recusado') {
      onRecusada(desfecho.recusa);
    }
  }

  return (
    <ConfirmDialog
      visible
      confirmFirst
      focusTitle
      title={
        falhou
          ? t('inicio.garagem.liberar.erroTitulo')
          : t('inicio.garagem.liberar.titulo', { numero })
      }
      message={
        falhou
          ? t('inicio.garagem.liberar.erroTexto', { numero })
          : t('inicio.garagem.liberar.texto', {
              veiculo: veiculo === null ? '' : t('inicio.garagem.veiculo', veiculo),
            })
      }
      confirmLabel={t(falhou ? 'inicio.garagem.erro.tentar' : 'inicio.garagem.liberar.confirmar')}
      confirmAccessibilityLabel={
        falhou ? t('inicio.garagem.liberar.tentarRotulo', { numero }) : undefined
      }
      cancelLabel={t('inicio.garagem.cancelar')}
      closeLabel={t('inicio.garagem.cancelar')}
      confirming={enviando}
      busyLabel={t('inicio.garagem.liberar.enviando')}
      busyAccessibilityLabel={t('inicio.garagem.liberar.enviandoRotulo')}
      onCancel={onFechar}
      onConfirm={() => void confirmar()}
    />
  );
}
