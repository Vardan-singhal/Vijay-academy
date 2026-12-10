import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { readFile } from 'node:fs/promises';
import { ACADEMY, COURSES, FACULTY, RESULTS, ROUTES, PAGE_META, mapEmbedLink } from '../data/siteData.js';
import { LEGAL_META, LEGAL_ROUTES } from '../data/legalPages.js';

const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const origin = process.env.SITE_URL?.replace(/\/$/, '');
const assetUrls = new Set();
const allRoutes = { ...ROUTES, ...LEGAL_ROUTES };
const allMeta = { ...PAGE_META, ...LEGAL_META };
let checked = 0;
async function get(route, status = 200) {
  const response = await fetch(new URL(route, base));
  assert.equal(response.status, status, `${route} status`);
  checked++;
  return response;
}
for (const [id, route] of Object.entries(allRoutes)) {
  const response = await get(route);
  const html = await response.text();
  const document = new JSDOM(html).window.document;
  assert.equal(document.documentElement.lang, 'en-IN');
  assert.equal(document.querySelectorAll('h1').length, 1, `${route}: one h1`);
  assert.equal(document.querySelector('meta[name="description"]').content, allMeta[id].description);
  assert.ok(document.querySelector('main')?.textContent.length > 100);
  assert.equal(JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type'], 'EducationalOrganization');
  if (origin) assert.equal(document.querySelector('link[rel="canonical"]').href, new URL(route, origin).href);
  else assert.equal(document.querySelector('link[rel="canonical"]'), null);
  for (const image of document.images) {
    assert.ok(image.hasAttribute('alt'), `${route}: image alt`);
    assert.ok(image.width > 0 && image.height > 0, `${route}: intrinsic dimensions`);
    assetUrls.add(image.getAttribute('src'));
    if (image.getAttribute('srcset')) for (const candidate of image.getAttribute('srcset').split(',')) assetUrls.add(candidate.trim().split(' ')[0]);
  }
  for (const asset of document.querySelectorAll('script[src],link[rel="stylesheet"],link[rel="preload"],link[rel="icon"]')) {
    const url = asset.getAttribute('src') || asset.getAttribute('href');
    if (url?.startsWith('/')) assetUrls.add(url);
  }
  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href');
    assert.ok(!href.startsWith('/#/'), 'old hash router URL in new links');
    if (href.startsWith('/')) assert.ok(Object.values(allRoutes).includes(href.split(/[?#]/)[0]), `unexpected internal route: ${href}`);
  }
  for (const route of Object.values(LEGAL_ROUTES)) assert.equal(document.querySelectorAll(`footer a[href="${route}"]`).length, 1);
  if (id in LEGAL_ROUTES) {
    assert.equal(document.title, `${LEGAL_META[id].title} | Vijay Academy`);
    assert.equal(document.querySelector('meta[name="robots"]').content, 'index, follow');
    for (const link of document.querySelectorAll('.legal-toc a')) assert.ok(document.querySelector(link.getAttribute('href')));
  }
  if (id === 'faculty') for (const member of FACULTY) assert.ok(document.querySelector('main').textContent.includes(member.name));
  if (id === 'contact') {
    assert.equal(document.querySelector('.contact-map iframe')?.getAttribute('src'), mapEmbedLink);
    assert.ok(document.querySelector('form[aria-labelledby="contact-form-title"]'));
    for (const name of ['name', 'email', 'phone', 'message']) assert.ok(document.querySelector(`[name="${name}"]`));
    assert.ok(document.querySelector('main').textContent.includes(ACADEMY.address.full));
  }
  console.log(`PASS SSR ${route}`);
}
for (const course of COURSES) {
  const query = new URLSearchParams({ wing: course.wing, course: course.id });
  const doc = new JSDOM(await (await get(`/programmes?${query}`)).text()).window.document;
  assert.equal(doc.querySelector('#course-detail-title').textContent.trim(), course.title);
  assert.ok(doc.querySelector('.detail-body').textContent.includes(course.timings));
}
for (const [year, stream] of [['2024', 'Commerce'], ['2025', 'Medical / NEET']]) {
  const doc = new JSDOM(await (await get(`/results?${new URLSearchParams({ year, stream })}`)).text()).window.document;
  const result = RESULTS.find(r => r.year === year && r.stream === stream);
  assert.equal(doc.querySelector('.topper-name').textContent, result.name);
}
for (const name of ['hero', 'about-study', 'about-mentor', 'smart-classroom', 'wing-foundation', 'wing-senior', 'wing-competitive']) {
  const response = await get(`/images/${name}.webp`);
  assert.ok(Buffer.from(await response.arrayBuffer()).equals(await readFile(`public/images/${name}.webp`)));
}
for (const url of assetUrls) await get(url);
const missing = new JSDOM(await (await get('/this-route-does-not-exist', 404)).text()).window.document;
assert.ok(missing.querySelector('main').textContent.includes('This page could not be found.'));
assert.ok([...missing.querySelectorAll('meta[name="robots"]')].some(meta => meta.content.includes('noindex')));
const robots = await (await get('/robots.txt')).text();
assert.ok(robots.includes('Allow: /'));
const sitemap = await (await get('/sitemap.xml')).text();
assert.equal((sitemap.match(/<loc>/g) || []).length, origin ? Object.keys(allRoutes).length : 0);
if (origin) for (const route of Object.values(LEGAL_ROUTES)) assert.ok(sitemap.includes(`${origin}${route}`));
await get('/api/enquiries', 405);
// Invalid requests exercise production validation without sending any email,
// including after real SMTP credentials have been configured.
for (const body of [
  { type: 'contact', name: '', email: 'invalid', message: '' },
  { type: 'admission', name: 'Website check', phone: '9872975579', course: 'Unknown course' },
]) {
  const response = await fetch(new URL('/api/enquiries', base), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).fields);
  checked++;
}
console.log(`PASS: ${checked} HTTP responses, all routes, query SSR, assets, metadata, sitemap, robots, 404 and email API validation.`);
