import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookingItem } from '../../../src/domain/types/booking';
import { BookingsApi } from '../../../src/infrastructure/api/bookingsApi';
import { MyBookingsPage } from '../../../src/presentation/pages/MyBookingsPage';

const sampleBookings: BookingItem[] = [
  {
    id: 'b1',
    userId: 'u1',
    eventId: 'e1',
    tickets: 2,
    totalPrice: 159.98,
    status: 'CONFIRMED',
    bookedAt: '2026-12-11T10:00:00.000Z',
    event: {
      id: 'e1',
      eventCode: 'CONC-2027-01',
      name: 'Midnight Electric Live',
      venue: 'Starlight Arena',
      category: 'concert',
      dateTime: '2027-04-18T19:30:00.000Z',
      ticketPrice: 79.99,
      seatsAvailable: 148,
      createdAt: '',
      updatedAt: '',
    },
  },
];

function createStubBookingsApi(
  overrides: Partial<BookingsApi> = {}
): BookingsApi {
  return {
    bookTickets: vi.fn(),
    getMyBookings: vi.fn().mockResolvedValue(sampleBookings),
    cancelBooking: vi.fn(),
    ...overrides,
  };
}

describe('MyBookingsPage', () => {
  it('loads and displays user bookings on mount', async () => {
    const bookingsApi = createStubBookingsApi();

    render(<MyBookingsPage bookingsApi={bookingsApi} />);

    expect(
      await screen.findByText('Midnight Electric Live')
    ).toBeInTheDocument();
    expect(bookingsApi.getMyBookings).toHaveBeenCalledTimes(1);
  });
});
