import { ReactNode, useMemo, useState } from 'react';
import {
  BrowserRouter,
  MemoryRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthProvider,
} from './application/context/AuthContext';
import { ThemeProvider } from './application/context/ThemeContext';
import { AuthApi, createAuthApi } from './infrastructure/api/authApi';
import {
  BookingsApi,
  createBookingsApi,
} from './infrastructure/api/bookingsApi';
import { createEventsApi, EventsApi } from './infrastructure/api/eventsApi';
import { EventItem } from './domain/types/event';
import { createHttpClient } from './infrastructure/api/httpClient';
import { BookTicketsModal } from './presentation/components/BookTicketsModal';
import { Navbar } from './presentation/components/Navbar';
import {
  GuestOnlyRoute,
  ProtectedRoute,
} from './presentation/components/ProtectedRoute';
import { AdminEventsPage } from './presentation/pages/AdminEventsPage';
import { EventsPage } from './presentation/pages/EventsPage';
import { LoginPage } from './presentation/pages/LoginPage';
import { MyBookingsPage } from './presentation/pages/MyBookingsPage';
import { RegisterPage } from './presentation/pages/RegisterPage';

export interface AppServices {
  authApi: AuthApi;
  eventsApi: EventsApi;
  bookingsApi: BookingsApi;
}

export interface AppProps {
  services?: AppServices;
  initialEntries?: string[];
}

function createDefaultServices(): AppServices {
  const httpClient = createHttpClient({
    baseUrl: import.meta.env.VITE_API_URL || '/api',
    getToken: () => window.localStorage.getItem(AUTH_TOKEN_KEY),
    onUnauthorized: () => {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_USER_KEY);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    },
  });

  return {
    authApi: createAuthApi(httpClient),
    eventsApi: createEventsApi(httpClient),
    bookingsApi: createBookingsApi(httpClient),
  };
}

function RouterShell({
  initialEntries,
  children,
}: {
  initialEntries?: string[];
  children: ReactNode;
}) {
  const futureFlags = {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  };

  if (initialEntries) {
    return (
      <MemoryRouter initialEntries={initialEntries} future={futureFlags}>
        {children}
      </MemoryRouter>
    );
  }

  return <BrowserRouter future={futureFlags}>{children}</BrowserRouter>;
}

/**
 * Root EventHub SPA integrating theme, authentication, navigation, and role-based routes.
 */
export default function App({ services, initialEntries }: AppProps) {
  const resolvedServices = useMemo(
    () => services ?? createDefaultServices(),
    [services]
  );
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [eventsRefreshKey, setEventsRefreshKey] = useState(0);

  const handleBooked = () => {
    setSelectedEvent(null);
    setEventsRefreshKey((prev) => prev + 1);
  };

  return (
    <ThemeProvider>
      <AuthProvider authApi={resolvedServices.authApi}>
        <RouterShell initialEntries={initialEntries}>
          <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Navigate to="/events" replace />} />
                <Route
                  path="/login"
                  element={
                    <GuestOnlyRoute>
                      <LoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <GuestOnlyRoute>
                      <RegisterPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/events"
                  element={
                    <ProtectedRoute>
                      <EventsPage
                        eventsApi={resolvedServices.eventsApi}
                        onBookEvent={setSelectedEvent}
                        refreshKey={eventsRefreshKey}
                      />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bookings"
                  element={
                    <ProtectedRoute>
                      <MyBookingsPage
                        bookingsApi={resolvedServices.bookingsApi}
                      />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminEventsPage eventsApi={resolvedServices.eventsApi} />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/events" replace />} />
              </Routes>
            </main>
            {selectedEvent && (
              <BookTicketsModal
                event={selectedEvent}
                bookingsApi={resolvedServices.bookingsApi}
                onBooked={handleBooked}
                onClose={() => setSelectedEvent(null)}
              />
            )}
          </div>
        </RouterShell>
      </AuthProvider>
    </ThemeProvider>
  );
}
