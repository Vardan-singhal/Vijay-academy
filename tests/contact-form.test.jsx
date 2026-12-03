import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ContactMessage from '../components/ContactMessage';
import ContactForm from '../components/ContactForm';
import ContactPage from '../views/ContactPage';
import { ACADEMY, directionsLink } from '../data/siteData';

describe('contact map and message delivery', () => {
  it('embeds the supplied complete address and uses it for directions', () => {
    render(<ContactMessage />);
    const map = screen.getByTitle('Google Maps location of Vijay Academy, Hoshiarpur');
    const url = new URL(map.src);
    expect(url.hostname).toBe('maps.google.com');
    expect(url.searchParams.get('output')).toBe('embed');
    expect(url.searchParams.get('q')).toBe(ACADEMY.mapsQuery);
    expect(url.searchParams.get('q')).toContain('Tulsi Nagar, Kamalpur');
    expect(url.searchParams.get('q')).toContain('146001');
    expect(new URL(directionsLink).searchParams.get('query')).toBe(ACADEMY.mapsQuery);
    expect(map.getAttribute('loading')).toBe('lazy');
  });

  it('validates required fields, email and optional mobile with accessible focus', () => {
    render(<ContactForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(document.activeElement.id).toBe('contact-name');
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: '5123456789' } });
    fireEvent.change(screen.getByLabelText(/Your message/), { target: { value: 'Please share batch timings.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(document.activeElement.id).toBe('contact-email');
  });

  it('submits the complete contact message directly and resets after confirmed success', async () => {
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'aarav+class@example.com' } });
    fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: '+91 98729 75579' } });
    fireEvent.change(screen.getByLabelText(/Your message/), { target: { value: 'NEET & JEE: fees + batch timings?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect((await screen.findByRole('status')).textContent).toContain('emailed to vijayacademy7@gmail.com');
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('/api/enquiries');
    expect(JSON.parse(options.body)).toEqual({ type: 'contact', name: 'Aarav Sharma', email: 'aarav+class@example.com', phone: '9872975579', message: 'NEET & JEE: fees + batch timings?' });
    fireEvent.click(screen.getByRole('button', { name: 'Write another message' }));
    expect(screen.getByLabelText(/Your name/).value).toBe('');
  });

  it('allows a message without an optional phone number', async () => {
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Aarav' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'aarav@example.com' } });
    fireEvent.change(screen.getByLabelText(/Your message/), { target: { value: 'When can I visit?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect((await screen.findByRole('status')).textContent).toContain('emailed to');
  });

  it('keeps the message and offers retry when the server cannot send email', async () => {
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'We could not send your message right now.' }) });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Aarav' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'aarav@example.com' } });
    fireEvent.change(screen.getByLabelText(/Your message/), { target: { value: 'When can I visit?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect((await screen.findByRole('alert')).textContent).toContain('could not send');
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByLabelText(/Your message/).value).toBe('When can I visit?');
    expect(screen.getByRole('button', { name: 'Send message' }).disabled).toBe(false);
  });

  it('prevents duplicate sends and waits for confirmed success', async () => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Aarav' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'aarav@example.com' } });
    fireEvent.change(screen.getByLabelText(/Your message/), { target: { value: 'When can I visit?' } });
    fireEvent.submit(screen.getByRole('form'));
    fireEvent.submit(screen.getByRole('form'));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Sending…' }).disabled).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
    finish({ ok: true, json: async () => ({ ok: true }) });
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy());
  });

  it('places one contact form beside contact details, with the map below and no campus card', () => {
    const { container } = render(<ContactPage />);
    const form = screen.getByRole('form', { name: 'Send us a message' });
    expect(form.closest('.contact-grid')).toBeTruthy();
    expect(container.querySelectorAll('form')).toHaveLength(1);
    expect(container.querySelector('.campus-card')).toBeNull();
    expect(container.querySelector('.contact-message form')).toBeNull();
    expect(screen.getByTitle('Google Maps location of Vijay Academy, Hoshiarpur')).toBeTruthy();
  });
});
