// The project's Drizzle schema — the source of truth for `npm run db:generate` (A3.5). Add the app's tables
// below. Event logs, telemetry and analytics streams do not belong in this database (A3.18).
export * from './schema.auth';

import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const now = () => new Date();

export const menuItems = sqliteTable(
  'menu_items',
  {
    id: text().primaryKey(),
    category: text().notNull(),
    categoryOrder: integer().notNull().default(0),
    name: text().notNull(),
    description: text().notNull().default(''),
    priceCents: integer().notNull(),
    sortOrder: integer().notNull().default(0),
  },
  (t) => [index('menu_items_order').on(t.categoryOrder, t.sortOrder)],
);

export const reviews = sqliteTable(
  'reviews',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    rating: integer().notNull(),
    text: text().notNull(),
    createdAt: integer({ mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (t) => [index('reviews_created').on(t.createdAt)],
);

export const galleryPhotos = sqliteTable(
  'gallery_photos',
  {
    id: text().primaryKey(),
    url: text().notNull(),
    fileKey: text(),
    alt: text().notNull().default(''),
    sortOrder: integer().notNull().default(0),
  },
  (t) => [index('gallery_photos_order').on(t.sortOrder)],
);

export const messages = sqliteTable(
  'messages',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    message: text().notNull(),
    status: text().notNull().default('new'), // new | read | replied | archived
    createdAt: integer({ mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (t) => [index('messages_status_created').on(t.status, t.createdAt), index('messages_created').on(t.createdAt)],
);

// One row per weekday (0 = lunes … 6 = domingo)
export const openingHours = sqliteTable('opening_hours', {
  day: integer().primaryKey(),
  opens: text().notNull().default('08:00'),
  closes: text().notNull().default('20:00'),
  closed: integer({ mode: 'boolean' }).notNull().default(false),
});

// Festivos o cierres puntuales
export const closures = sqliteTable(
  'closures',
  {
    id: text().primaryKey(),
    date: text().notNull(), // YYYY-MM-DD
    label: text().notNull().default(''),
  },
  (t) => [index('closures_date').on(t.date)],
);

export const reservations = sqliteTable(
  'reservations',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    phone: text().notNull().default(''),
    date: text().notNull(), // YYYY-MM-DD
    slot: text().notNull(), // HH:MM
    guests: integer().notNull(),
    notes: text().notNull().default(''),
    status: text().notNull().default('pending'), // pending | confirmed | cancelled
    createdAt: integer({ mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (t) => [index('reservations_date_slot').on(t.date, t.slot), index('reservations_created').on(t.createdAt)],
);
