import React from 'react';
import { SearchX } from 'lucide-react';

export default function EmptyState({
  title = 'No results found',
  description = 'Try adjusting your filters or widening the search radius.',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      <SearchX className="h-10 w-10 text-stone-400" />
      <h2 className="mt-3 text-base font-semibold text-stone-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-stone-600">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
