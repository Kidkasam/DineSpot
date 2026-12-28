import React from 'react';
import { Navigate } from 'react-router-dom';
import { TOKEN_KEY } from '../../api/client';

/**
 * Guards admin-only UI routes. Backend middleware still enforces HTTP 403 authoritatively.
 * Abigia's AuthContext can replace the user lookup once Identity is merged.
 */
export default function AdminRoute({ children }) {
  const token = localStorage.getItem(TOKEN_KEY);
  let role = null;

  try {
    const rawUser = localStorage.getItem('dinespot_user');
    role = rawUser ? JSON.parse(rawUser)?.role : null;
  } catch {
    role = null;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}
