import {
  beforeEach,
  afterEach,
  afterAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
vi.hoisted(() => {
  vi.resetModules();
});
const backend = vi.hoisted(() => ({
  configured: vi.fn(),
  save: vi.fn(),
  status: vi.fn(),
  mail: vi.fn(),
}));
vi.mock('../database/connection.mjs', () => ({
  databaseConfigured: backend.configured,
}));
vi.mock('../lib/server/enquiries', () => ({
  storeEnquiry: backend.save,
  setEmailStatus: backend.status,
}));
vi.mock('../lib/server/mail', () => ({ sendEnquiryEmail: backend.mail }));
import { POST } from '../app/api/enquiries/route';
const request = () =>
  new Request('http://localhost/api/enquiries', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      type: 'contact',
      name: 'Test Visitor',
      email: 'visitor@example.test',
      message: 'Please share the timetable.',
    }),
  });
beforeEach(() => {
  backend.configured.mockReset().mockReturnValue(true);
  backend.save.mockReset().mockResolvedValue('test-id');
  backend.status.mockReset().mockResolvedValue();
  backend.mail.mockReset().mockResolvedValue();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  backend.configured.mockReturnValue(false);
});
afterAll(() => {
  vi.resetModules();
});
describe('SQL enquiry inbox', () => {
  it('saves the enquiry before attempting SMTP', async () => {
    const response = await POST(request());
    expect(await response.json()).toEqual({
      ok: true,
      saved: true,
      emailSent: true,
    });
    expect(backend.save.mock.invocationCallOrder[0]).toBeLessThan(
      backend.mail.mock.invocationCallOrder[0],
    );
    expect(backend.status).toHaveBeenCalledWith('test-id', 'sent');
  });
  it('confirms saved receipt even when SMTP fails, without claiming email delivery', async () => {
    backend.mail.mockRejectedValue(new Error('SMTP unavailable'));
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      saved: true,
      emailSent: false,
    });
    expect(backend.status).toHaveBeenCalledWith('test-id', 'failed');
  });
  it('does not send email or report success when SQL storage fails', async () => {
    backend.save.mockRejectedValue(new Error('Database unavailable'));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect((await response.json()).ok).toBeUndefined();
    expect(backend.mail).not.toHaveBeenCalled();
  });
  it('keeps the receipt successful if updating the delivery status fails after storage', async () => {
    backend.status.mockRejectedValue(new Error('Connection lost'));
    expect((await POST(request())).status).toBe(200);
    expect(backend.save).toHaveBeenCalledOnce();
  });
});
