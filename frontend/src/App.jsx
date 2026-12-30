import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './shared/layouts/MainLayout';
import ScrollToTop from './shared/components/ScrollToTop';
import ProtectedRoute from './shared/components/ProtectedRoute';
import AdminRoute from './shared/components/AdminRoute';
import NotFoundPage from './shared/pages/NotFoundPage';
import PlaceDetailPage from './modules/places/pages/PlaceDetailPage';
import OwnerDashboardPage from './modules/places/pages/OwnerDashboardPage';

function PlaceholderPage({ title, owner, branch }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{branch}</p>
      <h1 className="mt-1 text-2xl font-bold text-stone-900">{title}</h1>
      <p className="mt-2 text-sm text-stone-600">
        Route shell ready. Owned by <strong>{owner}</strong>.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={
              <PlaceholderPage
                title="Discover Nearby Dining in Addis Ababa"
                owner="Kidus Yonas (Discovery)"
                branch="feature/discovery"
              />
            }
          />
          <Route
            path="/search"
            element={
              <PlaceholderPage
                title="Search & Nearby Map"
                owner="Kidus Yonas + Woldemedihn Mezene"
                branch="feature/discovery · feature/place"
              />
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <PlaceholderPage
                  title="Saved Places"
                  owner="Kidus Yonas (Bookmarks)"
                  branch="feature/discovery"
                />
              </ProtectedRoute>
            }
          />
          <Route path="/places/:slug" element={<PlaceDetailPage />} />
          <Route
            path="/owner/places/new"
            element={
              <ProtectedRoute>
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/places/:slug"
            element={
              <ProtectedRoute>
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PlaceholderPage title="Sign In" owner="Abigia Alemayehu (Identity)" branch="feature/identity" />
            }
          />
          <Route
            path="/register"
            element={
              <PlaceholderPage
                title="Create Account"
                owner="Abigia Alemayehu (Identity)"
                branch="feature/identity"
              />
            }
          />
          <Route
            path="/admin/claims"
            element={
              <AdminRoute>
                <PlaceholderPage
                  title="Admin Claim Review Queue"
                  owner="Frezer Getachew (Claims/Admin)"
                  branch="feature/review-claims"
                />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
