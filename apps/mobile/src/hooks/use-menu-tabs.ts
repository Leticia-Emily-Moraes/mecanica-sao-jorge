import { usePathname, useRouter } from 'expo-router';

import type { MenuTabKey } from '@/navigation/menu-tab-key';

export interface MenuTabs {
  readonly selectedTab: MenuTabKey | null;
  /** A barra inferior só aparece nas telas de lista; detalhe e formulários ficam sem ela. */
  readonly showTabBar: boolean;
  readonly selectTab: (key: MenuTabKey) => void;
}

/** Rota raiz de cada aba habilitada; Financeiro fica de fora até a F43. */
const ROTAS = {
  inicio: '/inicio',
  ordens: '/ordens-servico',
  clientes: '/clientes',
  catalogo: '/catalogo',
} as const satisfies Partial<Record<MenuTabKey, string>>;

const ABAS = Object.keys(ROTAS) as ReadonlyArray<keyof typeof ROTAS>;

/** Aba escolhida a partir do caminho, incluindo as telas internas do módulo. */
export function tabDoCaminho(caminho: string): MenuTabKey | null {
  return (
    ABAS.find((aba) => caminho === ROTAS[aba] || caminho.startsWith(`${ROTAS[aba]}/`)) ?? null
  );
}

/** A barra só aparece na tela raiz de cada aba. */
export function mostrarTabBar(caminho: string): boolean {
  return ABAS.some((aba) => caminho === ROTAS[aba]);
}

/** Liga a tab bar à navegação: qual aba está ativa e para onde cada toque leva. */
export function useMenuTabs(): MenuTabs {
  const pathname = usePathname();
  const router = useRouter();

  return {
    selectedTab: tabDoCaminho(pathname),
    showTabBar: mostrarTabBar(pathname),
    selectTab: (key) => {
      if (key !== 'financeiro') {
        router.navigate(ROTAS[key]);
      }
    },
  };
}
