import React, { useEffect, useState } from 'react';
import { LocateFixed, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import useDebounce from '../../../shared/hooks/useDebounce';
import { getSuggestions } from '../api/discoveryApi';
import SearchSuggestions from './SearchSuggestions';

const RADIUS_OPTIONS = [1, 2, 5, 10, 25];

/**
 * Multi-filter bar controlling PostGIS discovery parameters.
 */
export default function FilterBar({
  filters,
  categories = [],
  onChange,
  onReset,
  onUseLocation,
  locating = false,
  onSelectSuggestion,
}) {
  const [keyword, setKeyword] = useState(filters.q || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debouncedKeyword = useDebounce(keyword, 250);

  useEffect(() => {
    setKeyword(filters.q || '');
  }, [filters.q]);

  useEffect(() => {
    const q = debouncedKeyword.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return undefined;
    }

    let cancelled = false;
    getSuggestions({
      q,
      lat: filters.lat != null ? Number(filters.lat) : undefined,
      lng: filters.lng != null ? Number(filters.lng) : undefined,
    })
      .then((rows) => {
        if (!cancelled) setSuggestions(rows);
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedKeyword, filters.lat, filters.lng]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    onChange({ q: keyword.trim(), page: 1 });
  };

  const handleSuggestionPick = (item) => {
    setShowSuggestions(false);
    setKeyword(item.label);
    if (onSelectSuggestion) {
      onSelectSuggestion(item);
    } else {
      onChange({ q: item.label, page: 1 });
    }
  };

  const flattenCategories = categories.flatMap((cat) => [
    cat,
    ...(Array.isArray(cat.children)
      ? cat.children.map((child) => ({ ...child, name: `— ${child.name}` }))
      : []),
  ]);

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Search restaurants, cafés, or menu items..."
            aria-label="Search restaurants, cafés, or menu items"
            className="w-full rounded-lg border border-stone-300 py-2.5 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <SearchSuggestions
            items={suggestions}
            visible={showSuggestions}
            onSelect={handleSuggestionPick}
          />
        </div>

        <button
          type="button"
          onClick={onUseLocation}
          disabled={locating}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
        >
          <LocateFixed className="h-4 w-4 text-brand-500" />
          {locating ? 'Locating...' : 'Near me'}
        </button>

        <button
          type="submit"
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          Search
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-stone-100 pt-3">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
        </span>

        <select
          value={filters.category || ''}
          onChange={(e) => onChange({ category: e.target.value, page: 1 })}
          aria-label="Category"
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {flattenCategories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={String(filters.radius_km || 5)}
          onChange={(e) => onChange({ radius_km: Number(e.target.value), page: 1 })}
          aria-label="Radius in kilometers"
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-700 focus:border-brand-500 focus:outline-none"
        >
          {RADIUS_OPTIONS.map((km) => (
            <option key={km} value={String(km)}>
              Within {km} km
            </option>
          ))}
        </select>

        <select
          value={filters.sort || 'distance'}
          onChange={(e) => onChange({ sort: e.target.value, page: 1 })}
          aria-label="Sort by"
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="distance">Nearest first</option>
          <option value="rating">Top rated</option>
          <option value="newest">Newest</option>
        </select>

        <input
          type="number"
          min="0"
          step="10"
          value={filters.min_price ?? ''}
          onChange={(e) => onChange({ min_price: e.target.value, page: 1 })}
          placeholder="Min price"
          aria-label="Minimum price"
          className="w-24 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs text-stone-700 focus:border-brand-500 focus:outline-none"
        />

        <input
          type="number"
          min="0"
          step="10"
          value={filters.max_price ?? ''}
          onChange={(e) => onChange({ max_price: e.target.value, page: 1 })}
          placeholder="Max price"
          aria-label="Maximum price"
          className="w-24 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs text-stone-700 focus:border-brand-500 focus:outline-none"
        />

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
          <input
            type="checkbox"
            checked={Boolean(filters.open_now)}
            onChange={(e) => onChange({ open_now: e.target.checked, page: 1 })}
            className="accent-brand-500"
          />
          Open Now
        </label>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
          <input
            type="checkbox"
            checked={Boolean(filters.has_photo)}
            onChange={(e) => onChange({ has_photo: e.target.checked, page: 1 })}
            className="accent-brand-500"
          />
          Has photos
        </label>

        <button
          type="button"
          onClick={() => {
            setKeyword('');
            onReset();
          }}
          className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>
    </form>
  );
}
