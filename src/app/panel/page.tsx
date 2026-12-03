import { asc, desc, ne } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { db } from '@/db';
import { closures, galleryPhotos, messages, openingHours, reservations } from '@/db/schema';
import { Badge, button, Card, EmptyState, input } from '@/components/ui';
import { AppPage } from '@/components/ui';
import { isAdmin } from '@/lib/admin';
import { DAY_NAMES } from '@/lib/cafe';
import { loadPage } from '@/lib/load-page';

import {
  addClosure,
  deletePhoto,
  movePhoto,
  removeClosure,
  saveHours,
  setMessageStatus,
  setReservationStatus,
} from './actions';
import { UploadForm } from './upload-form';

export const metadata = { title: 'Panel', robots: { index: false } };

const TABS = [
  ['mensajes', 'Mensajes'],
  ['reservas', 'Reservas'],
  ['horario', 'Horario'],
  ['galeria', 'Galería'],
] as const;

const MSG_LABEL: Record<string, string> = { new: 'Nuevo', read: 'Leído', replied: 'Respondido', archived: 'Archivado' };
const MSG_TONE: Record<string, 'blue' | 'green' | 'gray' | 'amber'> = {
  new: 'amber',
  read: 'blue',
  replied: 'green',
  archived: 'gray',
};
const RES_LABEL: Record<string, string> = { pending: 'Pendiente', confirmed: 'Confirmada', cancelled: 'Cancelada' };

const fmt = (d: Date) => d.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Madrid' });

function StatusButton(props: { action: (f: FormData) => Promise<void>; id: string; status: string; label: string }) {
  return (
    <form action={props.action}>
      <input name="id" type="hidden" value={props.id} />
      <input name="status" type="hidden" value={props.status} />
      <button className={`${button.secondary} !px-3 !py-1 text-xs`} type="submit">
        {props.label}
      </button>
    </form>
  );
}

