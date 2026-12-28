import { renderHook } from '@testing-library/react-native';
import { AccessibilityInfo, findNodeHandle } from 'react-native';

import { useFocusOnMount } from './use-focus-on-mount';

jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({
  ...jest.requireActual('react-native/Libraries/ReactNative/RendererProxy'),
  findNodeHandle: jest.fn(),
}));

describe('useFocusOnMount', () => {
  const focus = jest.spyOn(AccessibilityInfo, 'setAccessibilityFocus');

  beforeEach(() => {
    focus.mockReset();
    jest.mocked(findNodeHandle).mockReset();
  });

  it('should move the screen reader focus when active and the node exists', () => {
    jest.mocked(findNodeHandle).mockReturnValue(42);

    renderHook(() => useFocusOnMount(true));

    expect(focus).toHaveBeenCalledWith(42);
  });

  it('should not move the focus when inactive', () => {
    jest.mocked(findNodeHandle).mockReturnValue(42);

    renderHook(() => useFocusOnMount(false));

    expect(focus).not.toHaveBeenCalled();
  });

  it('should not move the focus when the node does not exist', () => {
    jest.mocked(findNodeHandle).mockReturnValue(null);

    renderHook(() => useFocusOnMount(true));

    expect(focus).not.toHaveBeenCalled();
  });
});
