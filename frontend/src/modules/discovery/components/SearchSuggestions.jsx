import React from 'react';
import { MapPin, Utensils } from 'lucide-react';

/**
 * Dropdown list displaying venue and menu autocomplete suggestions.
 */
export default function SearchSuggestions({ items = [], onSelect, visible = false }) {
  if (!visible || items.length === 0) return null;

  return (
    <ul
      role="listbox"
      aria-label="Search suggestions"
      className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-xl border border-stone-200 bg-white py-1 shadow-lg"
    >
      {items.map((item, idx) => (
        <li key={`${item.type}-${item.slug}-${idx}`}>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect?.(item);
            }}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm transition hover:bg-stone-50"
          >
            <span className="flex min-w-0 items-center gap-2 text-stone-800">
              {item.type === 'menu_item' ? (
                <Utensils className="h-3.5 w-3.5 shrink-0 text-brand-500" />
              ) : (
                <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              )}
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 text-xs text-stone-400">
              {item.type === 'menu_item'
                ? 'Menu'
                : item.distance_km != null
                  ? `${item.distance_km} km`
                  : 'Place'}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
