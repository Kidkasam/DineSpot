import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import LeafletMap from '../../../shared/map/LeafletMap';

/**
 * Embedded mini map with the venue pin, address and coordinates.
 */
export default function PlaceLocation({ place }) {
  const lat = Number(place.latitude);
  const lng = Number(place.longitude);
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng);

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5" aria-labelledby="location-heading">
      <h2 id="location-heading" className="flex items-center gap-2 text-base font-semibold text-stone-900">
        <MapPin className="h-4 w-4 text-brand-600" />
        Location
      </h2>

      {hasPoint ? (
        <>
          <LeafletMap
            className="mt-4 h-56 w-full sm:h-64"
            center={[lat, lng]}
            zoom={16}
            markers={[{ id: place.id, lat, lng, title: place.name, subtitle: place.address || undefined }]}
            ariaLabel={`Map showing ${place.name}`}
          />
          {place.address && <p className="mt-3 text-sm text-stone-700">{place.address}</p>}
          <p className="mt-1 font-mono text-xs text-stone-500">
            {lat.toFixed(5)}, {lng.toFixed(5)}
          </p>
          <a
            href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Open in OpenStreetMap
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </>
      ) : (
        <p className="mt-4 text-sm text-stone-600">Location not available.</p>
      )}
    </section>
  );
}
