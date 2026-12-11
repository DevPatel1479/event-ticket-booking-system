import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App, { AppServices } from '../../../src/App';

function createStubServices(
  overrides: Partial<AppServices> = {}
): AppServices {
  return {
    authApi: {
      login: vi.fn(),
      register: vi.fn(),
    },
    eventsApi: {
      listUpcoming: vi.fn().mockResolvedValue([]),
      search: vi.fn().mockResolvedValue([]),
      create: vi.fn(),
      update: vi.fn(),
      addSeats: vi.fn(),
      remove: vi.fn(),
    },
    bookingsApi: {
      bookTickets: vi.fn(),
      getMyBookings: vi.fn().mockResolvedValue([]),
      cancelBooking: vi.fn(),
    },
    ...overrides,
  };
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('redirects unauthenticated visitors from / to /login with Navbar', async () => {
    render(<App services={createStubServices()} initialEntries={['/']} />);

    expect(
      await screen.findByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /switch to dark mode/i })
    ).toBeInTheDocument();
  });
});
