import { render, screen } from '@testing-library/react-native';

import { LoadingCards } from './loading-cards';

describe('LoadingCards', () => {
  it('should expose a busy progress bar when shown', () => {
    render(<LoadingCards label="Carregando…" count={4} density="regular" testID="esqueleto" />);

    const barra = screen.getByRole('progressbar', { name: 'Carregando…' });
    expect(barra.props.accessibilityState).toEqual({ busy: true });
    expect(screen.getAllByTestId('esqueleto')).toHaveLength(4);
  });
});
