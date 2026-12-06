import { getDatabase } from '../../../../database/connection.mjs';
export const runtime = 'nodejs';
export async function GET(request, { params }) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const [[row]] = await getDatabase().execute(
      'SELECT data, content_type FROM academy_media WHERE id = ?',
      [id],
    );
    if (!row) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(row.data), {
      headers: {
        'Content-Type': row.content_type,
        'Content-Length': String(row.data.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
