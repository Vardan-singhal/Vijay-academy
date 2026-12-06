import { deleteSession } from '../../../../lib/server/auth';
import { handleError, json, sameOrigin } from '../../../../lib/server/http';
export async function POST(request) {
  try {
    sameOrigin(request);
    await deleteSession();
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
