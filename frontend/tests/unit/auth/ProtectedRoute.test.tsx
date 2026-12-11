import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../../src/application/context/AuthContext';
import { AuthApi } from '../../../src/infrastructure/api/authApi';
import { ProtectedRoute } from '../../../src/presentation/components/ProtectedRoute';

const stubAuthApi: AuthApi = {
  login: vi.fn(),
  register: vi.fn(),
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated guests to /login', () => {
    render(
      <MemoryRouter initialEntries={['/events']}>
        <AuthProvider authApi={stubAuthApi}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/events"
              element={
                <ProtectedRoute>
                  <div>Events Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Events Content')).not.toBeInTheDocument();
  });
});
