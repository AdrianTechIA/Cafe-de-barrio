# Café de Barrio — landing de cafetería de barrio

Web sencilla en español con portada, carta y precios, horario y ubicación, galería con ampliación, reseñas,
reserva de mesa y formulario de contacto. Incluye un panel privado en `/panel`.

## Cómo arrancar

```bash
npm install
npm run db:migrate          # crea las tablas
npx tsx scripts/seed.ts     # carga los datos de ejemplo
npm run dev                 # abre http://localhost:3100
```

Comprobación antes de publicar: `npm run check`.

## Panel privado (`/panel`)

Entra en `/login`. Solo accede la cuenta del propietario (su correo debe estar confirmado). Desde el panel:
mensajes (leído / respondido / archivar), reservas (confirmar / cancelar), horario semanal y cierres puntuales,
y galería (subir, ordenar y borrar fotos).

## Qué está simulado

- **Carta, reseñas, mensajes y reservas de muestra**: nombres y textos inventados (`scripts/seed.ts`).
- **Fotos**: imágenes de stock en `public/gallery/`. Las que subas desde el panel se guardan aparte.
- **Dirección y teléfono**: datos de ejemplo (Calle Mayor 12, 91 000 00 00). Cámbialos en `src/app/page.tsx`
  y `src/components/site-footer.tsx`.
- **Política de privacidad** (`/privacidad`): texto genérico; conviene revisarlo.
- El aviso por correo de nuevos mensajes y reservas solo sale si hay un correo de propietario configurado.

## Reiniciar los datos de ejemplo

```bash
npx tsx scripts/seed.ts
```

Borra y vuelve a crear carta, reseñas, mensajes, reservas, horario, cierres y galería de ejemplo.
Solo funciona en la base de desarrollo (nunca toca la web publicada).
