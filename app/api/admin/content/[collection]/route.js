import { requireAdmin } from '../../../../../lib/server/auth';
import { listContent, saveContent } from '../../../../../lib/server/content';
import {
  handleError,
  json,
  readBody,
  sameOrigin,
} from '../../../../../lib/server/http';
import { revalidatePath } from 'next/cache';
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    return json({ records: await listContent((await params).collection) });
  } catch (error) {
    return handleError(error);
  }
}
export async function POST(request, { params }) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const { collection } = await params;
    const record = await saveContent(collection, await readBody(request));
    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath(`/${collection}`);
    return json({ record }, 201);
  } catch (error) {
    return handleError(error);
  }
}
