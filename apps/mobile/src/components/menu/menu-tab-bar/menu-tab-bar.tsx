import type { ReactElement } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarItem } from '@/components/ui/tab-bar-item';
import type { TabBarIconName } from '@/components/ui/tab-bar-item';
import { t } from '@/i18n/strings';
import type { MenuTabKey } from '@/navigation/menu-tab-key';

import { bottomInset, styles, visual } from './menu-tab-bar.styles';

export type { MenuTabKey };

interface TabBarEntry {
  readonly key: MenuTabKey;
  readonly icon: TabBarIconName;
  readonly label: string;
  readonly accessibilityLabel: string;
  /** Módulo já programado: o item navega. Os demais seguem indisponíveis. */
  readonly available: boolean;
}

/**
 * Os 5 itens do frame `276:4987`, na ordem dele (F47). Financeiro segue
 * desabilitado e sem navegação até a F43. Os ícones são Ionicons parecidos com
 * os do arquivo (P-10 da planilha F41: a diferença de desenho segue aberta).
 */
const ENTRIES: readonly TabBarEntry[] = [
  {
    key: 'inicio',
    icon: 'home-outline',
    label: t('menu.tabbar.inicio.rotulo'),
    accessibilityLabel: t('menu.tabbar.inicio.acessivel'),
    available: true,
  },
  {
    key: 'ordens',
    icon: 'document-text-outline',
    label: t('menu.tabbar.ordens.rotulo'),
    accessibilityLabel: t('menu.tabbar.ordens.acessivel'),
    available: true,
  },
  {
    key: 'clientes',
    icon: 'people-outline',
    label: t('menu.tabbar.clientes.rotulo'),
    accessibilityLabel: t('menu.tabbar.clientes.acessivel'),
    available: true,
  },
  {
    key: 'catalogo',
    icon: 'cube-outline',
    label: t('menu.tabbar.catalogo.rotulo'),
    accessibilityLabel: t('menu.tabbar.catalogo.acessivel'),
    available: true,
  },
  {
    key: 'financeiro',
    icon: 'card-outline',
    label: t('menu.tabbar.financeiro.rotulo'),
    accessibilityLabel: t('menu.tabbar.financeiro.indisponivel'),
    available: false,
  },
];

/** Células iguais só enquanto o rótulo mais longo, já ampliado, couber numa delas. */
function cabeEmUmaLinha(larguraDaTela: number, escalaDaFonte: number): boolean {
  const celula = Math.min(larguraDaTela, visual.maxWidth) / ENTRIES.length;
  return escalaDaFonte * visual.widestLabel + visual.ringWidth <= celula;
}

export interface MenuTabBarProps {
  /** Aba da rota atual; `null` quando a rota não pertence a nenhuma aba. */
  readonly selectedKey?: MenuTabKey | null;
  readonly onSelect?: (key: MenuTabKey) => void;
}

export function MenuTabBar({ selectedKey = null, onSelect }: MenuTabBarProps): ReactElement {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const wrapped = !cabeEmUmaLinha(width, fontScale);

  return (
    <View style={[styles.wrapper, bottomInset(insets.bottom)]}>
      {/* A `key` remonta a barra: no iOS o texto não é remedido quando a fonte
          do sistema muda com o app aberto, e o rótulo fica cortado. */}
      <View
        key={fontScale}
        testID="menu-tab-bar"
        accessibilityRole="tablist"
        style={[styles.bar, wrapped && styles.barWrapped]}
      >
        {ENTRIES.map((entry) => (
          <TabBarItem
            key={entry.key}
            icon={entry.icon}
            label={entry.label}
            accessibilityLabel={entry.accessibilityLabel}
            selected={entry.available && entry.key === selectedKey}
            unavailable={!entry.available}
            wrapped={wrapped}
            onPress={entry.available ? () => onSelect?.(entry.key) : undefined}
          />
        ))}
      </View>
    </View>
  );
}
