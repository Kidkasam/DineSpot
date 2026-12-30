import React from 'react';
import { BookOpen } from 'lucide-react';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'ETB',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
});

export function formatPrice(price) {
  const value = Number(price);
  return Number.isFinite(value) ? priceFormatter.format(value) : '';
}

/**
 * Menu grouped by menu_sections, with prices (ETB) and availability.
 */
export default function MenuList({ sections = [] }) {
  const hasItems = sections.some((section) => section.items?.length);

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5" aria-labelledby="menu-heading">
      <h2 id="menu-heading" className="flex items-center gap-2 text-base font-semibold text-stone-900">
        <BookOpen className="h-4 w-4 text-brand-600" />
        Menu
      </h2>

      {!hasItems ? (
        <p className="mt-4 rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-600">
          Menu not listed yet.
        </p>
      ) : (
        <div className="mt-4 space-y-6">
          {sections
            .filter((section) => section.items?.length)
            .map((section) => (
              <div key={section.id}>
                <h3 className="border-b border-stone-200 pb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">
                  {section.name}
                </h3>
                <ul className="divide-y divide-stone-100">
                  {section.items.map((item) => (
                    <li key={item.id} className={`flex gap-3 py-3 ${item.is_available ? '' : 'opacity-60'}`}>
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt=""
                          loading="lazy"
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="break-words font-medium text-stone-900">{item.name}</p>
                          <p className="shrink-0 text-sm font-semibold text-stone-900">{formatPrice(item.price)}</p>
                        </div>
                        {item.description && <p className="mt-0.5 text-sm text-stone-600">{item.description}</p>}
                        {!item.is_available && (
                          <span className="mt-1 inline-block rounded bg-stone-100 px-1.5 py-0.5 text-xs font-medium text-stone-600">
                            Currently unavailable
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      )}
    </section>
  );
}
