import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventItem } from '../../../src/domain/types/event';
import { EventsApi } from '../../../src/infrastructure/api/eventsApi';
import { EventsPage } from '../../../src/presentation/pages/EventsPage';

const sampleEvents: EventItem[] = [
  {
    id: 'e1',
    eventCode: 'CONC-2027-01',
    name: 'Midnight Electric Live',
    venue: 'Starlight Arena',
    category: 'concert',
    dateTime: '2027-04-18T19:30:00.000Z',
    ticketPrice: 79.99,
    seatsAvailable: 12,
    createdAt: '',
    updatedAt: '',
  },
];

function createStubEventsApi(overrides: Partial<EventsApi> = {}): EventsApi {
  return {
    listUpcoming: vi.fn().mockResolvedValue(sampleEvents),
    search: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    update: vi.fn(),
    addSeats: vi.fn(),
    remove: vi.fn(),
    ...overrides,
  };
}

describe('EventsPage', () => {
  it('loads and displays upcoming events on mount', async () => {
    const eventsApi = createStubEventsApi();

    render(<EventsPage eventsApi={eventsApi} onBookEvent={vi.fn()} />);

    expect(
      await screen.findByText('Midnight Electric Live')
    ).toBeInTheDocument();
    expect(eventsApi.listUpcoming).toHaveBeenCalledTimes(1);
  });
});
