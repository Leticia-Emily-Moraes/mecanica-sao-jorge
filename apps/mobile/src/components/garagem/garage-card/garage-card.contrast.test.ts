import { color, minTouchTarget } from '@/theme/tokens';

import { styles } from './garage-card.styles';

/** Luminância relativa da WCAG 2.2 para uma cor `#RRGGBB`. */
function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((inicio) => {
    const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro! + 0.05) / (escuro! + 0.05);
}

describe('contraste e alvo da seção Garagem', () => {
  it.each([
    ['texto primário no cartão', color.text.primary, color.surface.default],
    ['texto secundário no cartão', color.text.secondary, color.surface.default],
    ['texto secundário no fundo da tela', color.text.secondary, color.surface.background],
    ['indicador de ocupação', color.text.primary, color.surface.neutral],
    ['letra da vaga livre', color.text.primary, color.surface.neutral],
  ])('should reach 4.5:1 when painting %s', (_caso, frente, fundo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['segmento ocupado no fundo', color.text.primary, color.surface.background],
    ['segmento livre no fundo', color.border.default, color.surface.background],
    ['ocupado ao lado de livre', color.text.primary, color.border.default],
  ])('should reach 3:1 when painting %s', (_caso, frente, fundo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(3);
  });

  it('should keep a touch target of at least 24 when drawing the card', () => {
    expect(minTouchTarget).toBeGreaterThanOrEqual(24);
    expect(styles.card.minHeight).toBe(minTouchTarget);
  });
});
