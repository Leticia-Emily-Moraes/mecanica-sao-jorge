import type { ReactElement } from 'react';
import Svg, { Path } from 'react-native-svg';

import type { MenuTabKey } from '@/navigation/menu-tab-key';

/**
 * Vetores exportados da barra `277:5053` (originais em
 * `docs/design/F47-capturas/vetores/`), num quadro de 22 x 22.
 */
export const TAB_ICON_PATHS: Readonly<Record<MenuTabKey, readonly string[]>> = {
  inicio: [
    'M2.75 9.625L11 2.75L19.25 9.625V18.3333C19.25 18.5764 19.1534 18.8096 18.9815 18.9815C18.8096 19.1534 18.5764 19.25 18.3333 19.25H13.75V12.8333H8.25V19.25H3.66667C3.42355 19.25 3.19039 19.1534 3.01849 18.9815C2.84658 18.8096 2.75 18.5764 2.75 18.3333V9.625Z',
  ],
  ordens: [
    'M6.41667 2.75H15.5833C16.5959 2.75 17.4167 3.57081 17.4167 4.58333V17.4167C17.4167 18.4292 16.5959 19.25 15.5833 19.25H6.41667C5.40414 19.25 4.58333 18.4292 4.58333 17.4167V4.58333C4.58333 3.57081 5.40414 2.75 6.41667 2.75Z',
    'M8.25 7.33333H13.75M8.25 11H13.75M8.25 14.6667H11.9167',
  ],
  clientes: [
    'M11.4583 7.33333C11.4583 9.10525 10.0219 10.5417 8.25 10.5417C6.47809 10.5417 5.04167 9.10525 5.04167 7.33333C5.04167 5.56142 6.47809 4.125 8.25 4.125C10.0219 4.125 11.4583 5.56142 11.4583 7.33333Z',
    'M2.29167 18.3333C3.025 15.125 5.31667 13.75 8.25 13.75C11.1833 13.75 13.475 15.125 14.2083 18.3333',
    'M17.875 8.25C17.875 9.51565 16.849 10.5417 15.5833 10.5417C14.3177 10.5417 13.2917 9.51565 13.2917 8.25C13.2917 6.98435 14.3177 5.95833 15.5833 5.95833C16.849 5.95833 17.875 6.98435 17.875 8.25Z',
    'M15.5833 12.8333C17.875 12.8333 19.25 14.025 19.7083 16.5',
  ],
  catalogo: [
    'M2.75 6.41667L11 2.75L19.25 6.41667L11 10.0833L2.75 6.41667Z',
    'M19.25 6.41667V15.5833L11 19.25L2.75 15.5833V6.41667M11 19.25V10.0833',
  ],
  financeiro: [
    'M4.58333 5.5H17.4167C18.4292 5.5 19.25 6.32081 19.25 7.33333V15.5833C19.25 16.5959 18.4292 17.4167 17.4167 17.4167H4.58333C3.57081 17.4167 2.75 16.5959 2.75 15.5833V7.33333C2.75 6.32081 3.57081 5.5 4.58333 5.5Z',
    'M2.75 9.16667H19.25M6.41667 13.75H10.0833',
  ],
};

const VIEW_BOX = '0 0 22 22';
const STROKE_WIDTH = 1.83333;

export interface TabIconProps {
  readonly tab: MenuTabKey;
  readonly color: string;
  readonly size: number;
  /** 1 é opaco; o item indisponível passa a opacidade do token. */
  readonly opacity?: number;
}

/** Ícone decorativo da barra: o nome acessível é o do item que o contém. */
export function TabIcon({ tab, color, size, opacity = 1 }: TabIconProps): ReactElement {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={VIEW_BOX}
      fill="none"
      opacity={opacity}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {TAB_ICON_PATHS[tab].map((path) => (
        <Path
          key={path}
          d={path}
          stroke={color}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
