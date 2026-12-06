import { getDatabase } from '../../../../database/connection.mjs';
import {
  requireAdmin,
  rateLimit,
  SESSION_COOKIE,
} from '../../../../lib/server/auth';
import { cookies } from 'next/headers';
import {
  hashPassword,
  validatePassword,
  verifyPassword,
} from '../../../../lib/server/password.mjs';
import {
  handleError,
  HttpError,
  json,
  readBody,
  sameOrigin,
} from '../../../../lib/server/http';
export async function POST(request) {
  let connection;
  try {
    sameOrigin(request);
    const admin = await requireAdmin();
    await rateLimit(`password:${admin.id}`, 10, 15 * 60 * 1000);
    const { currentPassword, newPassword } = await readBody(request, 2048);
    if (!validatePassword(newPassword))
      throw new HttpError(
        400,
        'Use a new password between 12 and 128 characters.',
      );
    connection = await getDatabase().getConnection();
    await connection.beginTransaction();
    const [[row]] = await connection.execute(
      'SELECT password_hash FROM academy_admins WHERE id = ? FOR UPDATE',
      [admin.id],
    );
    if (!(await verifyPassword(currentPassword, row.password_hash)))
      throw new HttpError(400, 'The current password is incorrect.');
    if (currentPassword === newPassword)
      throw new HttpError(400, 'Choose a different new password.');
    await connection.execute(
      'UPDATE academy_admins SET password_hash = ? WHERE id = ?',
      [await hashPassword(newPassword), admin.id],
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
    return handleError(error);
  } finally {
    connection?.release();
  }
}
