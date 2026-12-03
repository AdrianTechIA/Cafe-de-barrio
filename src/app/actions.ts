'use server';

import { eq } from 'drizzle-orm';
import { totalum } from 'totalum-sdk';

import { db } from '@/db';
import { closures, messages, openingHours, reservations } from '@/db/schema';
import { dayIndex, slotsFor, todayIso } from '@/lib/cafe';
import { site } from '@/lib/site';

export type FormResult = { ok: true; message: string } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function notifyOwner(subject: string, html: string, replyTo?: string) {
  const to = process.env.TOTALUM_OWNER_EMAIL;
  if (!to) return;
  try {
    await totalum.email.send({ to, subject, html, replyTo, from: { name: site.name } });
  } catch (err) {
    console.error('owner e-mail failed', err);
  }
}

export async function sendContact(_prev: FormResult | null, form: FormData): Promise<FormResult> {
  const name = clean(form.get('name'), 120);
  const email = clean(form.get('email'), 200).toLowerCase();
  const message = clean(form.get('message'), 3000);
  if (!name || !message) return { ok: false, error: 'Escribe tu nombre y tu mensaje.' };
  if (!EMAIL.test(email)) return { ok: false, error: 'Revisa el correo electrónico.' };
  if (form.get('privacy') !== 'on') return { ok: false, error: 'Debes aceptar la política de privacidad.' };
  if (form.get('website')) return { ok: true, message: '¡Gracias! Hemos recibido tu mensaje.' }; // trampa para bots
  try {
    await db.insert(messages).values({ id: crypto.randomUUID(), name, email, message });
  } catch (err) {
    console.error('contact save failed', err);
    return { ok: false, error: 'No hemos podido enviar el mensaje. Inténtalo de nuevo.' };
  }
  console.log('contact message saved');
  await notifyOwner(
    `Nuevo mensaje de ${name}`,
    `<p><b>${esc(name)}</b> (${esc(email)})</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`,
    email,
  );
  return { ok: true, message: '¡Gracias! Hemos recibido tu mensaje y te responderemos pronto.' };
}

export async function reserveTable(_prev: FormResult | null, form: FormData): Promise<FormResult> {
  const name = clean(form.get('name'), 120);
  const email = clean(form.get('email'), 200).toLowerCase();
  const phone = clean(form.get('phone'), 40);
  const date = clean(form.get('date'), 10);
  const slot = clean(form.get('slot'), 5);
  const guests = Number(form.get('guests'));
  const notes = clean(form.get('notes'), 500);
  if (!name) return { ok: false, error: 'Escribe tu nombre.' };
  if (!EMAIL.test(email)) return { ok: false, error: 'Revisa el correo electrónico.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayIso()) return { ok: false, error: 'Elige una fecha válida.' };
  if (!Number.isInteger(guests) || guests < 1 || guests > 12) return { ok: false, error: 'Indica entre 1 y 12 personas.' };
  if (form.get('privacy') !== 'on') return { ok: false, error: 'Debes aceptar la política de privacidad.' };
  const [hours] = await db.select().from(openingHours).where(eq(openingHours.day, dayIndex(date)));
  const [closure] = await db.select().from(closures).where(eq(closures.date, date)).limit(1);
  if (closure) return { ok: false, error: `Ese día estamos cerrados${closure.label ? ` (${closure.label})` : ''}.` };
  if (!slotsFor(hours).includes(slot)) return { ok: false, error: 'Elige una franja horaria disponible.' };
  try {
    await db.insert(reservations).values({ id: crypto.randomUUID(), name, email, phone, date, slot, guests, notes });
  } catch (err) {
    console.error('reservation save failed', err);
    return { ok: false, error: 'No hemos podido guardar la reserva. Inténtalo de nuevo.' };
  }
  console.log('reservation saved');
  await notifyOwner(
    `Nueva reserva: ${date} ${slot}, ${guests} pers.`,
    `<p><b>${esc(name)}</b> (${esc(email)} ${esc(phone)})</p><p>${date} a las ${slot} · ${guests} personas</p><p>${esc(notes)}</p>`,
    email,
  );
  return { ok: true, message: `¡Reserva recibida para el ${date} a las ${slot}! Te confirmaremos por correo.` };
}
