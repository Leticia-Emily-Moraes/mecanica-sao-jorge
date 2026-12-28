import { type ReactElement, useEffect, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Text, View } from 'react-native';

import { PaymentsSummaryCard } from '@/components/pagamentos/payments-summary-card';
import { InlineAlert } from '@/components/ui/inline-alert';
import { LoadingCards } from '@/components/ui/loading-cards';
import { StateCard } from '@/components/ui/state-card';
import { useAnnounce } from '@/hooks/use-announce';
import type { PendingPayments } from '@/hooks/use-pending-payments';
import { type ChaveTexto, t } from '@/i18n/strings';

import { styles } from './payments-section.styles';

export interface PaymentsSectionProps {
  readonly pagamentos: PendingPayments;
}

type Bloco = 'lista' | 'resumo' | 'ambos';

function quantidadeDe({ lista, resumo, primeiraCarga }: PendingPayments): number | null {
  if (primeiraCarga) {
    return null;
  }
  if (lista.tipo === 'vazio') {
    return 0;
  }
  if (resumo.tipo === 'sucesso') {
    return resumo.dados.quantidadeEmAberto;
  }
  return lista.tipo === 'sucesso' ? lista.total : null;
}

/**
 * Depois de "Tentar novamente" o botão some: quando o bloco responde, anuncia e
 * leva o foco do leitor de tela ao título da seção.
 */
function useRecuperacao({ lista, resumo, tentarLista, tentarResumo }: PendingPayments) {
  const titulo = useRef<Text | null>(null);
  const pedido = useRef<Bloco | null>(null);
  const listaRespondeu = lista.tipo !== 'carregando';
  const resumoRespondeu = resumo.tipo !== 'carregando';
  const listaOk = lista.tipo === 'sucesso' || lista.tipo === 'vazio';
  const resumoOk = resumo.tipo === 'sucesso';

  useEffect(() => {
    const bloco = pedido.current;
    if (
      bloco === null ||
      (bloco !== 'resumo' && !listaRespondeu) ||
      (bloco !== 'lista' && !resumoRespondeu)
    ) {
      return;
    }
    pedido.current = null;
    const voltou = (bloco !== 'resumo' && listaOk) || (bloco !== 'lista' && resumoOk);
    if (!voltou) {
      return;
    }
    const alvo = findNodeHandle(titulo.current);
    if (typeof alvo === 'number') {
      AccessibilityInfo.setAccessibilityFocus(alvo);
    }
    if ((bloco === 'resumo' || listaOk) && (bloco === 'lista' || resumoOk)) {
      AccessibilityInfo.announceForAccessibility(t('inicio.pagamentos.carregado'));
    }
  }, [listaRespondeu, resumoRespondeu, listaOk, resumoOk]);

  return {
    titulo,
    tentarDeNovo(bloco: Bloco): void {
      pedido.current = bloco;
      if (bloco !== 'resumo') {
        tentarLista();
      }
      if (bloco !== 'lista') {
        tentarResumo();
      }
    },
  };
}

interface ErroProps {
  readonly titulo: ChaveTexto;
  readonly rotulo: ChaveTexto;
  readonly onRetry: () => void;
}

function Erro({ titulo, rotulo, onRetry }: ErroProps): ReactElement {
  const mensagem = t('inicio.pagamentos.erro.mensagem');
  useAnnounce(`${t(titulo)}. ${mensagem}`);

  return (
    <StateCard
      testID="payments-load-error"
      title={t(titulo)}
      message={mensagem}
      action={{
        label: t('inicio.pagamentos.erro.tentar'),
        accessibilityLabel: t(rotulo),
        onPress: onRetry,
      }}
    />
  );
}

function Carregando({ cartoes }: { readonly cartoes: number }): ReactElement {
  const frase = t('inicio.pagamentos.carregando');
  useAnnounce(frase);

  return (
    <LoadingCards label={frase} count={cartoes} density="regular" testID="payments-skeleton" />
  );
}

function Vazio(): ReactElement {
  const titulo = t('inicio.pagamentos.vazio.titulo');
  const texto = t('inicio.pagamentos.vazio.texto');
  useAnnounce(`${titulo}. ${texto}`);

  return <StateCard title={titulo} message={texto} />;
}

/**
 * Título, resumo e estados de Pagamentos pendentes. As linhas das parcelas são
 * os itens da lista do Início, logo abaixo deste bloco.
 */
export function PaymentsSection({ pagamentos }: PaymentsSectionProps): ReactElement {
  const { lista, resumo, primeiraCarga, falhaAoAtualizar } = pagamentos;
  const { titulo, tentarDeNovo } = useRecuperacao(pagamentos);
  const quantidade = quantidadeDe(pagamentos);

  function blocos(): ReactElement | null {
    if (primeiraCarga || (lista.tipo === 'carregando' && resumo.tipo === 'carregando')) {
      return <Carregando cartoes={4} />;
    }
    if (lista.tipo === 'vazio') {
      return <Vazio />;
    }
    const listaFalhou = lista.tipo === 'erroConexao';
    const resumoFalhou = resumo.tipo === 'erroConexao' || resumo.tipo === 'naoEncontrado';
    if (listaFalhou && resumoFalhou) {
      return (
        <Erro
          titulo="inicio.pagamentos.erro.titulo"
          rotulo="inicio.pagamentos.erro.tentarRotulo"
          onRetry={() => tentarDeNovo('ambos')}
        />
      );
    }
    return (
      <>
        {resumo.tipo === 'sucesso' ? <PaymentsSummaryCard resumo={resumo.dados} /> : null}
        {resumo.tipo === 'carregando' ? <Carregando cartoes={1} /> : null}
        {resumoFalhou ? (
          <Erro
            titulo="inicio.pagamentos.resumo.erroTitulo"
            rotulo="inicio.pagamentos.resumo.tentarRotulo"
            onRetry={() => tentarDeNovo('resumo')}
          />
        ) : null}
        {lista.tipo === 'carregando' ? <Carregando cartoes={4} /> : null}
        {listaFalhou ? (
          <Erro
            titulo="inicio.pagamentos.erro.titulo"
            rotulo="inicio.pagamentos.erro.tentarRotulo"
            onRetry={() => tentarDeNovo('lista')}
          />
        ) : null}
      </>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text ref={titulo} accessibilityRole="header" style={styles.title}>
          {t('inicio.pagamentos.titulo')}
        </Text>
        {quantidade === null ? null : (
          <Text style={styles.count}>
            {quantidade === 1
              ? t('inicio.pagamentos.quantidadeUma')
              : t('inicio.pagamentos.quantidade', { n: quantidade })}
          </Text>
        )}
      </View>
      {falhaAoAtualizar ? (
        <InlineAlert flush message={t('inicio.pagamentos.falhaAtualizar')} />
      ) : null}
      {blocos()}
    </View>
  );
}
