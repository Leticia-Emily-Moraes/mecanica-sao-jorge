import { styles as alerta } from '@/components/ui/inline-alert/inline-alert.styles';
import { styles as estado } from '@/components/ui/state-card/state-card.styles';
import { color } from '@/theme/tokens';

import { statusStyles, styles as linha } from '../installment-row/installment-row.styles';
import { styles as rodape } from '../payments-list-footer/payments-list-footer.styles';
import { styles as resumo } from '../payments-summary-card/payments-summary-card.styles';
import { styles as secao } from './payments-section.styles';

/** Luminância relativa da WCAG 2.2 para uma cor `#RRGGBB`. */
function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((inicio) => {
    const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contraste(a: unknown, b: unknown): number {
  const [claro, escuro] = [luminancia(String(a)), luminancia(String(b))].sort((x, y) => y - x);
  return (claro! + 0.05) / (escuro! + 0.05);
}

const TELA = color.surface.background;
const CARTAO_DA_LINHA = linha.card.backgroundColor;
const CARTAO_DO_RESUMO = resumo.card.backgroundColor;

describe('contraste de Pagamentos pendentes', () => {
  it.each([
    ['cliente', linha.client.color, CARTAO_DA_LINHA],
    ['OS e vencimento', linha.meta.color, CARTAO_DA_LINHA],
    ['saldo', linha.amount.color, CARTAO_DA_LINHA],
    ['saldo em atraso', linha.overdue.color, CARTAO_DA_LINHA],
    ['status Atrasado', statusStyles.ATRASADO.color, CARTAO_DA_LINHA],
    ['status Parcial', statusStyles.PARCIAL.color, CARTAO_DA_LINHA],
    ['status Pendente', statusStyles.PENDENTE.color, CARTAO_DA_LINHA],
    ['rótulo do resumo', resumo.label.color, CARTAO_DO_RESUMO],
    ['total a receber', resumo.amount.color, CARTAO_DO_RESUMO],
    ['total em atraso', resumo.overdue.color, CARTAO_DO_RESUMO],
    ['título da seção', secao.title.color, TELA],
    ['quantidade', secao.count.color, TELA],
    ['frase do rodapé', rodape.text.color, TELA],
    ['título do cartão de estado', estado.title.color, estado.card.backgroundColor],
    ['mensagem do cartão de estado', estado.message.color, estado.card.backgroundColor],
    ['aviso de falha ao atualizar', alerta.message.color, alerta.container.backgroundColor],
  ])('should reach 4.5:1 when painting %s', (_texto, frente, fundo) => {
    const razao = contraste(frente, fundo);

    expect(razao).toBeGreaterThanOrEqual(4.5);
  });
});
