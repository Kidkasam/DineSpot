import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';

/**
 * Photo grid with a keyboard-friendly lightbox (Esc closes, arrows navigate).
 */
export default function PlaceGallery({ images = [], placeName = 'Venue' }) {
  const [openIndex, setOpenIndex] = useState(null);
  const isOpen = openIndex !== null;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta) => setOpenIndex((index) => (index === null ? null : (index + delta + images.length) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, close, step]);

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5" aria-labelledby="photos-heading">
      <h2 id="photos-heading" className="flex items-center gap-2 text-base font-semibold text-stone-900">
        <ImageIcon className="h-4 w-4 text-brand-600" />
        Photos
        {images.length > 0 && <span className="text-sm font-normal text-stone-500">({images.length})</span>}
      </h2>

      {images.length === 0 ? (
        <p className="mt-4 rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-600">No photos yet.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                className="block aspect-square w-full overflow-hidden rounded-lg bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <img
                  src={image.image_url}
                  alt={`${placeName} photo ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${placeName} photo ${openIndex + 1} of ${images.length}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={close}
        >
          <img
            src={images[openIndex].image_url}
            alt={`${placeName} photo ${openIndex + 1}`}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close photo"
          >
            <X className="h-5 w-5" />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(-1);
                }}
                className="absolute left-2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-4"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(1);
                }}
                className="absolute right-2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-4"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
