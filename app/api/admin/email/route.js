import { cookies } from 'next/headers';
import { getDatabase } from '../../../../database/connection.mjs';
import {
  requireAdmin,
  rateLimit,
  SESSION_COOKIE,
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
  let connection;
  try {
    sameOrigin(request);
    const admin = await requireAdmin();
    await rateLimit(`email:${admin.id}`, 10, 15 * 60 * 1000);
    const { newEmail, currentPassword } = await readBody(request, 2048);
    if (typeof newEmail !== 'string')
      throw new HttpError(400, 'Please enter a valid new email address.');
    const email = newEmail.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new HttpError(400, 'Please enter a valid new email address.');

    connection = await getDatabase().getConnection();
    await connection.beginTransaction();
    const [[row]] = await connection.execute(
      'SELECT email, password_hash FROM academy_admins WHERE id = ? FOR UPDATE',
      [admin.id],
    );
    if (!row) throw new HttpError(401, 'Please sign in to continue.');
    if (!(await verifyPassword(currentPassword, row.password_hash)))
      throw new HttpError(400, 'The current password is incorrect.');
    if (email === row.email.toLowerCase())
      throw new HttpError(400, 'Choose a different new email address.');
    await connection.execute(
      'UPDATE academy_admins SET email = ? WHERE id = ?',
      [email, admin.id],
    );
    await connection.execute(
      'DELETE FROM academy_sessions WHERE admin_id = ?',
      [admin.id],
    );
    await connection.commit();
    (await cookies()).delete(SESSION_COOKIE);
    return json({ ok: true });
  } catch (error) {
    if (connection) await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY')
      return json({ error: 'This email address is already in use.' }, 400);
    return handleError(error);
  } finally {
    connection?.release();
  }
}
