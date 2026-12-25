import { isTokenExpired } from './token-expiry';

const NOW = 1_800_000_000_000;

function fakeJwt(payload: unknown): string {
  const encoded = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return `cabecalho.${encoded}.assinatura`;
}

describe('isTokenExpired', () => {
  it('should return true when exp is in the past', () => {
    expect(isTokenExpired(fakeJwt({ exp: NOW / 1000 - 1 }), NOW)).toBe(true);
  });

  it('should return true when exp is exactly now', () => {
    expect(isTokenExpired(fakeJwt({ exp: NOW / 1000 }), NOW)).toBe(true);
  });

  it('should return false when exp is in the future', () => {
    expect(isTokenExpired(fakeJwt({ exp: NOW / 1000 + 60 }), NOW)).toBe(false);
  });

  it.each(['token-opaco', 'a.%%%.c', fakeJwt({}), fakeJwt({ exp: 'ontem' }), fakeJwt(null)])(
    'should leave the decision to the API when exp cannot be read (%s)',
    (token) => {
      expect(isTokenExpired(token, NOW)).toBe(false);
    },
  );
});
