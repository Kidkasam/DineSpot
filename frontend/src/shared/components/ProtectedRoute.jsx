import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { TOKEN_KEY } from '../../api/client';

/**
 * Guards routes that require an authenticated user.
 * Abigia's AuthContext can swap this check to consume live context state once merged.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const isAuthenticated = Boolean(localStorage.getItem(TOKEN_KEY));

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
