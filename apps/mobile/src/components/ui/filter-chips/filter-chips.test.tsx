import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { TestStyle } from '@/test-utils/flat-style';

import { FilterChips } from './filter-chips';

const OPCOES = [
  { value: 'todas', label: 'Todas' },
  { value: 'aberta', label: 'Aberta' },
];

describe('FilterChips', () => {
  it('should expose the selected chip by state and not only by color when rendered', () => {
    render(<FilterChips label="Filtrar" options={OPCOES} value="aberta" onChange={jest.fn()} />);

    const marcado = screen.getByRole('radio', { name: 'Aberta' });
    const outro = screen.getByRole('radio', { name: 'Todas' });
    expect(marcado.props.accessibilityState).toEqual({ checked: true, selected: true });
    expect(outro.props.accessibilityState).toEqual({ checked: false, selected: false });
    const familia = (texto: string): string | undefined =>
      StyleSheet.flatten(screen.getByText(texto).props.style as TestStyle).fontFamily;
    expect(familia('Aberta')).not.toBe(familia('Todas'));
  });

  it('should report the pressed value when a chip is pressed', () => {
    const onChange = jest.fn();
    render(<FilterChips label="Filtrar" options={OPCOES} value="todas" onChange={onChange} />);

    fireEvent.press(screen.getByRole('radio', { name: 'Aberta' }));

    expect(onChange).toHaveBeenCalledWith('aberta');
  });

  it('should give each chip a touch area of at least 44 points when rendered', () => {
    render(<FilterChips label="Filtrar" options={OPCOES} value="todas" onChange={jest.fn()} />);

    const estilo = StyleSheet.flatten(
      screen.getByRole('radio', { name: 'Todas' }).props.style as TestStyle,
    );
    expect(estilo.minHeight).toBeGreaterThanOrEqual(44);
    expect(estilo.minWidth).toBeGreaterThanOrEqual(44);
  });
});
