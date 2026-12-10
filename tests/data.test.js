import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import originalIntegrity from './fixtures/original-integrity.json';
const hash = (value) => createHash('sha256').update(value).digest('hex');
import { COURSES, FACULTY, RESULTS, COURSE_OPTIONS } from '../data/siteData';
import { validateEnquiry, normalisePhone } from '../lib/validation';
import { academySchema, pageMetadata, siteOrigin } from '../lib/seo';
import sitemap from '../app/sitemap';
import robots from '../app/robots';

describe('source preservation', () => {
  it('preserves every data export and all seven images', async () => {
    const migrated = await import('../data/siteData.js');
    for (const [key, expected] of Object.entries(originalIntegrity.exports)) {
      expect(hash(JSON.stringify(migrated[key]))).toBe(expected);
    }
    for (const name of ['hero', 'about-study', 'about-mentor', 'smart-classroom', 'wing-foundation', 'wing-senior', 'wing-competitive']) {
      expect(hash(readFileSync(`public/images/${name}.webp`))).toBe(originalIntegrity.images[`${name}.webp`]);
    }
    expect(RESULTS).toHaveLength(8);
    expect(FACULTY).toHaveLength(6);
    expect(COURSES.every(c => c.enquiry.every(e => COURSE_OPTIONS.includes(e.option)))).toBe(true);
  });
  it('preserves the approved global stylesheet', () => {
    const actual = readFileSync('app/globals.css', 'utf8').replace('var(--font-manrope), ', '').replace('var(--font-inter), ', '');
    expect(hash(actual)).toBe(originalIntegrity.css);
  });
});

describe('phone and form validation', () => {
  for (const [input, expected] of [['+91 98729 75579', '9872975579'], ['09872975579', '9872975579'], ['abc', ''], ['9872975579123', '9872975579']]) {
    it(`normalises ${input}`, () => expect(normalisePhone(input)).toBe(expected));
  }
  it('accepts a valid form and rejects blank names and invalid phone numbers', () => {
    expect(validateEnquiry({ name: 'Aarav', phone: '9872975579', course: COURSE_OPTIONS[0], privacyConsent: true, adultDeclaration: true })).toEqual({});
    expect(Object.keys(validateEnquiry())).toEqual(['name', 'phone', 'course', 'privacyConsent', 'adultDeclaration']);
    expect(validateEnquiry({ name: ' ', phone: '5123456789' })).toHaveProperty('phone');
  });
});

describe('SEO origin configuration', () => {
  const before = process.env.SITE_URL;
  afterEach(() => { if (before === undefined) delete process.env.SITE_URL; else process.env.SITE_URL = before; });
  it('does not invent a domain when unset', () => {
    delete process.env.SITE_URL;
    expect(siteOrigin()).toBeNull();
    expect(pageMetadata('home').alternates).toBeUndefined();
    expect(sitemap()).toEqual([]);
    expect(robots().sitemap).toBeUndefined();
    expect(academySchema().url).toBeUndefined();
  });
  it('uses the configured origin consistently', () => {
    process.env.SITE_URL = 'https://academy.example';
    expect(pageMetadata('about', '/about').alternates.canonical).toBe('https://academy.example/about');
    expect(sitemap()).toHaveLength(9);
    expect(robots().sitemap).toBe('https://academy.example/sitemap.xml');
    expect(academySchema().url).toBe('https://academy.example');
  });
  it('rejects invalid origin values', () => {
    process.env.SITE_URL = 'https://academy.example/subpath';
    expect(siteOrigin).toThrow();
  });
  it('publishes the current academy phone and email in structured data', () => {
    expect(academySchema()).toMatchObject({ telephone: '+919872975579', email: 'vijayacademy7@gmail.com' });
  });
});
