import type { Metadata } from 'next';
import Link from 'next/link';

import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: `Cómo trata ${site.name} tus datos personales cuando reservas mesa o nos escribes.`,
};

export default function Privacidad() {
  const h2 = 'mt-10 font-display text-2xl text-espresso';
  return (
    <main className="bg-cream py-14 sm:py-20">
      <div className="mx-auto max-w-prose px-4 leading-7 text-stone-800 sm:px-6">
        <Link className="text-sm font-semibold text-brand underline underline-offset-4" href="/">← Volver al inicio</Link>
        <h1 className="mt-6 font-display text-4xl tracking-tight text-espresso sm:text-5xl">Política de privacidad</h1>
        <p className="mt-4">
          En {site.name} tratamos tus datos con cuidado y solo para lo que nos pides. Esta es la versión resumida.
        </p>
        <h2 className={h2}>Quién es el responsable</h2>
        <p className="mt-3">{site.name}, Calle Mayor 12, 28013 Madrid. Puedes contactar con nosotros desde el formulario de la web o en el teléfono 91 000 00 00.</p>
        <h2 className={h2}>Qué datos recogemos y para qué</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Formulario de contacto: nombre, correo y mensaje, para responderte.</li>
          <li>Reserva de mesa: nombre, correo, teléfono (opcional), fecha, hora, número de personas y comentarios, para gestionar y confirmar tu reserva.</li>
        </ul>
        <h2 className={h2}>Base legal y conservación</h2>
        <p className="mt-3">
          Tratamos los datos con tu consentimiento y para atender tu solicitud. Los conservamos mientras sean necesarios para
          responderte o gestionar la reserva y, después, durante los plazos legales.
        </p>
        <h2 className={h2}>Con quién los compartimos</h2>
        <p className="mt-3">No vendemos ni cedemos tus datos. Solo usamos proveedores técnicos (alojamiento y correo) que los tratan por encargo nuestro.</p>
        <h2 className={h2}>Tus derechos</h2>
        <p className="mt-3">
          Puedes pedir acceso, rectificación, supresión, oposición, limitación o portabilidad de tus datos escribiéndonos desde el
          formulario de contacto. Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
        </p>
      </div>
    </main>
  );
}
