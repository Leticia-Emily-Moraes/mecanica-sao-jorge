/**
 * QA da F47 (CRIVO): contrato da conferência de sessão (`isTokenRejected`,
 * US-INI-NAV-05) com a API REAL. Mock só na borda (`config/env`).
 *
 * Só roda com `QA_F47_API` (com `/api/v1`), `QA_F47_EMAIL`, `QA_F47_SENHA` e
 * `QA_F47_TOKEN_INATIVO` (emitido antes de o usuário dele ser desativado),
 * contra banco descartável. Dados fictícios.
 */
import { autenticar } from '@/services/auth-service';
import { isTokenRejected } from '@/services/session-check';

const mockApi = process.env.QA_F47_API ?? '';
jest.mock('@/config/env', () => ({ getApiBaseUrl: (): string => mockApi }));

const describeWithApi = mockApi === '' ? describe.skip : describe;

describeWithApi('isTokenRejected com a API real', () => {
  let validToken = '';

  beforeAll(async () => {
    const session = await autenticar(
      process.env.QA_F47_EMAIL ?? '',
      process.env.QA_F47_SENHA ?? '',
    );
    validToken = session.token;
  });

  it('should return false when the API accepts the token', async () => {
    await expect(isTokenRejected(validToken)).resolves.toBe(false);
  });

  it('should return true when the token signature was altered', async () => {
    const [header, payload, signature = ''] = validToken.split('.');
    const first = signature.startsWith('A') ? 'B' : 'A';

    await expect(
      isTokenRejected(`${header}.${payload}.${first}${signature.slice(1)}`),
    ).resolves.toBe(true);
  });

  it('should return true when the token is not a JWT', async () => {
    await expect(isTokenRejected('token-ficticio')).resolves.toBe(true);
  });

  it('should return true when the user was deactivated after the token was issued', async () => {
    const revokedToken = process.env.QA_F47_TOKEN_INATIVO ?? '';

    expect(revokedToken).not.toBe('');
    await expect(isTokenRejected(revokedToken)).resolves.toBe(true);
  });
});
