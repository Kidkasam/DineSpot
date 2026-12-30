import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { TOKEN_KEY } from '../../../api/client';
import EmptyState from '../../../shared/ui/EmptyState';
import ErrorBanner from '../../../shared/ui/ErrorBanner';
import { computeOpenStatus } from '../../../shared/utils/formatHours';
import { getPlace } from '../api/placesApi';
import MenuList from '../components/MenuList';
import PlaceGallery from '../components/PlaceGallery';
import PlaceHero from '../components/PlaceHero';
import PlaceLocation from '../components/PlaceLocation';
import WeeklySchedule from '../components/WeeklySchedule';

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading venue">
      <div className="aspect-[16/9] w-full rounded-xl bg-stone-200 sm:aspect-[21/9]" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-64 rounded-xl bg-stone-200 lg:col-span-2" />
        <div className="h-64 rounded-xl bg-stone-200" />
      </div>
    </div>
  );
}

/**
 * Public venue page: /places/:slug (optional ?lat=&lng= adds the distance).
 */
export default function PlaceDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const lat = Number.parseFloat(searchParams.get('lat'));
  const lng = Number.parseFloat(searchParams.get('lng'));

  const [place, setPlace] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setError('');

    getPlace(slug, { lat, lng })
      .then((data) => {
        if (cancelled) return;
        setPlace(data);
        setIsOpen(data.is_open ?? null);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus(err.response?.status === 404 ? 'not-found' : 'error');
        setError(err.friendlyMessage || 'Unable to load this venue right now.');
      });

    return () => {
      cancelled = true;
    };
  }, [slug, lat, lng]);

  // Keep the Open/Closed badge live while the page stays open.
  useEffect(() => {
    if (!place) return undefined;
    const timer = setInterval(() => setIsOpen(computeOpenStatus(place.hours || [])), 60000);
    return () => clearInterval(timer);
  }, [place]);

  useEffect(() => {
    if (place?.name) document.title = `${place.name} — DineSpot`;
  }, [place?.name]);

  if (status === 'loading') return <DetailSkeleton />;

  if (status === 'not-found') {
    return (
      <EmptyState
        title="Venue not found"
        description="This venue may have been removed or the link is incorrect."
        action={
          <Link to="/search" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            Discover nearby places
          </Link>
        }
      />
    );
  }

  if (status === 'error') return <ErrorBanner message={error} />;

  const canTryEditing = Boolean(localStorage.getItem(TOKEN_KEY));

  return (
    <article className="space-y-6">
      <PlaceHero place={place} isOpen={isOpen} />

      {canTryEditing && (
        <div className="flex justify-end">
          <Link
            to={`/owner/places/${place.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <Pencil className="h-4 w-4" />
            Manage this venue
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <MenuList sections={place.menu_sections} />
          <PlaceGallery images={place.images} placeName={place.name} />
        </div>
        <aside className="min-w-0 space-y-6">
          <WeeklySchedule hours={place.hours} isOpen={isOpen} />
          <PlaceLocation place={place} />
        </aside>
      </div>

      {place.data_source === 'openstreetmap' && (
        <p className="text-xs text-stone-500">
          Listing data ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-stone-800"
          >
            OpenStreetMap contributors
          </a>{' '}
          (ODbL 1.0).
        </p>
      )}
    </article>
  );
}
