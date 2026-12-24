import type { StatusTone } from '@/components/ui/status-badge';
import { type ChaveTexto, t } from '@/i18n/strings';
import { isStatusOs, type StatusOs } from '@/services/orders-types';

type Apresentacao = {
  /** Texto do selo. */
  readonly selo: ChaveTexto;
  readonly tom: StatusTone;
  /** Texto do chip de filtro. */
  readonly filtro: ChaveTexto;
  /** Título do estado vazio quando a lista está filtrada por este status. */
  readonly vazio: ChaveTexto;
};

/** Um lugar só para o que a tela diz e pinta de cada status (frames do F28). */
export const APRESENTACAO_DO_STATUS: Readonly<Record<StatusOs, Apresentacao>> = {
  ABERTA: {
    selo: 'os.status.aberta',
    tom: 'osOpen',
    filtro: 'os.status.aberta.filtro',
    vazio: 'os.lista.filtro.vazio.aberta',
  },
  EM_ANALISE: {
    selo: 'os.status.emAnalise',
    tom: 'osAnalysis',
    filtro: 'os.status.emAnalise.filtro',
    vazio: 'os.lista.filtro.vazio.emAnalise',
  },
  AGUARDANDO_PECA: {
    selo: 'os.status.aguardandoPeca',
    tom: 'osWaitingPart',
    filtro: 'os.status.aguardandoPeca.filtro',
    vazio: 'os.lista.filtro.vazio.aguardandoPeca',
  },
  EM_ANDAMENTO: {
    selo: 'os.status.emAndamento',
    tom: 'inProgress',
    filtro: 'os.lista.filtro.emAndamento',
    vazio: 'os.lista.filtro.vazio.emAndamento',
  },
  FINALIZADA: {
    selo: 'os.status.finalizada',
    tom: 'osFinished',
    filtro: 'os.status.finalizada.filtro',
    vazio: 'os.lista.filtro.vazio.finalizada',
  },
  ENTREGUE: {
    selo: 'os.status.entregue',
    tom: 'success',
    filtro: 'os.status.entregue.filtro',
    vazio: 'os.lista.filtro.vazio.entregue',
  },
  CANCELADA: {
    selo: 'os.status.cancelada',
    tom: 'osCanceled',
    filtro: 'os.status.cancelada.filtro',
    vazio: 'os.lista.filtro.vazio.titulo',
  },
};

/** Nome do status para frases e leitor de tela ("Em andamento"), sem a caixa alta do selo. */
export function nomeDoStatusDaOs(status: StatusOs): string {
  return t(APRESENTACAO_DO_STATUS[status].filtro);
}

/** Status vindo de parâmetro de rota: só um valor do contrato passa. */
export function lerStatusDaRota(
  parametro: string | readonly string[] | undefined,
): StatusOs | null {
  return isStatusOs(parametro) ? parametro : null;
}

const STATUS_EDITAVEIS: readonly string[] = [
  'ABERTA',
  'EM_ANALISE',
  'AGUARDANDO_PECA',
  'EM_ANDAMENTO',
] satisfies readonly StatusOs[];

/** Itens e desconto só mudam antes da finalização (ADR-059); a API é quem recusa de fato. */
export function osPermiteEdicao(status: string): boolean {
  return STATUS_EDITAVEIS.includes(status);
}

/** Nome do status para a tela; um status fora do contrato aparece sem o sublinhado. */
export function formatarStatusDaOs(status: string): string {
  return isStatusOs(status)
    ? t(APRESENTACAO_DO_STATUS[status].selo)
    : status.replace(/_/g, ' ').trim();
}

/** Tom do selo; um status fora do contrato usa o selo neutro. */
export function tomDoStatusDaOs(status: string): StatusTone {
  return isStatusOs(status) ? APRESENTACAO_DO_STATUS[status].tom : 'neutral';
}
