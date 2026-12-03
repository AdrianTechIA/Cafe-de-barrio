import Link from 'next/link';

import { hasShell, site } from '@/lib/site';

export function SiteFooter() {
  if (!hasShell()) return null;
  return (
    <footer className="bg-espresso text-sm text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl text-cream">{site.name}</p>
          <p className="mt-3 max-w-xs leading-6">Café de verdad, desayunos caseros y un rincón para quedarse un rato.</p>
        </div>
        <div className="leading-7">
          <p className="font-semibold text-cream">Visítanos</p>
          <p>Calle Mayor 12, 28013 Madrid</p>
          <p>
            <a className="underline-offset-4 hover:underline" href="tel:+34910000000">91 000 00 00</a>
          </p>
        </div>
        <nav aria-label="Pie de página" className="leading-7">
          <p className="font-semibold text-cream">Más</p>
          <ul>
            <li><Link className="underline-offset-4 hover:underline" href="/#reservas">Reservar mesa</Link></li>
            <li><Link className="underline-offset-4 hover:underline" href="/privacidad">Política de privacidad</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-stone-400 sm:px-6">
          <p>© {new Date().getFullYear()} {site.name}. Todos los derechos reservados.</p>
          <Link className="underline-offset-4 transition-colors hover:text-stone-200 hover:underline" href="/panel">Acceso del equipo</Link>
        </div>
      </div>
    </footer>
  );
}
