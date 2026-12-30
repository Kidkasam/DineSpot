import React from 'react';
import { BadgeCheck, Globe, MapPin, Navigation, Phone, UtensilsCrossed } from 'lucide-react';
import { OpenStatusBadge } from './WeeklySchedule';

function coverImage(images = []) {
  return images.find((img) => img.is_cover)?.image_url || images[0]?.image_url || null;
}

export default function PlaceHero({ place, isOpen }) {
  const cover = coverImage(place.images);

  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="relative aspect-[16/9] w-full bg-stone-100 sm:aspect-[21/9]">
        {cover ? (
          <img src={cover} alt={`${place.name} cover`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100">
            <UtensilsCrossed className="h-12 w-12 text-brand-500/60" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <OpenStatusBadge isOpen={isOpen} />
          {place.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified owner
            </span>
          )}
          {place.categories?.map((category) => (
            <span key={category.id} className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700">
              {category.name}
            </span>
          ))}
        </div>

        <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{place.name}</h1>

        <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-600 sm:flex-row sm:flex-wrap sm:gap-x-5">
          {place.address && (
            <li className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
              <span>{place.address}</span>
            </li>
          )}
          {typeof place.distance_km === 'number' && (
            <li className="flex items-center gap-1.5">
              <Navigation className="h-4 w-4 shrink-0 text-stone-400" />
              {place.distance_km.toFixed(1)} km away
            </li>
          )}
          {place.phone && (
            <li className="flex items-center gap-1.5">
              <Phone className="h-4 w-4 shrink-0 text-stone-400" />
              <a href={`tel:${place.phone.replace(/[^\d+]/g, '')}`} className="hover:text-stone-900 hover:underline">
                {place.phone}
              </a>
            </li>
          )}
          {place.website && (
            <li className="flex min-w-0 items-center gap-1.5">
              <Globe className="h-4 w-4 shrink-0 text-stone-400" />
              <a
                href={place.website}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate hover:text-stone-900 hover:underline"
              >
                {place.website.replace(/^https?:\/\//, '')}
              </a>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
