import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { TestStyle } from '@/test-utils/flat-style';
import { color } from '@/theme/tokens';

import { StatusBadge } from './status-badge';

function badgeStyle(): TestStyle {
  return StyleSheet.flatten(screen.getByTestId('status-badge').props.style as TestStyle);
}

/** Razão de contraste da WCAG entre duas cores `#RRGGBB`. */
function contraste(a: string, b: string): number {
  const [claro, escuro] = [a, b]
    .map((hex) => {
      const [r, g, azul] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * azul;
    })
    .sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

describe('StatusBadge', () => {
  it('should show the status text, so the meaning never depends on color alone', () => {
    render(<StatusBadge label="EM ANDAMENTO" tone="inProgress" />);

    expect(screen.getByText('EM ANDAMENTO')).toBeTruthy();
  });

  it('should fill the in-progress badge with the in-progress color and white text', () => {
    render(<StatusBadge label="EM ANDAMENTO" tone="inProgress" />);

    expect(badgeStyle().backgroundColor).toBe(color.status.inProgress);
    expect(
      StyleSheet.flatten(screen.getByText('EM ANDAMENTO').props.style as TestStyle).color,
    ).toBe(color.text.onBrand);
  });

  it('should fill the delivered badge with the success color and white text', () => {
    render(<StatusBadge label="ENTREGUE" tone="success" />);

    expect(badgeStyle().backgroundColor).toBe(color.feedback.success);
    expect(StyleSheet.flatten(screen.getByText('ENTREGUE').props.style as TestStyle).color).toBe(
      color.text.onBrand,
    );
  });

  it.each([
    ['osOpen', color.status.open],
    ['osAnalysis', color.status.analysis],
    ['osWaitingPart', color.status.waitingPart],
    ['inProgress', color.status.inProgress],
    ['osFinished', color.status.finished],
    ['success', color.feedback.success],
    ['osCanceled', color.status.canceled],
  ] as const)('should keep AA contrast of the white text on the %s badge', (tone, fundo) => {
    render(<StatusBadge label="STATUS" tone={tone} />);

    expect(badgeStyle().backgroundColor).toBe(fundo);
    expect(contraste(fundo, color.text.onBrand)).toBeGreaterThanOrEqual(4.5);
  });

  it('should draw the neutral badge as an outline with dark text', () => {
    render(<StatusBadge label="ABERTA" tone="neutral" />);

    expect(badgeStyle()).toMatchObject({
      backgroundColor: color.surface.default,
      borderColor: color.border.default,
    });
    expect(StyleSheet.flatten(screen.getByText('ABERTA').props.style as TestStyle).color).toBe(
      color.text.primary,
    );
  });
});
