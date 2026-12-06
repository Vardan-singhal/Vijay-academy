import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { getDatabase } from '../../database/connection.mjs';
import { HttpError } from './http';

export const SESSION_COOKIE = 'academy_admin_session';
const hash = (value) => createHash('sha256').update(value).digest('hex');
const duration = 8 * 60 * 60 * 1000;
export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [rows] = await getDatabase().execute(
    'SELECT a.id, a.email FROM academy_sessions s JOIN academy_admins a ON a.id = s.admin_id WHERE s.token_hash = ? AND s.expires_at > ?',
    [hash(token), Date.now()],
  );
  return rows[0] || null;
}
export async function requireAdmin() {
  const admin = await getSession();
  if (!admin) throw new HttpError(401, 'Please sign in to continue.');
  return admin;
}
export async function createSession(adminId) {
  const token = randomBytes(32).toString('hex');
  await getDatabase().execute(
    'DELETE FROM academy_sessions WHERE expires_at <= ?',
    [Date.now()],
  );
  await getDatabase().execute(
    'INSERT INTO academy_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)',
    [hash(token), adminId, Date.now() + duration],
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: duration / 1000,
  });
}
export async function deleteSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token)
    await getDatabase().execute(
      'DELETE FROM academy_sessions WHERE token_hash = ?',
      [hash(token)],
    );
  jar.delete(SESSION_COOKIE);
}
export async function rateLimit(key, max, windowMs) {
  const db = getDatabase();
  const now = Date.now();
  const bucket = hash(key);
  await db.execute('DELETE FROM academy_rate_limits WHERE resets_at <= ?', [
    now,
  ]);
  await db.execute(
    'INSERT INTO academy_rate_limits (bucket, attempts, resets_at) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE attempts = attempts + 1',
    [bucket, now + windowMs],
  );
  const [[row]] = await db.execute(
    'SELECT attempts FROM academy_rate_limits WHERE bucket = ?',
    [bucket],
  );
  if (row.attempts > max)
    throw new HttpError(
      429,
      'Too many attempts. Please try again in a few minutes.',
    );
}
export function requestIP(request) {
  // Deployment proxies must overwrite forwarded headers rather than trust client values.
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  ).slice(0, 150);
}
