import { render, screen } from '@testing-library/react-native';
import { Path } from 'react-native-svg';

import type { MenuTabKey } from '@/navigation/menu-tab-key';

import { TAB_ICON_PATHS, TabIcon } from './tab-icon';

const TABS: readonly MenuTabKey[] = ['inicio', 'ordens', 'clientes', 'catalogo', 'financeiro'];

describe('TabIcon', () => {
  it.each(TABS)('should draw the frame vector of %s with the given color', (tab) => {
    render(<TabIcon tab={tab} color="#FFFFFF" size={22} />);

    const paths = screen.UNSAFE_getAllByType(Path);

    expect(paths.map((path) => path.props.d as string)).toEqual(TAB_ICON_PATHS[tab]);
    for (const path of paths) {
      expect(path.props).toMatchObject({ stroke: '#FFFFFF', strokeWidth: 1.83333 });
    }
  });

  it('should give each tab a different drawing', () => {
    const drawings = TABS.map((tab) => TAB_ICON_PATHS[tab].join());

    expect(new Set(drawings).size).toBe(TABS.length);
  });
});
