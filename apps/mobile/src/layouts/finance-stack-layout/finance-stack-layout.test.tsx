import { render } from '@testing-library/react-native';

import { lerParcelaSelecionada, selecionarParcela } from '@/navigation/selected-parcel';
import { fakeParcel } from '@/test-utils/fake-parcel';

import FinanceiroLayout from './finance-stack-layout';

jest.mock('expo-router', () => {
  function Stack({ children }: { children?: unknown }): unknown {
    return children ?? null;
  }
  Stack.Screen = function Screen(): null {
    return null;
  };
  return { Stack };
});

describe('FinanceiroLayout', () => {
  it('should forget the chosen parcel when the Financeiro stack unmounts', () => {
    const { unmount } = render(<FinanceiroLayout />);
    selecionarParcela(fakeParcel());

    unmount();

    expect(lerParcelaSelecionada(7)).toBeNull();
  });
});
