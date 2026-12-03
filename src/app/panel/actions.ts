'use server';

import { asc, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { totalum } from 'totalum-sdk';

import { db } from '@/db';
import { closures, galleryPhotos, messages, openingHours, reservations } from '@/db/schema';
import { isAdmin } from '@/lib/admin';
import { currentSession } from '@/lib/auth';

async function guard() {
  const session = await currentSession();
  if (!session || !isAdmin(session.user)) throw new Error('No autorizado');
}

const done = () => {
  revalidatePath('/panel');
  revalidatePath('/');
};

export async function setMessageStatus(form: FormData) {
  await guard();
  const status = String(form.get('status'));
  if (!['new', 'read', 'replied', 'archived'].includes(status)) return;
  await db.update(messages).set({ status }).where(eq(messages.id, String(form.get('id'))));
  done();
}

export async function setReservationStatus(form: FormData) {
  await guard();
  const status = String(form.get('status'));
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) return;
  await db.update(reservations).set({ status }).where(eq(reservations.id, String(form.get('id'))));
  done();
}

export async function saveHours(form: FormData) {
  await guard();
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  const rows = [];
  for (let day = 0; day < 7; day++) {
    const opens = String(form.get(`opens_${day}`) ?? '');
    const closes = String(form.get(`closes_${day}`) ?? '');
    if (!time.test(opens) || !time.test(closes)) continue;
    rows.push({ day, opens, closes, closed: form.get(`closed_${day}`) === 'on' });
  }
  if (rows.length) {
    await db.batch([
      db.delete(openingHours),
      db.insert(openingHours).values(rows),
    ] as const);
  }
  done();
}

export async function addClosure(form: FormData) {
  await guard();
  const date = String(form.get('date') ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  await db.insert(closures).values({ id: crypto.randomUUID(), date, label: String(form.get('label') ?? '').slice(0, 80) });
  done();
}

export async function removeClosure(form: FormData) {
  await guard();
  await db.delete(closures).where(eq(closures.id, String(form.get('id'))));
  done();
}

export async function deletePhoto(form: FormData) {
  await guard();
  const id = String(form.get('id'));
  const [photo] = await db.select().from(galleryPhotos).where(eq(galleryPhotos.id, id));
  if (!photo) return;
  await db.delete(galleryPhotos).where(eq(galleryPhotos.id, id));
  if (photo.fileKey) {
    try {
      await totalum.files.delete(photo.fileKey);
    } catch (err) {
      console.error('file delete failed', err);
    }
  }
  done();
}

export async function movePhoto(form: FormData) {
  await guard();
  const id = String(form.get('id'));
  const dir = form.get('dir') === 'up' ? -1 : 1;
  const all = await db.select().from(galleryPhotos).orderBy(asc(galleryPhotos.sortOrder), asc(galleryPhotos.id));
  const i = all.findIndex((p) => p.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db.batch(all.map((p, n) => db.update(galleryPhotos).set({ sortOrder: n }).where(eq(galleryPhotos.id, p.id))) as unknown as [any, ...any[]]);
  done();
}
