import { desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { totalum } from 'totalum-sdk';

import { db } from '@/db';
import { galleryPhotos } from '@/db/schema';
import { isAdmin } from '@/lib/admin';
import { currentSession } from '@/lib/auth';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export async function POST(req: Request) {
  const session = await currentSession();
  if (!session || !isAdmin(session.user)) return Response.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return Response.json({ ok: false, error: 'Falta la foto' }, { status: 400 });
  if (!IMAGE_TYPES.includes(file.type) || file.size > 10_000_000)
    return Response.json({ ok: false, error: 'Fotos JPG, PNG o WebP de hasta 10 MB' }, { status: 400 });
  try {
    const up = await totalum.files.upload(file, { name: file.name, folder: 'galeria', contentType: file.type });
    const [last] = await db.select({ n: galleryPhotos.sortOrder }).from(galleryPhotos).orderBy(desc(galleryPhotos.sortOrder)).limit(1);
    const alt = String(form.get('alt') ?? '').slice(0, 120) || 'Foto de la cafetería';
    await db.insert(galleryPhotos).values({
      id: crypto.randomUUID(),
      url: up.fileUrl as string,
      fileKey: up.key,
      alt,
      sortOrder: (last?.n ?? 0) + 1,
    });
    console.log('gallery photo uploaded');
    revalidatePath('/');
    revalidatePath('/panel');
    return Response.json({ ok: true });
  } catch (err) {
    console.error('upload failed', err);
    return Response.json({ ok: false, error: 'No se ha podido subir la foto' }, { status: 502 });
  }
}
