import { fireEvent, render, screen } from '@testing-library/react-native';

import { SectionError } from './section-error';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('SectionError', () => {
  it('should show what failed and retry when asked', () => {
    const onTentar = jest.fn();
    render(<SectionError onTentar={onTentar} />);

    expect(screen.getByText('Não foi possível carregar')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(onTentar).toHaveBeenCalledTimes(1);
  });
});
