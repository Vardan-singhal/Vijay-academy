import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import LegalPage from '../components/LegalPage';
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from '../data/legalPages';
import Footer from '../components/Footer';
import AdmissionEnquiry from '../components/AdmissionEnquiry';
import { COURSE_OPTIONS } from '../data/siteData';
import { legalMetadata } from '../lib/seo';

const PrivacyPage = () => <LegalPage kind="privacy" sections={PRIVACY_SECTIONS} />;
const TermsPage = () => <LegalPage kind="terms" sections={TERMS_SECTIONS} />;

describe('legal pages and discovery', () => {
  for (const [Page, title, count, meta] of [[PrivacyPage, 'Privacy Policy', 11, legalMetadata('privacy')], [TermsPage, 'Terms & Conditions', 16, legalMetadata('terms')]]) {
    it(`renders ${title} with complete linked sections and unique SEO`, () => {
      const { container } = render(<Page />);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title);
      const links = screen.getByRole('navigation', { name: `${title} contents` }).querySelectorAll('a');
      expect(links).toHaveLength(count);
      for (const link of links) expect(container.querySelector(link.getAttribute('href'))).toBeTruthy();
      expect(container.querySelector('time').dateTime).toBe('2026-12-10');
      expect(meta.title).toBe(`${title} | Vijay Academy`);
      expect(meta.robots).toEqual({ index: true, follow: true });
    });
  }
  it('uses the configured canonical origin for both policies', () => {
    const original = process.env.SITE_URL;
    try {
      process.env.SITE_URL = 'https://vijayacademy.in';
      expect(legalMetadata('privacy').alternates.canonical).toBe('https://vijayacademy.in/privacy-policy');
      expect(legalMetadata('terms').alternates.canonical).toBe('https://vijayacademy.in/terms-and-conditions');
    } finally {
      if (original === undefined) delete process.env.SITE_URL;
      else process.env.SITE_URL = original;
    }
  });
  it('links both policies once in the shared footer', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy-policy');
    expect(screen.getByRole('link', { name: 'Terms & Conditions' }).getAttribute('href')).toBe('/terms-and-conditions');
  });
});

describe('admission consent', () => {
  it('blocks submission until both initially unchecked declarations are selected', async () => {
    render(<AdmissionEnquiry />);
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.every(input => !input.checked)).toBe(true);
    expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy-policy');
    fireEvent.change(screen.getByLabelText(/Student Full Name/), { target: { value: 'Adult Student' } });
    fireEvent.change(screen.getByLabelText(/Parent \/ Student Mobile/), { target: { value: '9872975579' } });
    fireEvent.change(screen.getByLabelText(/Select Class/), { target: { value: COURSE_OPTIONS[0] } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(fetch).not.toHaveBeenCalled();
    expect(document.activeElement.id).toBe('privacy-consent');
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    fireEvent.click(checkboxes[0]);
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(fetch).not.toHaveBeenCalled();
    expect(document.activeElement.id).toBe('adult-declaration');
    expect(screen.getByRole('alert').textContent).toContain('adult parent');
    fireEvent.click(checkboxes[1]);
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(await screen.findByRole('status')).toBeTruthy();
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ privacyConsent: true, adultDeclaration: true });
  });
});
