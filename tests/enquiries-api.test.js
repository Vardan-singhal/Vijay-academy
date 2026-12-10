import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const smtp = vi.hoisted(() => ({ createTransport: vi.fn(), sendMail: vi.fn() }));
vi.mock('nodemailer', () => ({ default: { createTransport: smtp.createTransport } }));

import { POST } from '../app/api/enquiries/route';
import { ACADEMY, COURSE_OPTIONS } from '../data/siteData';

const contact = { type: 'contact', name: 'Aarav Sharma', email: 'aarav@example.com', phone: '9872975579', message: 'Please share batch details.' };
const admission = { type: 'admission', name: 'Aarav Sharma', phone: '9872975579', course: COURSE_OPTIONS[0], message: 'Interested in evening classes.', privacyConsent: true, adultDeclaration: true };
const request = (body, headers = {}) => new Request('http://localhost/api/enquiries', {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
});

beforeEach(() => {
  vi.stubEnv('SMTP_HOST', 'smtp.gmail.com');
  vi.stubEnv('SMTP_USER', ACADEMY.email);
  vi.stubEnv('SMTP_PASS', 'test app password');
  vi.stubEnv('SMTP_PORT', '465');
  vi.stubEnv('SMTP_SECURE', 'true');
  vi.stubEnv('SMTP_FROM', ACADEMY.email);
  smtp.createTransport.mockReset().mockReturnValue({ sendMail: smtp.sendMail });
  smtp.sendMail.mockReset().mockResolvedValue({ accepted: [ACADEMY.email], rejected: [] });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.unstubAllEnvs());

describe('server-side enquiry email', () => {
  it('emails contact details only to the footer recipient and supports Reply', async () => {
    const response = await POST(request({ ...contact, to: 'other@example.com' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(smtp.createTransport).toHaveBeenCalledWith(expect.objectContaining({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: ACADEMY.email, pass: 'testapppassword' },
    }));
    const mail = smtp.sendMail.mock.calls[0][0];
    expect(mail.to).toBe('vijayacademy7@gmail.com');
    expect(mail.from.address).toBe(ACADEMY.email);
    expect(mail.replyTo.address).toBe(contact.email);
    expect(mail.text).toContain(contact.message);
    expect(mail.text).toContain(contact.name);
    expect(mail.text).toContain(contact.phone);
    expect(mail.subject).toContain('Website Contact');
  });

  it('emails admission course, message and callback number to the same recipient', async () => {
    expect((await POST(request(admission))).status).toBe(200);
    const mail = smtp.sendMail.mock.calls[0][0];
    expect(mail.to).toBe(ACADEMY.email);
    expect(mail.subject).toContain('Admission Enquiry');
    expect(mail.text).toContain(admission.course);
    expect(mail.text).toContain(admission.message);
    expect(mail.text).toContain('+91 9872975579');
    expect(mail.replyTo).toBeUndefined();
  });

  for (const [name, body] of [
    ['invalid email', { ...contact, email: 'not-an-email' }],
    ['invalid mobile', { ...admission, phone: '5123456789' }],
    ['missing privacy consent', { ...admission, privacyConsent: undefined }],
    ['unchecked privacy consent', { ...admission, privacyConsent: false }],
    ['string privacy consent', { ...admission, privacyConsent: 'true' }],
    ['missing adult declaration', { ...admission, adultDeclaration: undefined }],
    ['unchecked adult declaration', { ...admission, adultDeclaration: false }],
    ['string adult declaration', { ...admission, adultDeclaration: 'true' }],
    ['unpublished course', { ...admission, course: 'Unknown course' }],
    ['empty contact message', { ...contact, message: '  ' }],
    ['oversized field', { ...contact, message: 'x'.repeat(2001) }],
    ['object field', { ...contact, name: {} }],
    ['header newline', { ...contact, name: 'Name\nBcc: other@example.com' }],
    ['unknown type', { ...contact, type: 'other' }],
  ]) {
    it(`rejects ${name} before attempting SMTP`, async () => {
      const response = await POST(request(body));
      expect(response.status).toBe(400);
      expect(smtp.sendMail).not.toHaveBeenCalled();
    });
  }

  it('rejects malformed JSON and oversized requests', async () => {
    const broken = new Request('http://localhost/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect((await POST(broken)).status).toBe(400);
    expect((await POST(request({ ...contact, message: 'x'.repeat(20000) }))).status).toBe(413);
    expect(smtp.sendMail).not.toHaveBeenCalled();
  });

  it('rejects cross-site requests and unsupported content types', async () => {
    expect((await POST(request(contact, { Origin: 'https://other.example' }))).status).toBe(403);
    expect((await POST(request(contact, { 'Content-Type': 'text/plain' }))).status).toBe(415);
    expect(smtp.sendMail).not.toHaveBeenCalled();
  });

  it('does not report success or make a network connection without an app password', async () => {
    vi.stubEnv('SMTP_PASS', '');
    const response = await POST(request(contact));
    expect(response.status).toBe(503);
    expect((await response.json()).ok).toBeUndefined();
    expect(smtp.createTransport).not.toHaveBeenCalled();
  });

  it('reports SMTP failures without exposing credentials or losing the failure status', async () => {
    smtp.sendMail.mockRejectedValueOnce(new Error('private SMTP details and password'));
    const response = await POST(request(contact));
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.error).toContain('could not send');
    expect(JSON.stringify(body)).not.toContain('private SMTP');
    expect(console.error).toHaveBeenCalledWith('Enquiry email delivery failed:', 'SMTP_ERROR');
  });

  it('does not confirm a message if the academy recipient was rejected', async () => {
    smtp.sendMail.mockResolvedValueOnce({ accepted: [], rejected: [ACADEMY.email] });
    expect((await POST(request(contact))).status).toBe(503);
  });

  it('limits a burst of submissions from a forwarded client IP', async () => {
    for (let i = 0; i < 10; i++) expect((await POST(request(contact, { 'x-forwarded-for': '203.0.113.99' }))).status).toBe(200);
    expect((await POST(request(contact, { 'x-forwarded-for': '203.0.113.99' }))).status).toBe(429);
    expect(smtp.sendMail).toHaveBeenCalledTimes(10);
  });
});
