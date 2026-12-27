import { useCallback, useEffect, useState } from 'react';

export interface PullToRefresh {
  readonly refreshing: boolean;
  readonly onRefresh: () => void;
}

/**
 * Indicador só no gesto de puxar: ligado numa recarga programática, o iOS
 * desloca a lista.
 */
export function usePullToRefresh(atualizando: boolean, atualizar: () => void): PullToRefresh {
  const [puxada, setPuxada] = useState(false);

  useEffect(() => {
    if (puxada && !atualizando) {
      setPuxada(false);
    }
  }, [puxada, atualizando]);

  const onRefresh = useCallback((): void => {
    setPuxada(true);
    atualizar();
  }, [atualizar]);

  return { refreshing: puxada && atualizando, onRefresh };
}
