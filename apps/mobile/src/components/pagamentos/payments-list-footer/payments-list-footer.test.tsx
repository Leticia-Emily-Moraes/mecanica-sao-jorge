import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { PaymentsListFooter } from './payments-list-footer';

describe('PaymentsListFooter', () => {
  let anunciar: jest.SpyInstance;

  beforeEach(() => {
    anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    anunciar.mockClear();
  });

  it('should render nothing when there is no next page in progress', () => {
    render(<PaymentsListFooter loading={false} failed={false} onRetry={jest.fn()} />);

    expect(screen.toJSON()).toBeNull();
  });

  it('should announce that more installments are loading', () => {
    render(<PaymentsListFooter loading failed={false} onRetry={jest.fn()} />);

    expect(screen.getByText('Carregando mais parcelas…')).toBeTruthy();
    expect(anunciar).toHaveBeenCalledWith('Carregando mais parcelas…');
  });

  it('should offer to retry when the next page fails', () => {
    const onRetry = jest.fn();
    render(<PaymentsListFooter loading={false} failed onRetry={onRetry} />);

    fireEvent.press(
      screen.getByRole('button', { name: 'Tentar novamente, carregar mais parcelas' }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(anunciar).toHaveBeenCalledWith('Não foi possível carregar mais parcelas.');
  });
});
