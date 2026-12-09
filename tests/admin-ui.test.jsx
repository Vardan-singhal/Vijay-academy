import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminPanel from '../components/admin/AdminPanel';

let faculty;
beforeEach(() => {
  faculty = [
    {
      id: 'faculty-test',
      name: 'Test Faculty',
      role: 'Physics Faculty',
      subject: 'Physics',
      qualification: 'M.Sc.',
      experience: '10 years',
      glyph: 'physics',
      initials: 'TF',
      featured: false,
      sortOrder: 1,
    },
  ];
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  fetch.mockImplementation(async (url, options = {}) => {
    let data = {};
    if (url === '/api/admin/login')
      data = { ok: true, email: 'owner@example.test' };
    if (url === '/api/admin/content/faculty') data = { records: faculty };
    if (url === '/api/admin/content/results') data = { records: [] };
    if (url.startsWith('/api/admin/enquiries'))
      data = { records: [], total: 0, unread: 0 };
    if (url === '/api/admin/content/faculty/faculty-test') {
      if (options.method === 'PATCH')
        faculty = [{ ...faculty[0], ...JSON.parse(options.body) }];
      if (options.method === 'DELETE') faculty = [];
      data = { ok: true };
    }
    return { ok: true, status: 200, json: async () => data };
  });
});

describe('owner administration screens', () => {
  it('signs in and opens the protected workspace without putting the password in the URL', async () => {
    render(<AdminPanel configured />);
    fireEvent.change(screen.getByLabelText('Owner email'), {
      target: { value: 'owner@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Admin password'), {
      target: { value: 'A test admin password!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Test Faculty')).toBeTruthy();
    const login = fetch.mock.calls.find(([url]) => url === '/api/admin/login');
    expect(JSON.parse(login[1].body).email).toBe('owner@example.test');
    expect(window.location.search).toBe('');
  });
  it('edits and deletes a faculty member through the interface', async () => {
    render(
      <AdminPanel configured initialAdmin={{ email: 'owner@example.test' }} />,
    );
    await screen.findByText('Test Faculty');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Test Faculty' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Faculty name'), {
      target: { value: 'Edited Faculty' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save & publish' }));
    expect(await screen.findByText('Edited Faculty')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Edited Faculty' }),
    );
    await waitFor(() =>
      expect(screen.queryByText('Edited Faculty')).toBeNull(),
    );
    expect(await screen.findByText('A fresh start')).toBeTruthy();
  });
  it('rejects mismatched new passwords before issuing an update request', async () => {
    render(
      <AdminPanel configured initialAdmin={{ email: 'owner@example.test' }} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.change(screen.getByLabelText('Current password'), {
      target: { value: 'Current test password!' },
    });
    fireEvent.change(screen.getByLabelText(/New password/), {
      target: { value: 'New test password!' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'Different password!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));
    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'The new passwords do not match.',
    );
    expect(
      fetch.mock.calls.some(([url]) => url === '/api/admin/password'),
    ).toBe(false);
  });
  it('updates the admin email from settings and prompts for a new sign-in', async () => {
    render(<AdminPanel configured initialAdmin={{ email: 'owner@example.test' }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByLabelText('Current email').value).toBe('owner@example.test');
    fireEvent.change(screen.getByLabelText('New email'), { target: { value: 'new@example.test' } });
    fireEvent.change(screen.getByLabelText('Password to confirm email change'), {
      target: { value: 'Existing owner password!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update email' }));
    expect(await screen.findByRole('heading', { name: 'Sign in to your academy' })).toBeTruthy();
    const update = fetch.mock.calls.find(([url]) => url === '/api/admin/email');
    expect(JSON.parse(update[1].body)).toEqual({
      newEmail: 'new@example.test', currentPassword: 'Existing owner password!',
    });
    expect(screen.getByText('Email updated. Please sign in with your new email and existing password.')).toBeTruthy();
  });
  it('signs out and removes private content from the workspace', async () => {
    render(
      <AdminPanel configured initialAdmin={{ email: 'owner@example.test' }} />,
    );
    await screen.findByText('Test Faculty');
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(
      await screen.findByRole('heading', { name: 'Sign in to your academy' }),
    ).toBeTruthy();
    expect(screen.queryByText('Test Faculty')).toBeNull();
    expect(
      fetch.mock.calls.some(
        ([url, options]) =>
          url === '/api/admin/logout' && options.method === 'POST',
      ),
    ).toBe(true);
  });
});
