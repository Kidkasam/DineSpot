import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import LeafletMap from '../../../shared/map/LeafletMap';
import EmptyState from '../../../shared/ui/EmptyState';
import ErrorBanner from '../../../shared/ui/ErrorBanner';
import LoadingSkeleton from '../../../shared/ui/LoadingSkeleton';
import { getCategories, searchPlaces } from '../api/discoveryApi';
import FilterBar from '../components/FilterBar';
import PlaceCard from '../components/PlaceCard';

const DEFAULT_LAT = Number(import.meta.env.VITE_DEFAULT_LAT || 9.0192);
const DEFAULT_LNG = Number(import.meta.env.VITE_DEFAULT_LNG || 38.7525);

function parseFilters(searchParams) {
  const latRaw = searchParams.get('lat');
  const lngRaw = searchParams.get('lng');
  const hasCoords = latRaw !== null && lngRaw !== null && latRaw !== '' && lngRaw !== '';

  return {
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    lat: hasCoords ? Number(latRaw) : null,
    lng: hasCoords ? Number(lngRaw) : null,
    radius_km: Number(searchParams.get('radius_km') || 5),
    open_now: searchParams.get('open_now') === 'true',
    has_photo: searchParams.get('has_photo') === 'true',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    sort: searchParams.get('sort') || 'distance',
    page: Math.max(1, Number(searchParams.get('page') || 1)),
    per_page: 20,
  };
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const [categories, setCategories] = useState([]);
  const [places, setPlaces] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locating, setLocating] = useState(false);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    searchPlaces(filters)
      .then((res) => {
        if (cancelled) return;
        setPlaces(res.data);
        setMeta(res.meta);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.friendlyMessage || 'Could not load nearby dining spots.');
        setPlaces([]);
        setMeta(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const updateFilters = useCallback(
    (patch) => {
      const next = { ...filters, ...patch };
      const params = new URLSearchParams();
      if (next.q) params.set('q', next.q);
      if (next.category) params.set('category', next.category);
      if (next.lat != null && next.lng != null && Number.isFinite(next.lat) && Number.isFinite(next.lng)) {
        params.set('lat', String(Number(next.lat.toFixed(5))));
        params.set('lng', String(Number(next.lng.toFixed(5))));
      }
      if (next.radius_km && next.radius_km !== 5) params.set('radius_km', String(next.radius_km));
      if (next.open_now) params.set('open_now', 'true');
      if (next.has_photo) params.set('has_photo', 'true');
      if (next.min_price !== '' && next.min_price != null) params.set('min_price', String(next.min_price));
      if (next.max_price !== '' && next.max_price != null) params.set('max_price', String(next.max_price));
      if (next.sort && next.sort !== 'distance') params.set('sort', next.sort);
      if (next.page && next.page > 1) params.set('page', String(next.page));
      setSearchParams(params);
    },
    [filters, setSearchParams]
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const handleUseLocation = useCallback(() => {
    if (!navigator.geolocation) {
      updateFilters({ lat: DEFAULT_LAT, lng: DEFAULT_LNG, page: 1 });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        updateFilters({ lat: pos.coords.latitude, lng: pos.coords.longitude, page: 1 });
      },
      () => {
        setLocating(false);
        // Fall back to central Addis Ababa when GPS permission is denied.
        updateFilters({ lat: DEFAULT_LAT, lng: DEFAULT_LNG, page: 1 });
      },
      { timeout: 8000 }
    );
  }, [updateFilters]);

  const handlePinDrop = useCallback(
    ({ lat, lng }) => {
      updateFilters({ lat, lng, page: 1 });
    },
    [updateFilters]
  );

  const handleSuggestionSelect = useCallback(
    (item) => {
      if (item.type === 'place' && item.slug) {
        navigate(`/places/${encodeURIComponent(item.slug)}`);
        return;
      }
      updateFilters({ q: item.label, page: 1 });
    },
    [navigate, updateFilters]
  );

  const markers = useMemo(
    () =>
      places.map((place) => ({
        id: place.id,
        lat: place.latitude,
        lng: place.longitude,
        title: place.name,
        subtitle:
          place.distance_km != null
            ? `${Number(place.distance_km).toFixed(2)} km away`
            : place.address || 'Addis Ababa',
      })),
    [places]
  );

  const mapCenter =
    filters.lat != null && filters.lng != null
      ? [filters.lat, filters.lng]
      : [DEFAULT_LAT, DEFAULT_LNG];

  const totalPages = meta?.last_page ?? 1;
  const totalCount = meta?.total ?? places.length;

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Discover Nearby Dining</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-600">
          <MapPin className="h-4 w-4 text-brand-500" />
          Click anywhere on the map to drop a search pin, or tap &ldquo;Near me&rdquo;.
        </p>
      </div>

      <FilterBar
        filters={filters}
        categories={categories}
        onChange={updateFilters}
        onReset={resetFilters}
        onUseLocation={handleUseLocation}
        locating={locating}
        onSelectSuggestion={handleSuggestionSelect}
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>
              {loading ? 'Searching...' : `${totalCount} venue${totalCount === 1 ? '' : 's'} found`}
            </span>
            {filters.lat != null && filters.lng != null && (
              <span>
                Center: {filters.lat.toFixed(4)}, {filters.lng.toFixed(4)} ({filters.radius_km} km)
              </span>
            )}
          </div>

          {loading ? (
            <LoadingSkeleton count={4} />
          ) : places.length === 0 ? (
            <EmptyState
              title="No matching dining spots"
              description="Try widening your radius, clearing filters, or turning off Open Now."
              action={
                <button
                  type="button"
                  onClick={() => updateFilters({ radius_km: Math.min(25, filters.radius_km * 2), page: 1 })}
                  className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
                >
                  Widen Radius
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {places.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    active={activeId === place.id}
                    onHover={setActiveId}
                    queryLat={filters.lat}
                    queryLng={filters.lng}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => updateFilters({ page: filters.page - 1 })}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <span className="text-sm text-stone-600">
                    Page {filters.page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={filters.page >= totalPages}
                    onClick={() => updateFilters({ page: filters.page + 1 })}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="lg:sticky lg:top-20">
            <LeafletMap
              markers={markers}
              activeId={activeId}
              onMarkerClick={setActiveId}
              center={mapCenter}
              droppedPin={
                filters.lat != null && filters.lng != null
                  ? { lat: filters.lat, lng: filters.lng }
                  : null
              }
              onPinDrop={handlePinDrop}
              fitToMarkers={markers.length > 0 && filters.lat == null}
              scrollWheelZoom
              className="h-72 w-full lg:h-[540px]"
              ariaLabel="Nearby dining venues map"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
