import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  requireAdmin: vi.fn(), rateLimit: vi.fn(), createSession: vi.fn(),
  execute: vi.fn(), query: vi.fn(), beginTransaction: vi.fn(),
  commit: vi.fn(), rollback: vi.fn(), release: vi.fn(), deleteCookie: vi.fn(),
}));
vi.mock('../database/connection.mjs', () => ({
  getDatabase: () => ({ execute: state.query, getConnection: async () => ({
    execute: state.execute, beginTransaction: state.beginTransaction,
    commit: state.commit, rollback: state.rollback, release: state.release,
  }) }),
}));
vi.mock('../lib/server/auth', () => ({
  requireAdmin: state.requireAdmin, rateLimit: state.rateLimit,
  createSession: state.createSession, requestIP: () => 'test',
  SESSION_COOKIE: 'academy_admin_session',
}));
vi.mock('next/headers', () => ({ cookies: async () => ({ delete: state.deleteCookie }) }));

import { POST } from '../app/api/admin/email/route';
import { POST as login } from '../app/api/admin/login/route';
import { hashPassword } from '../lib/server/password.mjs';
import { HttpError } from '../lib/server/http';

const password = 'Existing owner password!';
const passwordHash = await hashPassword(password);
let admin;
const request = (body, origin = 'http://localhost') => new Request('http://localhost/api/admin/email', {
  method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body),
});

beforeEach(() => {
  vi.resetAllMocks();
  admin = { id: 1, email: 'owner@example.test', password_hash: passwordHash };
  state.requireAdmin.mockResolvedValue({ id: 1, email: admin.email });
  state.execute.mockImplementation(async (sql, values) => {
    if (sql.startsWith('SELECT')) return [[{ ...admin }]];
    if (sql.startsWith('UPDATE')) admin.email = values[0];
    return [{}];
  });
  state.query.mockImplementation(async () => [[{ ...admin }]]);
  vi.stubEnv('SITE_URL', 'http://localhost');
});

describe('admin email changes', () => {
  it('saves the normalized email, revokes sessions, and accepts only the new login email', async () => {
    const response = await POST(request({ newEmail: ' NEW@Example.test ', currentPassword: password }));
    expect(response.status).toBe(200);
    expect(admin.email).toBe('new@example.test');
    expect(state.execute).toHaveBeenCalledWith('DELETE FROM academy_sessions WHERE admin_id = ?', [1]);
    expect(state.commit).toHaveBeenCalledOnce();
    expect(state.deleteCookie).toHaveBeenCalledWith('academy_admin_session');
    expect(state.release).toHaveBeenCalledOnce();
    expect((await login(request({ email: 'owner@example.test', password }))).status).toBe(401);
    expect((await login(request({ email: 'new@example.test', password }))).status).toBe(200);
  });

  it.each([
    ['invalid email', { newEmail: 'invalid', currentPassword: password }],
    ['oversized email', { newEmail: `${'a'.repeat(250)}@example.test`, currentPassword: password }],
    ['wrong password', { newEmail: 'new@example.test', currentPassword: 'wrong' }],
    ['missing password', { newEmail: 'new@example.test' }],
    ['unchanged email', { newEmail: 'OWNER@example.test', currentPassword: password }],
  ])('rejects %s without changing credentials or revoking sessions', async (_, body) => {
    expect((await POST(request(body))).status).toBe(400);
    expect(admin.email).toBe('owner@example.test');
    expect(state.execute.mock.calls.some(([sql]) => /^(UPDATE|DELETE)/.test(sql))).toBe(false);
    expect(state.commit).not.toHaveBeenCalled();
    expect(state.deleteCookie).not.toHaveBeenCalled();
  });

  it('rejects unauthenticated and cross-site changes', async () => {
    const body = { newEmail: 'new@example.test', currentPassword: password };
    expect((await POST(request(body, 'https://other.test'))).status).toBe(403);
    state.requireAdmin.mockRejectedValue(new HttpError(401, 'Please sign in to continue.'));
    expect((await POST(request(body))).status).toBe(401);
    expect(state.execute).not.toHaveBeenCalled();
  });

  it('rolls back the email update if session revocation fails', async () => {
    state.execute.mockResolvedValueOnce([[admin]])
      .mockResolvedValueOnce([{}]).mockRejectedValueOnce(new Error('offline'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await POST(request({ newEmail: 'new@example.test', currentPassword: password }))).status).toBe(503);
    expect(state.rollback).toHaveBeenCalledOnce();
    expect(state.commit).not.toHaveBeenCalled();
    expect(state.deleteCookie).not.toHaveBeenCalled();
    expect(state.release).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});
