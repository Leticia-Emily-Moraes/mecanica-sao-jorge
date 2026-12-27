import { fakeResponse, mockFetch } from '@/test-utils/fake-response';

import { isTokenRejected, SESSION_CHECK_TIMEOUT_MS } from './session-check';

describe('isTokenRejected', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = mockFetch();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should return true when the API answers 401', async () => {
    fetchMock.mockResolvedValue(fakeResponse(401, {}));

    await expect(isTokenRejected('token-ficticio')).resolves.toBe(true);
  });

  it.each([200, 403, 500, 503])('should return false when the API answers %i', async (status) => {
    fetchMock.mockResolvedValue(fakeResponse(status, {}));

    await expect(isTokenRejected('token-ficticio')).resolves.toBe(false);
  });

  it('should return false when there is no network', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(isTokenRejected('token-ficticio')).resolves.toBe(false);
  });

  it('should give up and return false when the API does not answer in time', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );

    const result = isTokenRejected('token-ficticio');
    await jest.advanceTimersByTimeAsync(SESSION_CHECK_TIMEOUT_MS);

    await expect(result).resolves.toBe(false);
  });
});
