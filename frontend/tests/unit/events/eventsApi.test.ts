import { describe, expect, it, vi } from 'vitest';
import { createEventsApi } from '../../../src/infrastructure/api/eventsApi';
import { HttpClient } from '../../../src/infrastructure/api/httpClient';

describe('eventsApi', () => {
  it('fetches upcoming events and builds clean query string for search', async () => {
    const httpClient = {
      get: vi.fn().mockResolvedValue([]),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    } satisfies HttpClient;

    const eventsApi = createEventsApi(httpClient);

    await eventsApi.listUpcoming();
    expect(httpClient.get).toHaveBeenNthCalledWith(1, '/events');

    await eventsApi.search({
      name: 'Live',
      category: 'concert',
      venue: '   ',
      minPrice: '20',
      maxPrice: '100',
    });
    expect(httpClient.get).toHaveBeenNthCalledWith(
      2,
      '/events/search?name=Live&category=concert&minPrice=20&maxPrice=100'
    );
  });
});
