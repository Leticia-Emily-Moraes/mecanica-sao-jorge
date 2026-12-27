import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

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

const ABAS = Object.keys(ROTAS) as (keyof typeof ROTAS)[];

/** Aba escolhida a partir do caminho, incluindo as telas internas do módulo. */
export function tabDoCaminho(caminho: string): MenuTabKey | null {
  return ABAS.find((aba) => caminho === ROTAS[aba] || caminho.startsWith(`${ROTAS[aba]}/`)) ?? null;
}

/** A barra só aparece na tela raiz de cada aba. */
export function mostrarTabBar(caminho: string): boolean {
  return ABAS.some((aba) => caminho === ROTAS[aba]);
}

/** Liga a tab bar à navegação: qual aba está ativa e para onde cada toque leva. */
export function useMenuTabs(): MenuTabs {
  const pathname = usePathname();
  const router = useRouter();
  // Toque duplo: o segundo chega antes do redesenho, ainda com o caminho antigo.
  // A trava é síncrona e vale para qualquer aba até a rota mudar.
  const navigating = useRef(false);

  useEffect(() => {
    navigating.current = false;
  }, [pathname]);

  return {
    selectedTab: tabDoCaminho(pathname),
    showTabBar: mostrarTabBar(pathname),
    // O histórico fica no máximo em [Início, aba atual]: o voltar do Android
    // leva ao Início em vez de percorrer as abas já visitadas.
    selectTab: (key) => {
      if (navigating.current || key === 'financeiro' || pathname === ROTAS[key]) {
        return;
      }
      navigating.current = true;
      if (key === 'inicio') {
        router.dismissTo(ROTAS.inicio);
      } else if (pathname === ROTAS.inicio) {
        router.push(ROTAS[key]);
      } else {
        router.replace(ROTAS[key]);
      }
    },
  };
}
