import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  execute: vi.fn(),
  configured: vi.fn(),
  values: new Map(),
  setCookie: vi.fn(),
  deleteCookie: vi.fn(),
}));
vi.mock('../database/connection.mjs', () => ({
  databaseConfigured: state.configured,
  getDatabase: () => ({ execute: state.execute }),
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name) =>
      state.values.has(name) ? { value: state.values.get(name) } : undefined,
    set: state.setCookie,
    delete: state.deleteCookie,
  }),
}));

import { hashPassword, verifyPassword } from '../lib/server/password.mjs';
import {
  getSession,
  createSession,
  rateLimit,
  SESSION_COOKIE,
} from '../lib/server/auth';
import { publicContent, validateRecord } from '../lib/server/content';
import { readBody, sameOrigin } from '../lib/server/http';
import { GET as protectedFaculty } from '../app/api/admin/content/[collection]/route';
import { POST as upload } from '../app/api/admin/media/route';

beforeEach(() => {
  state.execute.mockReset();
  state.configured.mockReset().mockReturnValue(false);
  state.values.clear();
  state.setCookie.mockReset();
  state.deleteCookie.mockReset();
  vi.stubEnv('SITE_URL', '');
});
afterEach(() => {
  state.configured.mockReturnValue(false);
  vi.unstubAllEnvs();
});

describe('owner authentication and authorization', () => {
  it('hashes with a unique salt and verifies without storing the plaintext password', async () => {
    const password = 'A test-only owner passphrase';
    const first = await hashPassword(password);
    const second = await hashPassword(password);
    expect(first).not.toBe(second);
    expect(first).not.toContain(password);
    expect(await verifyPassword(password, first)).toBe(true);
    expect(await verifyPassword('wrong password', first)).toBe(false);
    expect(await verifyPassword(password, 'invalid')).toBe(false);
    await expect(hashPassword('short')).rejects.toThrow('12 and 128');
  });
  it('does not query SQL for a missing or malformed session', async () => {
    expect(await getSession()).toBeNull();
    state.values.set(SESSION_COOKIE, 'forged');
    expect(await getSession()).toBeNull();
    expect(state.execute).not.toHaveBeenCalled();
  });
  it('checks opaque session hashes and expiration in SQL', async () => {
    state.values.set(SESSION_COOKIE, 'a'.repeat(64));
    state.execute.mockResolvedValue([[{ id: 1, email: 'owner@example.test' }]]);
    expect(await getSession()).toEqual({ id: 1, email: 'owner@example.test' });
    const [sql, values] = state.execute.mock.calls[0];
    expect(sql).toContain('expires_at > ?');
    expect(values[0]).not.toBe('a'.repeat(64));
    expect(values[0]).toHaveLength(64);
  });
  it('sets an HttpOnly session cookie and stores only its hash', async () => {
    state.execute.mockResolvedValue([{}]);
    await createSession(1);
    const [name, token, options] = state.setCookie.mock.calls[0];
    expect(name).toBe(SESSION_COOKIE);
    expect(token).toHaveLength(64);
    expect(options).toMatchObject({
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 28800,
    });
    expect(state.execute.mock.calls[1][1][0]).not.toBe(token);
  });
  it('rejects unauthenticated content reads and image uploads before accessing records', async () => {
    const response = await protectedFaculty(
      new Request('http://localhost/api/admin/content/faculty'),
      { params: Promise.resolve({ collection: 'faculty' }) },
    );
    expect(response.status).toBe(401);
    const media = await upload(
      new Request('http://localhost/api/admin/media', {
        method: 'POST',
        headers: { origin: 'http://localhost', 'content-type': 'image/png' },
        body: 'not an image',
      }),
    );
    expect(media.status).toBe(401);
    expect(state.execute).not.toHaveBeenCalled();
  });
  it('rejects missing/cross-site origins and honors the configured canonical origin', () => {
    expect(() =>
      sameOrigin(new Request('http://localhost/api/admin/login')),
    ).toThrow('academy website');
    expect(() =>
      sameOrigin(
        new Request('http://localhost/api/admin/login', {
          headers: { origin: 'https://other.test' },
        }),
      ),
    ).toThrow();
    expect(() =>
      sameOrigin(
        new Request('http://localhost/api/admin/login', {
          headers: { origin: 'http://localhost' },
        }),
      ),
    ).not.toThrow();
    vi.stubEnv('SITE_URL', 'https://academy.example');
    expect(() =>
      sameOrigin(
        new Request('http://internal/api/admin/login', {
          headers: { origin: 'https://academy.example' },
        }),
      ),
    ).not.toThrow();
  });
  it('enforces shared SQL attempt limits', async () => {
    state.execute
      .mockResolvedValueOnce([{}])
      .mockResolvedValueOnce([{}])
      .mockResolvedValueOnce([[{ attempts: 11 }]]);
    await expect(rateLimit('login:example', 10, 60000)).rejects.toMatchObject({
      status: 429,
    });
  });
});

describe('admin content validation and persistence boundaries', () => {
  const result = {
    name: 'A Test Student',
    year: '2026',
    stream: 'Medical / NEET',
    course: 'NEET',
    scoreDisplay: '675 / 720',
    numericScore: 93.75,
    achievements: ['Qualified'],
  };
  it('preserves exact score text separately from ranking and rejects unsafe image URLs', () => {
    expect(validateRecord('results', result)).toMatchObject({
      scoreDisplay: '675 / 720',
      numericScore: 93.75,
    });
    expect(() =>
      validateRecord('results', { ...result, numericScore: 675 }),
    ).toThrow('between 0 and 100');
    expect(() =>
      validateRecord('results', { ...result, photo: 'javascript:alert(1)' }),
    ).toThrow('image picker');
    expect(() =>
      validateRecord('results', { ...result, achievements: ['a'.repeat(201)] }),
    ).toThrow('achievements');
    expect(() => validateRecord('admins; DROP TABLE', result)).toThrow(
      'Section not found',
    );
  });
  it('keeps truly empty SQL content empty rather than resurrecting deleted seed records', async () => {
    state.configured.mockReturnValue(true);
    state.execute.mockResolvedValue([[]]);
    expect(await publicContent('faculty')).toEqual([]);
  });
  it('does not hide a configured database outage behind static content', async () => {
    state.configured.mockReturnValue(true);
    state.execute.mockRejectedValue(new Error('offline'));
    await expect(publicContent('results')).rejects.toThrow('offline');
  });
  it('bounds streamed request bodies and rejects malformed JSON', async () => {
    const request = (text) =>
      new Request('http://localhost', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: text,
      });
    await expect(readBody(request('x'.repeat(100)), 20)).rejects.toMatchObject({
      status: 413,
    });
    await expect(readBody(request('{'))).rejects.toMatchObject({ status: 400 });
  });
});
