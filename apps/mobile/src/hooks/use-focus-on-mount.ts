import { type RefObject, useEffect, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, type Text } from 'react-native';

/** Leva o foco do leitor de tela ao texto quando ele aparece, se `ativo`. */
export function useFocusOnMount(ativo: boolean): RefObject<Text | null> {
  const ref = useRef<Text>(null);

  useEffect(() => {
    if (!ativo) {
      return;
    }
    const alvo = findNodeHandle(ref.current);
    if (alvo !== null) {
      AccessibilityInfo.setAccessibilityFocus(alvo);
    }
  }, [ativo]);

  return ref;
}
