'use client';

import { useRef } from 'react';

// The phone menu (hamburger): a <details> that closes when a link is chosen.
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details className="group relative md:hidden" ref={ref}>
      <summary
        aria-label="Abrir menú"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-sand text-espresso transition-colors hover:bg-sand-deep focus-visible:ring-2 focus-visible:ring-brand/40 [&::-webkit-details-marker]:hidden"
      >
        <svg aria-hidden className="size-6 group-open:hidden" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
        <svg aria-hidden className="hidden size-6 group-open:block" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </summary>
      <nav
        className="absolute right-0 mt-3 grid w-64 gap-1 rounded-3xl border border-sand-deep/60 bg-cream p-3 shadow-xl"
        onClick={() => ref.current?.removeAttribute('open')}
      >
        {children}
      </nav>
    </details>
  );
}
