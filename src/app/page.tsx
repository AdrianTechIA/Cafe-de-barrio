import type { Metadata } from 'next';

import { ContactForm, ReservationForm } from '@/components/landing-forms';
import { Gallery } from '@/components/gallery';
import { DAY_NAMES, euro, getLandingData } from '@/lib/cafe';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Cafetería de barrio en Madrid',
  description: site.description,
};

const ADDRESS = 'Calle Mayor 12, 28013 Madrid';
const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Calle Mayor 12, Madrid')}`;

const btnPrimary =
  'inline-flex items-center justify-center rounded-full bg-brand px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand/40';
const btnSecondary =
  'inline-flex items-center justify-center rounded-full border-2 border-espresso/20 px-7 py-3.5 text-base font-semibold text-espresso transition-colors hover:bg-sand focus-visible:ring-2 focus-visible:ring-brand/40';

const container = 'mx-auto max-w-6xl px-4 sm:px-6';

function nowInMadrid() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
  return {
    day,
    iso: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}
const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

function Stars({ rating }: { rating: number }) {
  return (
    <div aria-label={`${rating} de 5 estrellas`} className="flex gap-0.5" role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          aria-hidden
          className={`size-5 ${n <= rating ? 'text-brand' : 'text-sand-deep'}`}
          fill="currentColor"
          key={n}
          viewBox="0 0 24 24"
        >
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8L12 2.8z" />
        </svg>
      ))}
    </div>
  );
}

function SectionTitle({ title, children, light }: { title: string; children?: React.ReactNode; light?: boolean }) {
  return (
    <div className="max-w-xl">
      <h2 className={`font-display text-3xl sm:text-4xl ${light ? 'text-cream' : 'text-espresso'}`}>{title}</h2>
      {children ? <p className={`mt-3 text-lg leading-7 ${light ? 'text-stone-300' : 'text-stone-700'}`}>{children}</p> : null}
    </div>
  );
}

