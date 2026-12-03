'use client';

import Link from 'next/link';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';

import { reserveTable, sendContact, type FormResult } from '@/app/actions';

type Hours = { day: number; opens: string; closes: string; closed: boolean };
type Closure = { id: string; date: string; label: string | null };

const field =
  'mt-1.5 w-full rounded-2xl border border-sand-deep bg-white px-4 py-3 text-base text-stone-900 outline-none transition-colors placeholder:text-stone-500 focus:border-brand focus:ring-2 focus:ring-brand/25 disabled:bg-sand/60 disabled:text-stone-600';
const label = 'text-sm font-semibold text-stone-800';
const submitCls =
  'inline-flex w-full items-center justify-center rounded-full bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-60 sm:w-auto';

// same rule as slotsFor in @/lib/cafe (that file talks to the database, so a client component cannot import it)
function slotsFor(h: Hours | undefined): string[] {
  if (!h || h.closed) return [];
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const out: string[] = [];
  for (let m = toMin(h.opens); m <= toMin(h.closes) - 60; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return out;
}
const dayIndex = (date: string) => (new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7;

function Privacy({ id }: { id: string }) {
  return (
    <label className="flex items-start gap-3 text-sm leading-6 text-stone-700" htmlFor={id}>
      <input className="mt-1 size-5 shrink-0 accent-brand" id={id} name="privacy" required type="checkbox" />
      <span>
        <Link className="font-semibold text-brand underline underline-offset-4" href="/privacidad" target="_blank">
          Acepto la política de privacidad
        </Link>
      </span>
    </label>
  );
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        No rellenar este campo
        <input autoComplete="off" name="website" tabIndex={-1} type="text" />
      </label>
    </div>
  );
}

function Status({ state }: { state: FormResult | null }) {
  return (
    <div aria-live="polite" role="status">
      {state ? (
        <p
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${state.ok ? 'bg-accent/10 text-accent' : 'bg-red-50 text-red-700'}`}
        >
          {state.ok ? state.message : state.error}
        </p>
      ) : null}
    </div>
  );
}

// Submits without React's automatic form reset, so a failed attempt keeps what the visitor typed.
function useForm(action: (prev: FormResult | null, f: FormData) => Promise<FormResult>, onOk?: () => void) {
  const [state, run, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      ref.current?.reset();
      onOk?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };
  return { state, pending, ref, onSubmit };
}

export function ContactForm() {
  const { state, pending, ref, onSubmit } = useForm(sendContact);
  return (
    <form className="relative grid gap-5" onSubmit={onSubmit} ref={ref}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="c-name">Nombre</label>
          <input autoComplete="name" className={field} id="c-name" name="name" required type="text" />
        </div>
        <div>
          <label className={label} htmlFor="c-email">Correo electrónico</label>
          <input autoComplete="email" className={field} id="c-email" name="email" required type="email" />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="c-message">Mensaje</label>
        <textarea className={field} id="c-message" name="message" required rows={5} />
      </div>
      <Honeypot />
      <Privacy id="c-privacy" />
      <Status state={state} />
      <div>
        <button className={submitCls} disabled={pending} type="submit">
          {pending ? 'Enviando…' : 'Enviar mensaje'}
        </button>
      </div>
    </form>
  );
}

export function ReservationForm({ hours, closures, today }: { hours: Hours[]; closures: Closure[]; today: string }) {
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const { state, pending, ref, onSubmit } = useForm(reserveTable, () => {
    setDate('');
    setSlot('');
  });

  const closure = date ? closures.find((c) => c.date === date) : undefined;
  const row = date ? hours.find((h) => h.day === dayIndex(date)) : undefined;
  const slots = !date || closure ? [] : slotsFor(row);
  const isClosed = !!date && (!!closure || !!row?.closed || slots.length === 0);

  return (
    <form className="relative grid gap-5" onSubmit={onSubmit} ref={ref}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="r-name">Nombre</label>
          <input autoComplete="name" className={field} id="r-name" name="name" required type="text" />
        </div>
        <div>
          <label className={label} htmlFor="r-phone">Teléfono</label>
          <input autoComplete="tel" className={field} id="r-phone" name="phone" type="tel" />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="r-email">Correo electrónico</label>
        <input autoComplete="email" className={field} id="r-email" name="email" required type="email" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={label} htmlFor="r-date">Fecha</label>
          <input
            className={field}
            id="r-date"
            min={today}
            name="date"
            onChange={(e) => {
              setDate(e.target.value);
              setSlot('');
            }}
            required
            type="date"
            value={date}
          />
        </div>
        <div>
          <label className={label} htmlFor="r-slot">Hora</label>
          <select
            className={field}
            disabled={!date || slots.length === 0}
            id="r-slot"
            name="slot"
            onChange={(e) => setSlot(e.target.value)}
            required
            value={slot}
          >
            <option value="">{!date ? 'Elige primero la fecha' : slots.length ? 'Elige hora' : 'Cerrado'}</option>
            {slots.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="r-guests">Personas</label>
          <input className={field} defaultValue={2} id="r-guests" max={12} min={1} name="guests" required type="number" />
        </div>
      </div>
      {isClosed ? (
        <p className="-mt-2 rounded-2xl bg-brand/10 px-4 py-3 text-sm font-medium text-brand" role="alert">
          Ese día estamos cerrados{closure?.label ? ` (${closure.label})` : ''}. Prueba con otra fecha.
        </p>
      ) : null}
      <div>
        <label className={label} htmlFor="r-notes">Comentarios (opcional)</label>
        <textarea className={field} id="r-notes" name="notes" placeholder="Trona, alergias, celebración…" rows={3} />
      </div>
      <Privacy id="r-privacy" />
      <Status state={state} />
      <div>
        <button className={submitCls} disabled={pending || isClosed} type="submit">
          {pending ? 'Reservando…' : 'Reservar mesa'}
        </button>
      </div>
    </form>
  );
}
