import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-stone-500 sm:flex-row">
        <p>© {new Date().getFullYear()} DineSpot — Local Dining Discovery Platform.</p>
        <p>
          Venue data ©{' '}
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
      </div>
    </footer>
  );
}
