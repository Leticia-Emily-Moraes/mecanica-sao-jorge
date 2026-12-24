import { t } from '@/i18n/strings';

import { escreverDecimal } from './decimal-input';

/** "1 hora", "1,5 hora", "2 horas" (F36, seção 6). */
export function formatarTempoEstimado(horas: number | null): string {
  if (horas === null) {
    return t('catalogo.servicos.card.semTempo');
  }
  const chave =
    horas >= 2 ? 'catalogo.servicos.card.tempoPlural' : 'catalogo.servicos.card.tempoSingular';
  return t(chave, { horas: escreverDecimal(horas) });
}
