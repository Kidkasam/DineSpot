import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { MapPin, Bookmark, LogIn } from 'lucide-react';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-600' : 'text-stone-600 hover:text-stone-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
            <MapPin className="h-4 w-4" />
          </span>
          DineSpot
        </Link>

        <nav className="flex items-center gap-5">
          <NavLink to="/search" className={linkClass}>
            Discover
          </NavLink>
          <NavLink to="/saved" className={linkClass}>
            <span className="inline-flex items-center gap-1">
              <Bookmark className="h-4 w-4" />
              Saved
            </span>
          </NavLink>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-stone-800"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
