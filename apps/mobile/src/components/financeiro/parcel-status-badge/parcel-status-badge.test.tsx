import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { TestStyle } from '@/test-utils/flat-style';
import { color } from '@/theme/tokens';

import { ParcelStatusBadge, textoDoStatus } from './parcel-status-badge';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

type No = ReturnType<typeof screen.getByText>;

describe('ParcelStatusBadge', () => {
  it.each([
    ['ATRASADO', 'Atrasada'],
    ['PENDENTE', 'Pendente'],
    ['PARCIAL', 'Parcial'],
    ['PAGO', 'Paga'],
  ] as const)('should show text for the API status %s', (status, texto) => {
    render(<ParcelStatusBadge status={status} />);

    expect(screen.getByText(texto)).toBeTruthy();
    expect(textoDoStatus(status)).toBe(texto);
  });

  it('should paint the overdue badge with the primary token', () => {
    render(<ParcelStatusBadge status="ATRASADO" />);

    const fundos = screen.UNSAFE_root.findAll((no: No) => typeof no.type === 'string').map(
      (no: No) => StyleSheet.flatten(no.props.style as TestStyle)?.backgroundColor,
    );

    expect(fundos).toContain(color.status.overdue);
  });
});
