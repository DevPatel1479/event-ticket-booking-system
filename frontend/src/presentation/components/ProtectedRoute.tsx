import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../application/context/AuthContext';

export interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * Guards authenticated routes by redirecting guests to the login screen.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
