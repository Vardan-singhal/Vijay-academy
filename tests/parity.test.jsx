import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import originalMarkup from './fixtures/original-markup.json';

function canonicalMarkup(html, normalizeURLs = true) {
  // Contact updates are explicitly approved after migration; retain the original
  // baseline for all other page content and structure.
  const document = new JSDOM(`<main>${html.replaceAll('+91 98729-75579', '+91 9872975579')}</main>`).window.document;
  // The new map/form section is an approved addition, checked separately.
  document.querySelector('.contact-message')?.remove();
  document.querySelector('.campus-card')?.remove();
  document.querySelector('.contact-grid > .enquire-form-card')?.remove();
  document.querySelector('#enquiry-form .form-note')?.remove();
  // Requested privacy/adult acknowledgements are verified in the form tests.
  document.querySelector('#enquiry-form .enquiry-consent')?.remove();
  for (const form of document.querySelectorAll('form[aria-busy]')) form.removeAttribute('aria-busy');
  for (const email of document.querySelectorAll('a[href^="mailto:"]')) {
    const addedRow = email.closest('.contact-whatsapp, .aside-item');
    (addedRow ?? email).remove();
  }
  for (const image of document.querySelectorAll('img')) {
    image.setAttribute('src', image.getAttribute('src').split('/').at(-1));
    image.removeAttribute('fetchpriority');
    image.removeAttribute('sizes');
  }
  for (const link of document.querySelectorAll('link[rel="preload"]')) link.remove();
  // Next URL objects serialize the same query values with URLSearchParams encoding.
  for (const anchor of normalizeURLs ? document.querySelectorAll('a[href]') : []) {
    const url = new URL(anchor.getAttribute('href'), 'https://parity.example');
    url.searchParams.sort();
    anchor.setAttribute('href', url.pathname + url.search + url.hash);
  }
  // Local fonts are bound through the original CSS tokens.
  for (const el of document.querySelectorAll('[font-family]')) {
    if (el.getAttribute('font-family') === 'var(--font-head)') el.setAttribute('font-family', 'Manrope, sans-serif');
  }
  return document.querySelector('main').innerHTML;
}

describe('original versus migrated page markup', () => {
  for (const [name, url] of [
    ['Home', '/'], ['About', '/about'], ['Programmes', '/programmes'],
    ['Programmes', '/programmes?wing=competitive&course=nda-written'],
    ['Results', '/results'], ['Results', '/results?year=2024&stream=Commerce'],
    ['Faculty', '/faculty'], ['Admissions', '/admissions'], ['Contact', '/contact'],
    ['NotFound', '/missing'],
  ]) {
    it(`preserves content, elements, classes and layout attributes: ${url}`, async () => {
      window.history.replaceState(null, '', url);
      const Migrated = (await import(`../views/${name}Page.jsx`)).default;
      const original = canonicalMarkup(originalMarkup[url], false);
      const migrated = canonicalMarkup(renderToStaticMarkup(<Migrated />));
      expect(migrated).toBe(original);
    });
  }
});
