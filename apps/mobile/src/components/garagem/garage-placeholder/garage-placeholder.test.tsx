import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { GarageLoadError, GarageLoading } from './garage-placeholder';

describe('GaragePlaceholder', () => {
  let anunciar: jest.SpyInstance;

  beforeEach(() => {
    anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
  });

  afterEach(() => {
    anunciar.mockRestore();
  });

  it('should show and announce the loading of the garage section', () => {
    render(<GarageLoading />);

    expect(screen.getAllByTestId('garage-skeleton').length).toBeGreaterThan(0);
    expect(anunciar).toHaveBeenCalledWith('Carregando vagas…');
  });

  it('should announce the failure and retry when the button is pressed', () => {
    const tentar = jest.fn();
    render(<GarageLoadError onRetry={tentar} />);

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente, carregar as vagas' }));

    expect(tentar).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Não foi possível carregar as vagas')).toBeTruthy();
    expect(anunciar).toHaveBeenCalledWith(
      'Não foi possível carregar as vagas. Verifique a internet da oficina e tente de novo.',
    );
  });
});
