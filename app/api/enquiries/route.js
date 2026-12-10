import { COURSE_OPTIONS } from '../../../data/siteData';
import { validateContact } from '../../../lib/contact';
import { validateEnquiry } from '../../../lib/validation';
import { sendEnquiryEmail } from '../../../lib/server/mail';
import { databaseConfigured } from '../../../database/connection.mjs';
import { storeEnquiry, setEmailStatus } from '../../../lib/server/enquiries';

export const runtime = 'nodejs';
const MAX_BYTES = 16 * 1024;
const attempts = new Map();
const respond = (body, status) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function readJson(request) {
  if (!request.body) throw new Error('Missing body');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        const error = new Error('Body too large');
        error.status = 413;
        throw error;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } finally { reader.releaseLock(); }
}

function allowAttempt(request) {
  // Hosting proxies supply these headers. This is a per-instance burst limit.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || request.headers.get('x-real-ip');
  if (!ip) return true;
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const entry = attempts.get(ip) || { count: 0, expires: now + 10 * 60 * 1000 };
  if (entry.count >= 10 || (!attempts.has(ip) && attempts.size >= 10000)) return false;
  entry.count++;
  attempts.set(ip, entry);
  return true;
}

export async function POST(request) {
  const origin = request.headers.get('origin');
  try {
    if (origin && new URL(origin).host !== (request.headers.get('host') || new URL(request.url).host)) {
      return respond({ error: 'Please submit the form from the academy website.' }, 403);
    }
  } catch { return respond({ error: 'Invalid request origin.' }, 403); }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return respond({ error: 'Please submit the form as JSON.' }, 415);
  }

  let input;
  try { input = await readJson(request); }
  catch (error) { return respond({ error: 'Please check your form details and try again.' }, error.status || 400); }
  if (!input || typeof input !== 'object' || Array.isArray(input) || !['contact', 'admission'].includes(input.type)) {
    return respond({ error: 'Please select a valid enquiry type.' }, 400);
  }
  const contact = input.type === 'contact';
  const limits = contact ? { name: 100, email: 254, phone: 10, message: 2000 } : { name: 100, phone: 10, course: 150, message: 600 };
  const fields = {};
  const errors = {};
  for (const [key, limit] of Object.entries(limits)) {
    const value = input[key] ?? '';
    if (typeof value !== 'string' || value.length > limit) errors[key] = 'Please check this field and its length.';
    fields[key] = typeof value === 'string' ? value.trim() : '';
  }
  if (!contact) {
    fields.privacyConsent = input.privacyConsent === true;
    fields.adultDeclaration = input.adultDeclaration === true;
  }
  Object.assign(errors, contact ? validateContact(fields) : validateEnquiry(fields));
  if (/[\r\n]/.test(fields.name)) errors.name = 'Please enter your name on one line.';
  if (!contact && !COURSE_OPTIONS.includes(fields.course)) errors.course = 'Please select a published class or course.';
  if (Object.keys(errors).length) return respond({ error: 'Please check the highlighted fields.', fields: errors }, 400);
  if (!allowAttempt(request)) return respond({ error: 'Too many messages. Please wait a few minutes before trying again.' }, 429);

  let savedId;
  if (databaseConfigured()) {
    try { savedId = await storeEnquiry(input.type, fields); }
    catch {
      console.error('Enquiry storage failed.');
      return respond({ error: 'We could not save your enquiry right now. Please try again or contact the academy directly.' }, 503);
    }
  }
  try {
    await sendEnquiryEmail(input.type, fields);
    if (savedId) {
      try { await setEmailStatus(savedId, 'sent'); } catch { console.error('Enquiry email status update failed.'); }
      return respond({ ok: true, saved: true, emailSent: true }, 200);
    }
    return respond({ ok: true }, 200);
  } catch (error) {
    // Log no credentials or submitted personal information.
    console.error('Enquiry email delivery failed:', error.code || 'SMTP_ERROR');
    if (savedId) {
      try { await setEmailStatus(savedId, 'failed'); } catch { console.error('Enquiry email status update failed.'); }
      return respond({ ok: true, saved: true, emailSent: false }, 200);
    }
    return respond({ error: 'We could not send your message right now. Please try again or email the academy directly.' }, 503);
  }
}
