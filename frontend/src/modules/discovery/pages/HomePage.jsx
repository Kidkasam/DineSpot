import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, LocateFixed, MapPin, Search } from 'lucide-react';
import { getCategories } from '../api/discoveryApi';

const ADDIS_HUBS = [
  { name: 'Piassa', lat: 9.0331, lng: 38.7501 },
  { name: '4 Kilo', lat: 9.0355, lng: 38.7634 },
  { name: 'Bole', lat: 8.9974, lng: 38.7868 },
  { name: 'Megenagna', lat: 9.0205, lng: 38.8024 },
  { name: 'Kazanchis', lat: 9.0156, lng: 38.7707 },
  { name: 'Saris', lat: 8.9533, lng: 38.7623 },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((rows) => setCategories(rows.slice(0, 8)))
      .catch(() => setCategories([]));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-brand-700 px-6 py-14 text-white sm:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-100">
            <MapPin className="h-3.5 w-3.5" />
            Addis Ababa · PostGIS Geospatial Search
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Find great food near you, open right now.
          </h1>
          <p className="mt-3 text-sm text-stone-200 sm:text-base">
            Fast radius search, nearest-first rankings, live Addis Ababa hours, and menu filtering powered by OpenStreetMap data.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try &quot;coffee&quot;, &quot;shiro&quot;, or &quot;burger&quot;..."
                aria-label="Search dining spots"
                className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-4 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Explore
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <Link
              to="/search?open_now=true"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-medium text-white transition hover:bg-white/25"
            >
              <Clock className="h-3.5 w-3.5" />
              Open Now
            </Link>
            <Link
              to="/search?has_photo=true"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-medium text-white transition hover:bg-white/25"
            >
              With Photos
            </Link>
            <Link
              to="/search?radius_km=2&lat=9.0192&lng=38.7525"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-medium text-white transition hover:bg-white/25"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              Within 2 km
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">Browse by Category</h2>
            <Link to="/search" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/search?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-xl border border-stone-200 bg-white p-4 text-sm font-semibold text-stone-800 transition hover:border-brand-500 hover:text-brand-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-bold text-stone-900">Popular Addis Ababa Areas</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ADDIS_HUBS.map((hub) => (
            <Link
              key={hub.name}
              to={`/search?lat=${hub.lat}&lng=${hub.lng}&radius_km=2`}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm font-medium text-stone-700 transition hover:border-brand-500 hover:text-brand-600"
            >
              <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
              {hub.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
