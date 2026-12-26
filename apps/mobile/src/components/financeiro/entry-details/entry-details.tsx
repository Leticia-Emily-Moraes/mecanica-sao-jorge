import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { InfoCard, type InfoRow } from '@/components/ui/info-card';
import { formatarMoeda } from '@/formatters/currency';
import { formatarDia } from '@/formatters/order-date';
import { formatarNumeroDaOs } from '@/formatters/order-number';
import { t } from '@/i18n/strings';
import type { LancamentoDetalhe } from '@/services/financeiro-types';

export interface EntryDetailsProps {
  readonly lancamento: LancamentoDetalhe;
  readonly onAbrirOs: (ordemServicoId: number) => void;
}

/** Cartões do lançamento (F43, FD1 e FD2), só leitura. Manual não tem bloco de origem. */
export function EntryDetails({ lancamento, onAbrirOs }: EntryDetailsProps): ReactElement {
  const entrada = lancamento.tipo === 'ENTRADA';
  const valor = formatarMoeda(lancamento.valor);
  const descricao = lancamento.descricao?.trim() || null;
  const { origem } = lancamento;

  const linhas: InfoRow[] = [
    {
      label: t('fin.detalhe.tipo'),
      value: t(entrada ? 'fin.detalhe.tipoEntrada' : 'fin.detalhe.tipoSaida'),
    },
    {
      label: t('fin.detalhe.valor'),
      value: t(entrada ? 'fin.valor.entrada' : 'fin.valor.saida', { valor }),
      accessibilityLabel: t('fin.detalhe.valorFalado', {
        sinal: t(entrada ? 'fin.sinal.mais' : 'fin.sinal.menos'),
        valor,
      }),
    },
    { label: t('fin.detalhe.data'), value: formatarDia(lancamento.data) },
    {
      label: t('fin.detalhe.descricao'),
      value: descricao ?? t('fin.lancamentos.semDescricao'),
      muted: descricao === null,
    },
  ];
  if (origem !== null) {
    linhas.push(
      { label: t('fin.detalhe.origem'), value: t('fin.detalhe.origemPagamento') },
      { label: t('fin.detalhe.ordem'), value: `#${formatarNumeroDaOs(origem.ordemServicoId)}` },
    );
  }

  return (
    <>
      {linhas.map((linha) => (
        <InfoCard key={linha.label} rows={[linha]} layout="stacked" />
      ))}
      {origem === null ? null : (
        <Button
          label={t('fin.detalhe.abrirOs', {
            numero: formatarNumeroDaOs(origem.ordemServicoId),
          })}
          onPress={() => onAbrirOs(origem.ordemServicoId)}
        />
      )}
    </>
  );
}
