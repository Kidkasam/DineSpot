import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY } from '../../../api/client';
import { getBookmarks, toggleBookmark as toggleBookmarkApi } from '../../discovery/api/discoveryApi';

const BookmarkContext = createContext(null);

/**
 * Shared bookmark state so BookmarkButton and SavedPlacesPage stay synced.
 */
export function BookmarkProvider({ children }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [slugSet, setSlugSet] = useState(() => new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setBookmarks([]);
      setSlugSet(new Set());
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const rows = await getBookmarks();
      setBookmarks(rows);
      setSlugSet(new Set(rows.map((row) => row.place?.slug).filter(Boolean)));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load saved places.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isBookmarked = useCallback((slug) => slugSet.has(slug), [slugSet]);

  const toggle = useCallback(
    async (slug) => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        return { requiresAuth: true };
      }

      const result = await toggleBookmarkApi(slug);
      setSlugSet((prev) => {
        const next = new Set(prev);
        if (result?.bookmarked) next.add(slug);
        else next.delete(slug);
        return next;
      });

      if (!result?.bookmarked) {
        setBookmarks((prev) => prev.filter((row) => row.place?.slug !== slug));
      } else {
        refresh();
      }

      return result;
    },
    [refresh]
  );

  return (
    <BookmarkContext.Provider value={{ bookmarks, loading, error, isBookmarked, toggle, refresh }}>
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarkContext);
  if (!ctx) {
    throw new Error('useBookmarks must be used inside a BookmarkProvider.');
  }
  return ctx;
}
