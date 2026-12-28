import { renderHook } from '@testing-library/react-native';

import { useIdempotencyKey } from './use-idempotency-key';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('useIdempotencyKey', () => {
  it('should keep the same key when the form renders again', () => {
    const { result, rerender } = renderHook(() => useIdempotencyKey());
    const primeira = result.current;

    rerender({});

    expect(result.current).toBe(primeira);
    expect(primeira).toMatch(UUID);
  });

  it('should give another key when another form opens', () => {
    const primeiro = renderHook(() => useIdempotencyKey());
    const segundo = renderHook(() => useIdempotencyKey());

    expect(segundo.result.current).not.toBe(primeiro.result.current);
  });
});
