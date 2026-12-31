import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../../shared/ui/EmptyState';
import ErrorBanner from '../../../shared/ui/ErrorBanner';
import LoadingSkeleton from '../../../shared/ui/LoadingSkeleton';
import PlaceCard from '../../discovery/components/PlaceCard';
import { useBookmarks } from '../context/BookmarkContext';

export default function SavedPlacesPage() {
  const { bookmarks, loading, error, refresh } = useBookmarks();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Saved Places</h1>
        <p className="mt-1 text-sm text-stone-600">
          Your bookmarked restaurants, cafés, and eateries across Addis Ababa.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          title="No saved places yet"
          description="Tap the bookmark icon on any venue card to keep it handy here."
          action={
            <Link
              to="/search"
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              Explore Nearby
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks
            .filter((row) => row.place)
            .map((row) => (
              <PlaceCard key={row.id} place={row.place} />
            ))}
        </div>
      )}
    </section>
  );
}
