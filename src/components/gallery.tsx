'use client';

import { useCallback, useEffect, useState } from 'react';

type Photo = { id: string; url: string; alt: string };

// Photo grid with a lightbox: tap a photo to enlarge it; arrows, swipe buttons and Esc work.
export function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, step]);

  const btn =
    'absolute grid size-12 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-white';
  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {photos.map((p, i) => (
          <li className="mb-3 break-inside-avoid sm:mb-4" key={p.id}>
            <button
              aria-label={`Ampliar foto: ${p.alt}`}
              className="group block w-full overflow-hidden rounded-3xl bg-sand focus-visible:ring-2 focus-visible:ring-brand/60"
              onClick={() => setOpen(i)}
              type="button"
            >
              <img
                alt={p.alt}
                className="w-full transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                src={p.url}
              />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && photos[open] ? (
        <div
          aria-label="Galería ampliada"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/95 p-4"
          onClick={() => setOpen(null)}
          role="dialog"
        >
          <figure className="flex max-h-full max-w-4xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img alt={photos[open].alt} className="max-h-[78dvh] max-w-full rounded-2xl object-contain" src={photos[open].url} />
            <figcaption className="mt-4 text-center text-sm text-stone-200">
              {photos[open].alt} · {open + 1} de {photos.length}
            </figcaption>
          </figure>
          <button aria-label="Cerrar" autoFocus className={`${btn} right-4 top-4`} onClick={() => setOpen(null)} type="button">
            <svg aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>
          </button>
          <button aria-label="Foto anterior" className={`${btn} left-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); step(-1); }} type="button">
            <svg aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button aria-label="Foto siguiente" className={`${btn} right-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); step(1); }} type="button">
            <svg aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      ) : null}
    </>
  );
}
