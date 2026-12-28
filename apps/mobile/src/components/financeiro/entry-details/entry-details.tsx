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
  const data = formatarDia(lancamento.data);
  const titulo =
    descricao ??
    (origem === null
      ? t('fin.lancamentos.tituloManual')
      : t('fin.detalhe.descricaoPagamento', {
          parcela: origem.parcela.numero,
          parcelas: origem.parcela.total,
          numero: formatarNumeroDaOs(origem.ordemServicoId),
        }));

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
    { label: t('fin.detalhe.data'), value: data },
    { label: t('fin.detalhe.descricao'), value: titulo },
  ];
  if (origem === null) {
    linhas.push({ label: t('fin.detalhe.origem'), value: t('fin.detalhe.origemManual') });
  } else {
    linhas.push(
      { label: t('fin.detalhe.origem'), value: t('fin.detalhe.origemPagamento') },
      // O lançamento copia valor e data do pagamento que o gerou.
      {
        label: t('fin.detalhe.pagamento'),
        value: t('fin.detalhe.pagamentoValorData', { valor, data }),
      },
      {
        label: t('fin.detalhe.parcela'),
        value: t('fin.detalhe.parcelaDe', {
          parcela: origem.parcela.numero,
          parcelas: origem.parcela.total,
        }),
      },
      {
        label: t('fin.detalhe.ordem'),
        value: t('fin.detalhe.numeroOs', {
          numero: formatarNumeroDaOs(origem.ordemServicoId),
        }),
      },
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
