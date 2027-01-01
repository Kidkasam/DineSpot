import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useBookmarks } from '../context/BookmarkContext';

/**
 * Toggles saved state for a dining venue. Redirects guests to /login cleanly.
 */
export default function BookmarkButton({ slug, className = '' }) {
  const navigate = useNavigate();
  const { isBookmarked, toggle } = useBookmarks();
  const [busy, setBusy] = useState(false);

  const saved = isBookmarked(slug);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy || !slug) return;

    setBusy(true);
    try {
      const result = await toggle(slug);
      if (result?.requiresAuth) {
        navigate('/login');
      }
    } catch {
      // Keep current saved state intact if the API call fails.
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-label={saved ? 'Remove bookmark' : 'Save venue'}
      aria-pressed={saved}
      className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm backdrop-blur transition hover:scale-105 disabled:opacity-60 ${
        saved ? 'border-brand-500 text-brand-500' : 'border-stone-200 text-stone-600 hover:text-stone-900'
      } ${className}`}
    >
      <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