export default async function PanelPage({ searchParams }: { searchParams: Promise<{ tab?: string; archivados?: string }> }) {
  const sp = await searchParams;
  const tab = TABS.some(([k]) => k === sp.tab) ? sp.tab! : 'mensajes';
  const showArchived = sp.archivados === '1';
  const { user, data } = await loadPage(
    () =>
      [
        showArchived
          ? db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200)
          : db.select().from(messages).where(ne(messages.status, 'archived')).orderBy(desc(messages.createdAt)).limit(200),
        db.select().from(reservations).orderBy(desc(reservations.date), desc(reservations.slot)).limit(200),
        db.select().from(openingHours).orderBy(asc(openingHours.day)),
        db.select().from(closures).orderBy(asc(closures.date)).limit(100),
        db.select().from(galleryPhotos).orderBy(asc(galleryPhotos.sortOrder)).limit(100),
      ] as const,
    { signedIn: true },
  );
  if (!user) redirect('/login');
  if (!isAdmin(user)) {
    return (
      <AppPage title="Panel privado" description="Esta zona es solo para el equipo de la cafetería.">
        <Card>
          <p>
            Tu cuenta ({user.email}) no tiene acceso al panel. Entra con la cuenta del propietario y confirma su correo.
          </p>
        </Card>
      </AppPage>
    );
  }
  const [msgs, resv, hours, closureRows, photos] = data;
  const hoursByDay = new Map(hours.map((h) => [h.day, h]));
  const newCount = msgs.filter((m) => m.status === 'new').length;
  const pendingCount = resv.filter((r) => r.status === 'pending').length;

  return (
    <AppPage title="Panel de la cafetería" description="Mensajes, reservas, horario y fotos de tu web.">
      <nav className="flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <Link
            className={`rounded-full px-4 py-2 text-sm font-medium ${tab === k ? 'bg-brand text-white' : 'bg-white text-zinc-700 ring-1 ring-zinc-200'}`}
            href={`/panel?tab=${k}`}
            key={k}
          >
            {label}
            {k === 'mensajes' && newCount > 0 ? ` (${newCount})` : ''}
            {k === 'reservas' && pendingCount > 0 ? ` (${pendingCount})` : ''}
          </Link>
        ))}
      </nav>

      {tab === 'mensajes' && (
        <Card
          title="Mensajes recibidos"
          action={
            <Link className="text-sm underline" href={`/panel?tab=mensajes${showArchived ? '' : '&archivados=1'}`}>
              {showArchived ? 'Ocultar archivados' : 'Ver archivados'}
            </Link>
          }
        >
          {msgs.length === 0 ? (
            <EmptyState title="Sin mensajes" text="Cuando alguien escriba desde la web, aparecerá aquí." />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {msgs.map((m) => (
                <li className="py-4" key={m.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-medium">{m.name}</span>{' '}
                      <a className="text-sm text-zinc-500 underline" href={`mailto:${m.email}`}>
                        {m.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      {fmt(m.createdAt)}
                      <Badge tone={MSG_TONE[m.status]}>{MSG_LABEL[m.status]}</Badge>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700">{m.message}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.status !== 'read' && <StatusButton action={setMessageStatus} id={m.id} label="Marcar leído" status="read" />}
                    {m.status !== 'replied' && (
                      <StatusButton action={setMessageStatus} id={m.id} label="Marcar respondido" status="replied" />
                    )}
                    {m.status !== 'new' && <StatusButton action={setMessageStatus} id={m.id} label="Marcar nuevo" status="new" />}
                    {m.status !== 'archived' ? (
                      <StatusButton action={setMessageStatus} id={m.id} label="Archivar" status="archived" />
                    ) : (
                      <StatusButton action={setMessageStatus} id={m.id} label="Desarchivar" status="read" />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'reservas' && (
        <Card title="Reservas de mesa">
          {resv.length === 0 ? (
            <EmptyState title="Sin reservas" text="Las reservas hechas desde la web aparecerán aquí." />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {resv.map((r) => (
                <li className="py-4" key={r.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-medium">{r.name}</span>{' '}
                      <span className="text-sm text-zinc-500">
                        {r.guests} {r.guests === 1 ? 'persona' : 'personas'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {r.date.split('-').reverse().join('/')} · {r.slot}
                      </span>
                      <Badge tone={r.status === 'confirmed' ? 'green' : r.status === 'cancelled' ? 'gray' : 'amber'}>
                        {RES_LABEL[r.status]}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600">
                    <a className="underline" href={`mailto:${r.email}`}>
                      {r.email}
                    </a>
                    {r.phone && ` · ${r.phone}`}
                  </p>
                  {r.notes && <p className="mt-1 text-sm text-zinc-700">{r.notes}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.status !== 'confirmed' && <StatusButton action={setReservationStatus} id={r.id} label="Confirmar" status="confirmed" />}
                    {r.status !== 'cancelled' && <StatusButton action={setReservationStatus} id={r.id} label="Cancelar" status="cancelled" />}
                    {r.status !== 'pending' && <StatusButton action={setReservationStatus} id={r.id} label="Pendiente" status="pending" />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'horario' && (
        <>
          <Card title="Horario semanal">
            <form action={saveHours} className="grid gap-3">
              {DAY_NAMES.map((name, day) => {
                const h = hoursByDay.get(day);
                return (
                  <div className="grid grid-cols-[6rem_1fr_1fr] items-center gap-3 sm:grid-cols-[8rem_8rem_8rem_auto]" key={day}>
                    <span className="font-medium">{name}</span>
                    <input className={`${input} !mt-0`} defaultValue={h?.opens ?? '08:00'} name={`opens_${day}`} type="time" />
                    <input className={`${input} !mt-0`} defaultValue={h?.closes ?? '20:00'} name={`closes_${day}`} type="time" />
                    <label className="col-span-3 flex items-center gap-2 text-sm sm:col-span-1">
                      <input defaultChecked={h?.closed} name={`closed_${day}`} type="checkbox" /> Cerrado
                    </label>
                  </div>
                );
              })}
              <div>
                <button className={button.primary} type="submit">
                  Guardar horario
                </button>
              </div>
            </form>
          </Card>
          <Card title="Festivos y cierres puntuales">
            <form action={addClosure} className="grid gap-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
              <label className="text-sm">
                Fecha
                <input className={input} name="date" required type="date" />
              </label>
              <label className="text-sm">
                Motivo
                <input className={input} maxLength={80} name="label" placeholder="Festivo, vacaciones…" />
              </label>
              <button className={button.primary} type="submit">
                Añadir cierre
              </button>
            </form>
            <ul className="mt-4 divide-y divide-zinc-100">
              {closureRows.length === 0 && <li className="py-2 text-sm text-zinc-500">No hay cierres programados.</li>}
              {closureRows.map((c) => (
                <li className="flex items-center justify-between gap-3 py-2 text-sm" key={c.id}>
                  <span>
                    <b>{c.date.split('-').reverse().join('/')}</b> {c.label && `· ${c.label}`}
                  </span>
                  <form action={removeClosure}>
                    <input name="id" type="hidden" value={c.id} />
                    <button className="text-red-600 underline" type="submit">
                      Quitar
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      {tab === 'galeria' && (
        <>
          <Card title="Subir una foto">
            <UploadForm />
          </Card>
          <Card title={`Fotos de la galería (${photos.length})`}>
            {photos.length === 0 ? (
              <EmptyState title="Sin fotos" text="Sube la primera foto de tu local." />
            ) : (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {photos.map((p, i) => (
                  <li className="overflow-hidden rounded-xl border border-zinc-200" key={p.id}>
                    <img alt={p.alt} className="aspect-square w-full object-cover" loading="lazy" src={p.url} />
                    <div className="flex items-center justify-between gap-1 p-2 text-xs">
                      <span className="text-zinc-500">Nº {i + 1}</span>
                      <div className="flex gap-1">
                        {(['up', 'down'] as const).map((dir) => (
                          <form action={movePhoto} key={dir}>
                            <input name="id" type="hidden" value={p.id} />
                            <input name="dir" type="hidden" value={dir} />
                            <button
                              aria-label={dir === 'up' ? 'Subir posición' : 'Bajar posición'}
                              className="rounded border border-zinc-300 px-2 py-1 disabled:opacity-30"
                              disabled={(dir === 'up' && i === 0) || (dir === 'down' && i === photos.length - 1)}
                              type="submit"
                            >
                              {dir === 'up' ? '←' : '→'}
                            </button>
                          </form>
                        ))}
                        <form action={deletePhoto}>
                          <input name="id" type="hidden" value={p.id} />
                          <button className="rounded border border-red-300 px-2 py-1 text-red-600" type="submit">
                            Borrar
                          </button>
                        </form>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </AppPage>
  );
}
