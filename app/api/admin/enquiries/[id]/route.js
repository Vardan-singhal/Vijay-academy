import { getDatabase } from '../../../../../database/connection.mjs';
import { requireAdmin } from '../../../../../lib/server/auth';
import {
  handleError,
  HttpError,
  json,
  readBody,
  sameOrigin,
} from '../../../../../lib/server/http';
export async function PATCH(request, { params }) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const { status } = await readBody(request, 1024);
    if (!['new', 'read', 'contacted', 'archived'].includes(status))
      throw new HttpError(400, 'Choose a valid enquiry status.');
    const [result] = await getDatabase().execute(
      'UPDATE academy_enquiries SET status = ? WHERE id = ?',
      [status, (await params).id],
    );
    if (!result.affectedRows) throw new HttpError(404, 'Enquiry not found.');
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
