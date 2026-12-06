import { getDatabase } from '../../../../database/connection.mjs';
import {
  createSession,
  rateLimit,
  requestIP,
} from '../../../../lib/server/auth';
import { verifyPassword } from '../../../../lib/server/password.mjs';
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
    await rateLimit('login:global', 60, 15 * 60 * 1000);
    await rateLimit(`login:${requestIP(request)}`, 10, 15 * 60 * 1000);
    const { email, password } = await readBody(request, 2048);
    if (
      typeof email !== 'string' ||
      email.length > 254 ||
      typeof password !== 'string' ||
      password.length > 128
    )
      throw new HttpError(400, 'Please enter your email and password.');
    const [[admin]] = await getDatabase().execute(
      'SELECT id, email, password_hash FROM academy_admins WHERE id = 1',
    );
    if (!admin)
      throw new HttpError(
        503,
        'The owner account has not been configured yet.',
      );
    const correct = await verifyPassword(password, admin.password_hash);
    if (!correct || email.trim().toLowerCase() !== admin.email.toLowerCase())
      throw new HttpError(401, 'The email or password is incorrect.');
    await createSession(admin.id);
    return json({ ok: true, email: admin.email });
  } catch (error) {
    return handleError(error);
  }
}