export default async function Home() {
  const { categories, reviews, photos, hours, closures } = await getLandingData();
  const now = nowInMadrid();
  const todayRow = hours.find((h) => h.day === now.day);
  const closedToday = closures.find((c) => c.date === now.iso);
  const isOpen =
    !!todayRow && !todayRow.closed && !closedToday && now.minutes >= toMin(todayRow.opens) && now.minutes < toMin(todayRow.closes);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const longDate = (iso: string) =>
    new Date(iso + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <main>
      {/* Portada */}
      <section className="relative overflow-hidden bg-sand">
        <div className="mx-auto grid max-w-6xl lg:min-h-[78vh] lg:grid-cols-2">
          <div className="flex flex-col justify-center px-4 py-14 sm:px-6 lg:py-20">
            <p className="font-semibold text-accent">Tu cafetería de barrio · Calle Mayor 12, Madrid</p>
            <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-espresso sm:text-6xl">
              Café de Barrio, <span className="text-brand">como en casa</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-stone-700">
              Café recién molido, bollería del día y una mesa esperándote. Pasa a desayunar, a leer o a charlar sin prisa:
              aquí siempre te saludamos por tu nombre.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a className={btnPrimary} href="#carta">Ver la carta</a>
              <a className={btnSecondary} href="#contacto">Contacto</a>
            </div>
            {todayRow ? (
              <p className="mt-8 flex items-center gap-2 text-sm font-semibold text-stone-800">
                <span className={`size-2.5 rounded-full ${isOpen ? 'bg-accent' : 'bg-brand'}`} />
                {isOpen ? `Abierto ahora · hasta las ${todayRow.closes}` : 'Cerrado ahora'}
              </p>
            ) : null}
          </div>
          <div className="relative px-4 pb-10 sm:px-6 lg:p-0 lg:pb-0">
            <div className="relative mx-auto aspect-[4/3] max-w-xl overflow-hidden rounded-[3rem] rounded-br-[8rem] shadow-xl lg:absolute lg:inset-y-10 lg:left-0 lg:right-[-8vw] lg:mx-0 lg:aspect-auto lg:max-w-none lg:rounded-l-[8rem] lg:rounded-r-none">
              <img
                alt="Taza de café con leche con dibujo de corazón sobre una cama de granos de café"
                className="size-full object-cover"
                fetchPriority="high"
                src="/gallery/hero.jpg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Carta */}
      <section className="py-16 sm:py-24" id="carta">
        <div className={container}>
          <SectionTitle title="Carta y precios">
            Todo hecho cada mañana con producto de proximidad. Precios con IVA incluido.
          </SectionTitle>
          {categories.length === 0 ? (
            <p className="mt-10 rounded-3xl bg-sand p-8 text-stone-700">Estamos preparando la carta. Vuelve pronto.</p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {categories.map((c, i) => (
                <article
                  className={`rounded-[2rem] p-6 sm:p-8 ${i % 3 === 0 ? 'bg-white shadow-sm ring-1 ring-sand-deep/60' : i % 3 === 1 ? 'bg-sand' : 'bg-brand/10'} ${i % 2 === 0 ? 'rounded-tr-[4rem]' : 'rounded-tl-[4rem]'}`}
                  key={c.name}
                >
                  <h3 className="font-display text-2xl text-brand">{c.name}</h3>
                  <ul className="mt-5 divide-y divide-espresso/10">
                    {c.items.map((it) => (
                      <li className="flex items-baseline justify-between gap-4 py-3" key={it.id}>
                        <div className="min-w-0">
                          <p className="font-semibold text-espresso">{it.name}</p>
                          {it.description ? <p className="mt-0.5 text-sm leading-6 text-stone-700">{it.description}</p> : null}
                        </div>
                        <p className="shrink-0 font-semibold tabular-nums text-espresso">{euro(it.priceCents)}</p>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Horario y ubicación */}
      <section className="bg-espresso py-16 text-cream sm:py-24" id="horario">
        <div className={`${container} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <SectionTitle light title="Horario">
              Abrimos todos los días que podemos. Estos son nuestros horarios.
            </SectionTitle>
            <ul className="mt-8 overflow-hidden rounded-[2rem] bg-white/5 ring-1 ring-white/10">
              {hours.map((h) => {
                const today = h.day === now.day;
                return (
                  <li
                    aria-current={today ? 'date' : undefined}
                    className={`flex items-center justify-between gap-3 px-5 py-3.5 ${today ? 'bg-brand text-white' : 'border-t border-white/10 first:border-t-0'}`}
                    key={h.day}
                  >
                    <span className="font-semibold">
                      {DAY_NAMES[h.day]}
                      {today ? <span className="ml-2 text-sm font-normal opacity-90">(hoy)</span> : null}
                    </span>
                    <span className="tabular-nums">{h.closed ? 'Cerrado' : `${h.opens} – ${h.closes}`}</span>
                  </li>
                );
              })}
            </ul>
            {closures.length > 0 ? (
              <div className="mt-6 rounded-3xl bg-accent/30 p-5">
                <p className="font-semibold">Días de cierre próximos</p>
                <ul className="mt-2 space-y-1 text-sm leading-6 text-stone-200">
                  {closures.map((c) => (
                    <li key={c.id}>
                      <span className="inline-block first-letter:uppercase">{longDate(c.date)}</span>
                      {c.label ? ` · ${c.label}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <div className="flex flex-col justify-center rounded-[2rem] rounded-tr-[5rem] bg-cream p-7 text-espresso sm:p-10">
            <h3 className="font-display text-3xl">Dónde estamos</h3>
            <address className="mt-4 text-lg not-italic leading-8">
              Calle Mayor 12
              <br />
              28013 Madrid
            </address>
            <p className="mt-2 text-stone-700">A dos minutos de la plaza, con parada de metro y bicis aparcadas en la puerta.</p>
            <p className="mt-4 font-semibold">
              Teléfono: <a className="text-brand underline underline-offset-4" href="tel:+34910000000">91 000 00 00</a>
            </p>
            <a className={`${btnPrimary} mt-7 self-start`} href={MAP_URL} rel="noopener" target="_blank">
              Cómo llegar (abrir mapa)
            </a>
          </div>
        </div>
      </section>

      {/* Galería */}
      <section className="py-16 sm:py-24" id="galeria">
        <div className={container}>
          <SectionTitle title="Un vistazo al rincón">Toca una foto para verla más grande.</SectionTitle>
          <div className="mt-10">
            {photos.length > 0 ? (
              <Gallery photos={photos.map((p) => ({ id: p.id, url: p.url, alt: p.alt }))} />
            ) : (
              <p className="rounded-3xl bg-sand p-8 text-stone-700">Pronto subiremos fotos del local.</p>
            )}
          </div>
        </div>
      </section>

      {/* Reseñas */}
      <section className="bg-sand py-16 sm:py-24" id="resenas">
        <div className={container}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle title="Lo que dicen nuestros clientes" />
            {reviews.length > 0 ? (
              <div className="flex items-center gap-3 rounded-full bg-white px-5 py-3 shadow-sm">
                <span className="font-display text-3xl text-brand">{avg.toFixed(1).replace('.', ',')}</span>
                <div>
                  <Stars rating={Math.round(avg)} />
                  <p className="text-xs text-stone-700">{reviews.length} reseñas</p>
                </div>
              </div>
            ) : null}
          </div>
          {reviews.length === 0 ? (
            <p className="mt-10 rounded-3xl bg-white p-8 text-stone-700">Aún no hay reseñas. ¡Anímate a ser el primero!</p>
          ) : (
            <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r, i) => (
                <li
                  className={`flex flex-col gap-4 rounded-[2rem] bg-white p-6 shadow-sm ${i % 2 === 0 ? 'rounded-tl-[3.5rem]' : 'rounded-br-[3.5rem]'}`}
                  key={r.id}
                >
                  <Stars rating={r.rating} />
                  <blockquote className="flex-1 leading-7 text-stone-800">“{r.text}”</blockquote>
                  <p className="flex items-center gap-3 font-semibold text-espresso">
                    <span aria-hidden className="grid size-10 place-items-center rounded-full bg-accent text-white">
                      {r.name.trim().charAt(0).toUpperCase()}
                    </span>
                    {r.name}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Reservas */}
      <section className="relative overflow-hidden bg-brand py-16 sm:py-24" id="reservas">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16`}>
          <div className="text-white">
            <h2 className="font-display text-3xl sm:text-4xl">Reserva tu mesa</h2>
            <p className="mt-3 max-w-md text-lg leading-7 text-white/90">
              Elige el día y la hora y te guardamos el mejor sitio. Para grupos de más de 12 personas, escríbenos o llámanos.
            </p>
            <div className="mt-8 hidden aspect-[4/3] max-w-sm overflow-hidden rounded-[2.5rem] rounded-bl-[6rem] shadow-xl lg:block">
              <img alt="Croissants dorados recién horneados" className="size-full object-cover" loading="lazy" src="/gallery/gallery-3.jpg" />
            </div>
          </div>
          <div className="rounded-[2rem] bg-cream p-5 shadow-xl sm:p-8">
            <ReservationForm
              closures={closures.map((c) => ({ id: c.id, date: c.date, label: c.label }))}
              hours={hours.map((h) => ({ day: h.day, opens: h.opens, closes: h.closes, closed: h.closed }))}
              today={now.iso}
            />
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section className="py-16 sm:py-24" id="contacto">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16`}>
          <div>
            <SectionTitle title="Escríbenos">
              ¿Una duda, un encargo de tarta o una sugerencia? Cuéntanos y te respondemos en el día.
            </SectionTitle>
            <dl className="mt-8 grid gap-4 text-stone-800">
              <div>
                <dt className="text-sm font-semibold text-accent">Dirección</dt>
                <dd>{ADDRESS}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-accent">Teléfono</dt>
                <dd><a className="underline underline-offset-4" href="tel:+34910000000">91 000 00 00</a></dd>
              </div>
            </dl>
          </div>
          <div className="rounded-[2rem] rounded-tr-[4rem] bg-white p-5 shadow-sm ring-1 ring-sand-deep/60 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
