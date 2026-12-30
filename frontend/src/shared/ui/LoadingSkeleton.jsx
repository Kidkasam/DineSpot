import React from 'react';

export default function LoadingSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse rounded-xl border border-stone-200 bg-white p-4">
          <div className="h-36 w-full rounded-lg bg-stone-200" />
          <div className="mt-4 h-4 w-2/3 rounded bg-stone-200" />
          <div className="mt-2 h-3 w-1/2 rounded bg-stone-200" />
          <div className="mt-4 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-stone-200" />
            <div className="h-6 w-20 rounded-full bg-stone-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
