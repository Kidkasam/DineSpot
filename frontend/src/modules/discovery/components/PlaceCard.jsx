import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, UtensilsCrossed } from 'lucide-react';
import { openStatusLabel } from '../../../shared/utils/formatHours';
import BookmarkButton from '../../bookmarks/components/BookmarkButton';

function statusTone(isOpen) {
  if (isOpen === true) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (isOpen === false) return 'bg-stone-100 text-stone-600 border-stone-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

/**
 * Compact dining venue card used in Search results and Saved Places.
 */
export default function PlaceCard({ place, active = false, onHover, queryLat, queryLng }) {
  const detailPath =
    queryLat != null && queryLng != null
      ? `/places/${encodeURIComponent(place.slug)}?lat=${queryLat}&lng=${queryLng}`
      : `/places/${encodeURIComponent(place.slug)}`;

  return (
    <article
      onMouseEnter={() => onHover?.(place.id)}
      onFocus={() => onHover?.(place.id)}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition ${
        active
          ? 'border-brand-500 shadow-md ring-2 ring-brand-100'
          : 'border-stone-200 hover:border-stone-300 hover:shadow-sm'
      }`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-stone-100">
        {place.cover_image_url ? (
          <img
            src={place.cover_image_url}
            alt={place.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-stone-400">
            <UtensilsCrossed className="h-9 w-9" />
          </div>
        )}

        <div className="absolute right-2.5 top-2.5">
          <BookmarkButton slug={place.slug} />
        </div>

        <span
          className={`absolute bottom-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm ${statusTone(
            place.is_open
          )}`}
        >
          {openStatusLabel(place.is_open)}
        </span>
      </div>

      <Link to={detailPath} className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-stone-900 group-hover:text-brand-600">
            {place.name}
          </h3>
          {place.is_verified && (
            <BadgeCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
              aria-label="Verified venue"
            />
          )}
        </div>

        <div className="mt-1 flex items-center gap-1 text-xs text-stone-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{place.address || 'Addis Ababa'}</span>
          {place.distance_km != null && (
            <span className="ml-auto shrink-0 font-medium text-stone-700">
              {Number(place.distance_km).toFixed(2)} km
            </span>
          )}
        </div>

        {Array.isArray(place.categories) && place.categories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {place.categories.slice(0, 3).map((cat) => (
              <span
                key={cat.slug}
                className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}
      </Link>
    </article>
  );
}
