import { requireAdmin } from '../../../../../../lib/server/auth';
import {
  saveContent,
  deleteContent,
} from '../../../../../../lib/server/content';
import {
  handleError,
  json,
  readBody,
  sameOrigin,
} from '../../../../../../lib/server/http';
import { revalidatePath } from 'next/cache';
export async function PATCH(request, { params }) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const { collection, id } = await params;
    const record = await saveContent(collection, await readBody(request), id);
    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath(`/${collection}`);
    return json({ record });
  } catch (error) {
    return handleError(error);
  }
}
export async function DELETE(request, { params }) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const { collection, id } = await params;
    await deleteContent(collection, id);
    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath(`/${collection}`);
    return json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
