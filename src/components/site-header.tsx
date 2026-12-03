import Link from 'next/link';

import { MobileMenu } from '@/components/mobile-menu';
import { SignOutButton } from '@/components/sign-out-button';
import { currentSession } from '@/lib/auth';
import { hasShell, site } from '@/lib/site';

const link =
  'rounded-full px-4 py-2 text-[0.95rem] font-semibold text-stone-700 transition-colors hover:bg-sand hover:text-espresso focus-visible:ring-2 focus-visible:ring-brand/40';

// The public header shows only the navigation; staff who are signed in also see their own links.
export async function SiteHeader() {
  if (!hasShell()) return null;
  const session = site.accounts ? await currentSession({ admin: false }) : null;
  // anchors (#carta) work from every page: point them at the home page
  const pub = site.nav.map((l) => ({ ...l, href: l.href.startsWith('#') ? `/${l.href}` : l.href }));
  const items = (
    <>
      {pub.map((l) => (
        <Link className={link} href={l.href} key={l.href}>
          {l.label}
        </Link>
      ))}
      {session ? (
        <>
          {site.appNav.map((l) => (
            <Link className={`${link} text-brand`} href={l.href} key={l.href}>
              {l.label}
            </Link>
          ))}
          <SignOutButton className={`${link} text-left`} />
        </>
      ) : null}
    </>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-sand-deep/50 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link className="flex min-w-0 items-center gap-2.5 font-display text-xl tracking-tight text-espresso" href="/">
          {site.logo ? <img alt="" className="h-9 w-auto" src={site.logo} /> : (
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-base text-white">C</span>
          )}
          <span className="truncate">{site.name}</span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">{items}</nav>
        <MobileMenu>{items}</MobileMenu>
      </div>
    </header>
  );
}
