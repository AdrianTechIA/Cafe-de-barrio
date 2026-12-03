import { asc, desc, gte } from 'drizzle-orm';

import { db } from '@/db';
import { closures, galleryPhotos, menuItems, openingHours, reviews } from '@/db/schema';
import { loadPage } from '@/lib/load-page';

export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const euro = (cents: number) =>
  (cents / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

export const todayIso = () => new Date().toISOString().slice(0, 10);

/** Weekday index 0 = lunes … 6 = domingo for a YYYY-MM-DD date. */
export function dayIndex(date: string) {
  return (new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7;
}

type Hours = { day: number; opens: string; closes: string; closed: boolean };

/** Reservation slots (every 30 min, the last one 1 h before closing) for a day's hours. */
export function slotsFor(h: Pick<Hours, 'opens' | 'closes' | 'closed'> | undefined): string[] {
  if (!h || h.closed) return [];
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const out: string[] = [];
  for (let m = toMin(h.opens); m <= toMin(h.closes) - 60; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return out;
}

/** Everything the public landing shows, in one database round trip. */
export async function getLandingData() {
  const { data } = await loadPage(() => [
    db.select().from(menuItems).orderBy(asc(menuItems.categoryOrder), asc(menuItems.sortOrder)),
    db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(12),
    db.select().from(galleryPhotos).orderBy(asc(galleryPhotos.sortOrder)).limit(60),
    db.select().from(openingHours).orderBy(asc(openingHours.day)),
    db.select().from(closures).where(gte(closures.date, todayIso())).orderBy(asc(closures.date)).limit(20),
  ] as const);
  const [items, reviewRows, photos, hours, upcomingClosures] = data;
  const categories: { name: string; items: typeof items }[] = [];
  for (const it of items) {
    let c = categories.find((x) => x.name === it.category);
    if (!c) categories.push((c = { name: it.category, items: [] }));
    c.items.push(it);
  }
  return { categories, reviews: reviewRows, photos, hours, closures: upcomingClosures };
}
