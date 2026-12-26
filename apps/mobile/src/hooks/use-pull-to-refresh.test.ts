import { act, renderHook } from '@testing-library/react-native';
import { useState } from 'react';

import { usePullToRefresh } from './use-pull-to-refresh';

describe('usePullToRefresh', () => {
  /** A recarga começa na mesma atualização do gesto, como nos hooks de dados. */
  function montar() {
    return renderHook(() => {
      const [atualizando, setAtualizando] = useState(false);
      const puxar = usePullToRefresh(atualizando, () => setAtualizando(true));
      return { puxar, setAtualizando };
    });
  }

  it('should not show the spinner when the reload was not pulled', () => {
    const { result } = montar();

    act(() => result.current.setAtualizando(true));

    expect(result.current.puxar.refreshing).toBe(false);
  });

  it('should show the spinner only while the pulled reload runs', () => {
    const { result } = montar();

    act(() => result.current.puxar.onRefresh());
    expect(result.current.puxar.refreshing).toBe(true);

    act(() => result.current.setAtualizando(false));
    act(() => result.current.setAtualizando(true));
    expect(result.current.puxar.refreshing).toBe(false);
  });
});
