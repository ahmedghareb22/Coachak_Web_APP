import { describe, expect, it } from 'vitest';
import axios from 'axios';
import { toApiError } from '@/lib/api/errors';

describe('toApiError', () => {
  it('maps 500 to SERVER retryable', () => {
    const err = toApiError(
      new axios.AxiosError('fail', '500', undefined, undefined, {
        status: 500,
        data: {},
        statusText: 'Error',
        headers: {},
        config: {} as never,
      }),
    );
    expect(err.code).toBe('SERVER');
    expect(err.retryable).toBe(true);
    expect(err.messageKey).toBe('errors.server');
  });

  it('maps network failure', () => {
    const err = toApiError(new axios.AxiosError('Network', 'ERR_NETWORK'));
    expect(err.code).toBe('NETWORK');
    expect(err.retryable).toBe(true);
  });

  it('maps 401 to UNAUTHORIZED', () => {
    const err = toApiError(
      new axios.AxiosError('fail', '401', undefined, undefined, {
        status: 401,
        data: {},
        statusText: 'Unauthorized',
        headers: {},
        config: {} as never,
      }),
    );
    expect(err.code).toBe('UNAUTHORIZED');
    expect(err.messageKey).toBe('errors.session_expired');
  });
});
