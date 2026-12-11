import { EventItem, EventSearchFilters } from '../../domain/types/event';
import { HttpClient } from './httpClient';

export interface EventsApi {
  listUpcoming(): Promise<EventItem[]>;
  search(filters: EventSearchFilters): Promise<EventItem[]>;
}

function buildSearchQuery(filters: EventSearchFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = value?.trim();
    if (trimmed) {
      params.set(key, trimmed);
    }
  }
  const qs = params.toString();
  return qs ? `/events/search?${qs}` : '/events/search';
}

/**
 * Events API adapter communicating with /api/events endpoints.
 */
export function createEventsApi(httpClient: HttpClient): EventsApi {
  return {
    listUpcoming(): Promise<EventItem[]> {
      return httpClient.get<EventItem[]>('/events');
    },
    search(filters: EventSearchFilters): Promise<EventItem[]> {
      return httpClient.get<EventItem[]>(buildSearchQuery(filters));
    },
  };
}
