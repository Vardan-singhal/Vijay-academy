import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { getDatabase } from '../../../../database/connection.mjs';
import { requireAdmin, rateLimit } from '../../../../lib/server/auth';
import {
  handleError,
  HttpError,
  json,
  readBody,
  sameOrigin,
} from '../../../../lib/server/http';
export const runtime = 'nodejs';
export async function POST(request) {
  try {
    sameOrigin(request);
    const admin = await requireAdmin();
    await rateLimit(`upload:${admin.id}`, 60, 10 * 60 * 1000);
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        request.headers.get('content-type'),
      )
    )
      throw new HttpError(415, 'Choose a JPEG, PNG, or WebP picture.');
    const original = await readBody(request, 2 * 1024 * 1024, true);
    let data;
    try {
      const image = sharp(original, {
        limitInputPixels: 16000000,
        animated: false,
      });
      const metadata = await image.metadata();
      if (
        !['jpeg', 'png', 'webp'].includes(metadata.format) ||
        (metadata.pages || 1) > 1
      )
        throw new Error();
      data = await image
        .rotate()
        .resize({
          width: 1200,
          height: 1500,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      throw new HttpError(
        400,
        'This picture could not be read. Use a JPEG, PNG, or WebP under 2 MB and 16 megapixels.',
      );
    }
    const id = randomUUID();
    await getDatabase().execute(
      'INSERT INTO academy_media (id, data, content_type) VALUES (?, ?, ?)',
      [id, data, 'image/webp'],
    );
    return json({ url: `/api/media/${id}` }, 201);
  } catch (error) {
    return handleError(error);
  }
}
