// Restaura los datos de ejemplo de la cafetería (solo base de desarrollo): npx tsx scripts/seed.ts
import { db } from '@/db';
import { closures, galleryPhotos, menuItems, messages, openingHours, reservations, reviews } from '@/db/schema';

if (process.env.TOTALUM_ENV !== 'dev') throw new Error('seed: solo la base de desarrollo');

const now = Date.now();
const ago = (h: number) => new Date(now - h * 3_600_000);
const day = (n: number) => new Date(now + n * 86_400_000).toISOString().slice(0, 10);

const carta: [string, number, string, string, number][] = [
  ['Cafés', 1, 'Café solo', 'Espresso de tueste natural', 130],
  ['Cafés', 1, 'Café con leche', 'Con leche entera o de avena', 160],
  ['Cafés', 1, 'Cortado', 'Espresso con un toque de leche', 150],
  ['Cafés', 1, 'Capuchino', 'Con espuma cremosa y cacao', 210],
  ['Cafés', 1, 'Chocolate a la taza', 'Espeso, como el de casa', 260],
  ['Bollería', 2, 'Croissant de mantequilla', 'Horneado cada mañana', 180],
  ['Bollería', 2, 'Napolitana de chocolate', 'Con chocolate negro', 200],
  ['Bollería', 2, 'Tarta de zanahoria', 'Con crema de queso, por porción', 380],
  ['Bollería', 2, 'Magdalena casera', 'De limón o naranja', 150],
  ['Desayunos', 3, 'Tostada con tomate y aceite', 'Pan de masa madre y AOVE', 230],
  ['Desayunos', 3, 'Tostada de aguacate y huevo', 'Con semillas y un toque de lima', 520],
  ['Desayunos', 3, 'Desayuno del barrio', 'Café, zumo natural y tostada', 450],
  ['Desayunos', 3, 'Bocadillo de tortilla', 'De patata, jugosa', 480],
  ['Bebidas frías', 4, 'Zumo de naranja natural', 'Recién exprimido', 300],
  ['Bebidas frías', 4, 'Café con hielo', 'Espresso largo sobre hielo', 220],
  ['Bebidas frías', 4, 'Limonada casera', 'Con hierbabuena', 280],
];

const opiniones: [string, number, string, number][] = [
  ['Marta R.', 5, 'El mejor café del barrio y un trato siempre cercano. Las tostadas son una maravilla.', 30],
  ['Javier L.', 5, 'Vengo cada mañana antes de ir a trabajar. El croissant sale calentito y el ambiente es muy acogedor.', 120],
  ['Lucía F.', 4, 'Un sitio tranquilo para leer y tomar un buen capuchino. Los precios son muy justos.', 260],
  ['Pablo M.', 5, 'La tarta de zanahoria está espectacular. Se nota que todo es casero.', 400],
  ['Carmen S.', 5, 'Desayunamos en familia y los niños encantados. Gente encantadora.', 700],
  ['Andrés G.', 4, 'Muy buen desayuno del barrio por menos de cinco euros. Repetiré.', 900],
];

const mensajes: [string, string, string, string, number][] = [
  ['Elena Torres', 'elena.torres@example.com', '¡Hola! ¿Tenéis opciones sin gluten para el desayuno? Iremos cuatro personas el sábado.', 'new', 3],
  ['Rubén Casas', 'ruben.casas@example.com', 'Me gustaría saber si se puede reservar el local para una merienda de cumpleaños.', 'new', 20],
  ['Isabel Vega', 'isabel.vega@example.com', '¿Admitís perros en la terraza? Gracias.', 'read', 60],
  ['Tomás Prieto', 'tomas.prieto@example.com', 'Enhorabuena por el café, ¡riquísimo! Solo quería decíroslo.', 'replied', 140],
  ['Nuria Campos', 'nuria.campos@example.com', 'Consulta antigua sobre horarios en festivos.', 'archived', 400],
];

const reservas: [string, string, string, number, number, string, string][] = [
  ['Familia Gil', 'gil@example.com', '600111222', 1, 4, '09:30', 'confirmed'],
  ['Sara Núñez', 'sara.nunez@example.com', '600333444', 2, 2, '10:00', 'pending'],
  ['Club de lectura', 'lectura@example.com', '600555666', 3, 8, '17:30', 'pending'],
];

const horario = [
  { day: 0, opens: '07:30', closes: '20:00', closed: false },
  { day: 1, opens: '07:30', closes: '20:00', closed: false },
  { day: 2, opens: '07:30', closes: '20:00', closed: false },
  { day: 3, opens: '07:30', closes: '20:00', closed: false },
  { day: 4, opens: '07:30', closes: '21:00', closed: false },
  { day: 5, opens: '08:30', closes: '21:00', closed: false },
  { day: 6, opens: '09:00', closes: '15:00', closed: true },
];

const fotos = [
  ['Interior luminoso de la cafetería', 'gallery-1.jpg'],
  ['Café con leche con arte latte', 'gallery-2.jpg'],
  ['Croissants recién horneados', 'gallery-3.jpg'],
  ['Barra del local', 'gallery-4.jpg'],
  ['Tostada de aguacate', 'gallery-5.jpg'],
  ['Rincón para leer', 'gallery-6.jpg'],
  ['Tarta casera', 'gallery-7.jpg'],
  ['Desayuno completo', 'gallery-8.jpg'],
];

await db.batch([
  db.delete(menuItems),
  db.delete(reviews),
  db.delete(messages),
  db.delete(reservations),
  db.delete(openingHours),
  db.delete(closures),
  db.delete(galleryPhotos),
  ...[carta.slice(0, 8), carta.slice(8)].map((part, k) =>
    db.insert(menuItems).values(
      part.map(([category, categoryOrder, name, description, priceCents], i) => ({
        id: `seed-m${k * 8 + i + 1}`, category, categoryOrder, name, description, priceCents, sortOrder: k * 8 + i,
      })),
    ),
  ),
  db.insert(reviews).values(opiniones.map(([name, rating, text, h], i) => ({ id: `seed-r${i + 1}`, name, rating, text, createdAt: ago(h) }))),
  db.insert(messages).values(mensajes.map(([name, email, message, status, h], i) => ({ id: `seed-c${i + 1}`, name, email, message, status, createdAt: ago(h) }))),
  db.insert(reservations).values(
    reservas.map(([name, email, phone, d, guests, slot, status], i) => ({
      id: `seed-b${i + 1}`, name, email, phone, date: day(d), slot, guests, notes: '', status, createdAt: ago(5 + i),
    })),
  ),
  db.insert(openingHours).values(horario),
  db.insert(closures).values([
    { id: 'seed-x1', date: '2026-12-25', label: 'Navidad' },
    { id: 'seed-x2', date: '2027-01-01', label: 'Año Nuevo' },
    { id: 'seed-x3', date: '2027-01-06', label: 'Reyes' },
  ]),
  db.insert(galleryPhotos).values(fotos.map(([alt, file], i) => ({ id: `seed-g${i + 1}`, url: `/gallery/${file}`, alt, sortOrder: i }))),
] as any);
console.log('Datos de ejemplo restaurados.');
process.exit(0);
