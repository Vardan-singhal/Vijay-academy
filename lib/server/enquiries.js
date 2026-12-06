import 'server-only';
import { randomUUID } from 'node:crypto';
import { getDatabase } from '../../database/connection.mjs';

export async function storeEnquiry(type, fields) {
  const id = randomUUID();
  await getDatabase().execute(
    'INSERT INTO academy_enquiries (id, type, name, email, phone, course, message) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      type,
      fields.name,
      fields.email || '',
      fields.phone || '',
      fields.course || '',
      fields.message || '',
    ],
  );
  return id;
}
export async function setEmailStatus(id, status) {
  await getDatabase().execute(
    'UPDATE academy_enquiries SET email_status = ? WHERE id = ?',
    [status, id],
  );
}
