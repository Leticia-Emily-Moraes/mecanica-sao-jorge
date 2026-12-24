import { type ReactElement, type ReactNode, useRef } from 'react';

import { mensagemDoErroDoItem, OrderAddItemSheet } from '@/components/ordens/order-add-item-sheet';
import { OrderDetailView } from '@/components/ordens/order-detail-view';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { InlineAlert } from '@/components/ui/inline-alert';
import { InlineNotice } from '@/components/ui/inline-notice';
import { formatarMoeda, preverDiferenca } from '@/formatters/currency';
import { useAnnounce } from '@/hooks/use-announce';
import { useOrderItemEditor } from '@/hooks/use-order-item-editor';
import type { ItemNaOs } from '@/hooks/use-order-item-mutations';
import { useRestoreFocusOnClose } from '@/hooks/use-restore-focus-on-close';
import { t } from '@/i18n/strings';
import type { OrdemDetalhe } from '@/services/order-detail-types';

export interface OrderDetailEditorProps {
  readonly ordem: OrdemDetalhe;
  readonly falhaAoAtualizar: boolean;
  /** Aviso de outra ação (status); o de item tem prioridade. */
  readonly aviso?: ReactNode;
  readonly acaoDeStatus?: ReactNode;
  /** Relê a OS sem tirar o que está na tela. */
  readonly onRecarregar: () => void;
  readonly onEditarDesconto?: () => void;
}

/** O detalhe da OS com inclusão e remoção de itens (F28 D1, D5, D8, D9 e D14). */
export function OrderDetailEditor({
  ordem,
  falhaAoAtualizar,
  aviso,
  acaoDeStatus,
  onRecarregar,
  onEditarDesconto,
}: OrderDetailEditorProps): ReactElement {
  const editor = useOrderItemEditor(ordem, onRecarregar);
  const botaoServico = useRestoreFocusOnClose(editor.formulario?.tipo === 'servico');
  const botaoPeca = useRestoreFocusOnClose(editor.formulario?.tipo === 'peca');
  const ocupado = editor.ocupado !== null;

  // Anuncia o total só quando ele muda, não na primeira exibição.
  const totalInicial = useRef(ordem.valorTotal);
  const totalMudou = useRef(false);
  totalMudou.current = totalMudou.current || ordem.valorTotal !== totalInicial.current;
  useAnnounce(
    totalMudou.current
      ? t('os.detalhe.total.anuncio', { total: formatarMoeda(ordem.valorTotal) })
      : null,
  );
  useAnnounce(editor.ocupado === 'removendo' ? t('os.detalhe.item.removendo') : null);

  function avisoDoTopo(): ReactNode {
    if (editor.falha !== null) {
      return (
        <InlineAlert
          message={mensagemDoErroDoItem(editor.falha.erro, editor.falha.operacao)}
          tone="warning"
          flush
        />
      );
    }
    if (editor.ocupado === 'removendo') {
      return <InlineAlert message={t('os.detalhe.item.removendo')} tone="info" flush />;
    }
    if (editor.aviso !== null) {
      return (
        <InlineNotice
          message={t(
            editor.aviso === 'adicionado'
              ? 'os.detalhe.item.adicionado'
              : 'os.detalhe.item.removido',
          )}
          onDismiss={editor.dispensarAviso}
          dismissLabel={t('comum.aviso.dispensar')}
        />
      );
    }
    return aviso;
  }

  return (
    <>
      <OrderDetailView
        ordem={ordem}
        falhaAoAtualizar={falhaAoAtualizar}
        aviso={avisoDoTopo()}
        acaoDeStatus={acaoDeStatus}
        acaoDeServicos={
          <Button
            label={t('os.detalhe.adicionarServico')}
            variant="secondary"
            onPress={() => editor.abrir('servico')}
            disabled={ocupado}
            triggerRef={botaoServico}
          />
        }
        acaoDePecas={
          <Button
            label={t('os.detalhe.adicionarPeca')}
            variant="secondary"
            onPress={() => editor.abrir('peca')}
            disabled={ocupado}
            triggerRef={botaoPeca}
          />
        }
        onRemover={editor.pedirRemocao}
        itemEmConfirmacao={editor.aRemover}
        bloqueado={ocupado}
        sinalDeTopo={editor.sinalDeTopo}
        onEditarDesconto={ocupado ? undefined : onEditarDesconto}
      />

      {editor.formulario === null ? null : (
        <OrderAddItemSheet
          {...editor.formulario}
          salvando={editor.ocupado === 'adicionando'}
          onEscolher={editor.escolher}
          onQuantidade={editor.alterarQuantidade}
          onConfirmar={editor.confirmar}
          onFechar={editor.fechar}
        />
      )}

      <ConfirmDialog
        visible={editor.aRemover !== null}
        title={t('os.detalhe.item.remover.titulo')}
        message={
          editor.aRemover === null ? undefined : descreverRemocao(editor.aRemover, ordem.valorTotal)
        }
        confirmLabel={t('os.detalhe.item.remover.confirmar')}
        cancelLabel={t('os.detalhe.item.remover.manter')}
        closeLabel={t('os.detalhe.item.remover.manter')}
        onConfirm={editor.confirmarRemocao}
        onCancel={editor.desistirDaRemocao}
        confirmFirst
      />
    </>
  );
}

/**
 * Prévia do F28 D5. Se o desconto ficaria maior que os itens, a conta não faz
 * sentido e a frase do total sai: quem decide é a API.
 */
function descreverRemocao(item: ItemNaOs, totalAtual: number): string {
  const totalNovo = preverDiferenca(totalAtual, item.subtotal);
  const params = {
    item: item.nome,
    quantidade: item.quantidade,
    valor: formatarMoeda(item.valor),
  };
  return totalNovo < 0
    ? t('os.detalhe.item.remover.descricaoSemTotal', params)
    : t('os.detalhe.item.remover.descricao', {
        ...params,
        totalAtual: formatarMoeda(totalAtual),
        totalNovo: formatarMoeda(totalNovo),
      });
}
