import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpClient } from '../../../src/infrastructure/api/httpClient';

describe('httpClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends JSON requests with Authorization Bearer header when token is present', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const client = createHttpClient({
      baseUrl: 'http://localhost:5000/api',
      getToken: () => 'jwt-token-123',
    });

    const result = await client.post<{ status: string }>('/events/1/book', {
      tickets: 2,
    });

    expect(result).toEqual({ status: 'ok' });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5000/api/events/1/book',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ tickets: 2 }),
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: 'Bearer jwt-token-123',
        }),
      })
    );
  });
});
