import { getDatabase } from '../../../../database/connection.mjs';
import { requireAdmin } from '../../../../lib/server/auth';
import { handleError, json } from '../../../../lib/server/http';
export async function GET(request) {
  try {
    await requireAdmin();
    const params = new URL(request.url).searchParams;
    const page =
      Math.min(100000, Math.max(1, Number(params.get('page')) || 1)) | 0;
    const status = params.get('status');
    const search = (params.get('search') || '').slice(0, 100);
    const clauses = [];
    const values = [];
    if (['new', 'read', 'contacted', 'archived'].includes(status)) {
      clauses.push('status = ?');
      values.push(status);
    }
    if (search) {
      clauses.push(
        '(name LIKE ? OR email LIKE ? OR phone LIKE ? OR course LIKE ?)',
      );
      values.push(...Array(4).fill(`%${search}%`));
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const db = getDatabase();
    const [[{ total }]] = await db.execute(
      `SELECT COUNT(*) AS total FROM academy_enquiries ${where}`,
      values,
    );
    const [records] = await db.execute(
      `SELECT * FROM academy_enquiries ${where} ORDER BY created_at DESC, id DESC LIMIT 30 OFFSET ${(page - 1) * 30}`,
      values,
    );
    const [[{ unread }]] = await db.execute(
      "SELECT COUNT(*) AS unread FROM academy_enquiries WHERE status = 'new'",
    );
    return json({ records, total, unread, page });
  } catch (error) {
    return handleError(error);
  }
}
