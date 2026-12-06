import 'server-only';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
export function handleError(error) {
  if (error instanceof HttpError)
    return json({ error: error.message }, error.status);
  console.error(
    'Admin request failed:',
    /^[A-Z_]+$/.test(error.code || '') ? error.code : 'SERVER_ERROR',
  );
  return json(
    {
      error:
        'This service is unavailable. Check the database configuration or try again later.',
    },
    503,
  );
}
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const expected = process.env.SITE_URL?.trim() || new URL(request.url).origin;
  if (
    !origin ||
    origin !== new URL(expected).origin ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    throw new HttpError(
      403,
      'Please submit this request from the academy website.',
    );
  }
}
export async function readBody(
  request,
  maxBytes = 16 * 1024,
  asBuffer = false,
) {
  if (!request.body) throw new HttpError(400, 'A request body is required.');
  const reader = request.body.getReader();
  const parts = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new HttpError(413, 'The submitted file or request is too large.');
      }
      parts.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  const buffer = Buffer.concat(parts);
  if (asBuffer) return buffer;
  if (
    !request.headers
      .get('content-type')
      ?.toLowerCase()
      .startsWith('application/json')
  )
    throw new HttpError(415, 'JSON is required.');
  try {
    const data = JSON.parse(buffer.toString('utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data))
      throw new Error();
    return data;
  } catch {
    throw new HttpError(400, 'Please check the submitted details.');
  }
}
