import { usePathname, useRouter } from 'expo-router';

import type { MenuTabKey } from '@/navigation/menu-tab-key';

export interface MenuTabs {
  readonly selectedTab: MenuTabKey | null;
  /** A barra inferior só aparece nas telas de lista; detalhe e formulários ficam sem ela. */
  readonly showTabBar: boolean;
  readonly selectTab: (key: MenuTabKey) => void;
}

/** Aba escolhida a partir do caminho. */
export function tabDoCaminho(caminho: string): MenuTabKey | null {
  if (caminho === '/ordens-servico' || caminho.startsWith('/ordens-servico/')) {
    return 'ordens';
  }
  if (caminho === '/clientes' || caminho.startsWith('/clientes/')) {
    return 'clientes';
  }
  if (caminho === '/financeiro' || caminho.startsWith('/financeiro/')) {
    return 'financeiro';
  }
  return caminho === '/catalogo' || caminho.startsWith('/catalogo/') ? 'catalogo' : null;
}

/** Telas raiz do menu: `/inicio` e a primeira tela de cada aba. */
export function mostrarTabBar(caminho: string): boolean {
  return ['/inicio', '/ordens-servico', '/clientes', '/catalogo', '/financeiro'].includes(caminho);
}

/** Liga a tab bar à navegação: qual aba está ativa e para onde cada toque leva. */
export function useMenuTabs(): MenuTabs {
  const pathname = usePathname();
  const router = useRouter();

  return {
    selectedTab: tabDoCaminho(pathname),
    showTabBar: mostrarTabBar(pathname),
    selectTab: (key) => {
      if (key === 'ordens') {
        router.navigate('/ordens-servico');
      }
      if (key === 'clientes') {
        router.navigate('/clientes');
      }
      if (key === 'catalogo') {
        router.navigate('/catalogo');
      }
      if (key === 'financeiro') {
        router.navigate('/financeiro');
      }
    },
  };
}
