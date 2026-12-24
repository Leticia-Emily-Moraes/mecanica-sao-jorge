import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { ScrollView } from 'react-native';

import { gapStyle, styles } from './detail-scroll.styles';

export type DetailScrollGap = 'compact' | 'regular';

export interface DetailScrollProps {
  readonly children: ReactNode;
  /** Espaço entre os blocos: `compact` (12, detalhe do cliente) ou `regular` (16, detalhe do veículo). */
  readonly gap?: DetailScrollGap;
  /** Cada valor novo acima de zero leva a rolagem ao topo, onde os avisos aparecem. */
  readonly sinalDeTopo?: number;
}

/** Rolagem do conteúdo de uma tela de detalhe (F35): respiro em cima e embaixo e espaço fixo entre blocos. */
export function DetailScroll({
  children,
  gap = 'regular',
  sinalDeTopo = 0,
}: DetailScrollProps): ReactElement {
  const rolagem = useRef<ScrollView>(null);

  useEffect(() => {
    if (sinalDeTopo > 0) {
      rolagem.current?.scrollTo({ y: 0, animated: true });
    }
  }, [sinalDeTopo]);

  return (
    <ScrollView
      ref={rolagem}
      contentContainerStyle={[styles.content, gapStyle(gap)]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}
