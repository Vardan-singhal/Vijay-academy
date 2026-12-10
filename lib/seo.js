import { ACADEMY, PAGE_META } from '../data/siteData';
import { LEGAL_META, LEGAL_ROUTES } from '../data/legalPages';

export const HOME_TITLE = "Prof. Dilpreet Walia's Vijay Academy | Coaching for Classes 9th–12th, NEET, JEE & NDA in Hoshiarpur";

export function siteOrigin() {
  if (!process.env.SITE_URL?.trim()) return null;
  const url = new URL(process.env.SITE_URL);
  if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an absolute http(s) origin without a path, query or fragment.');
  }
  return url.origin;
}

export function pageMetadata(id, pathname = '/') {
  const info = PAGE_META[id];
  const title = info?.title ? `${info.title} | ${ACADEMY.name}, ${ACADEMY.city}` : HOME_TITLE;
  const description = info?.description ?? PAGE_META.home.description;
  const origin = siteOrigin();
  const url = origin ? new URL(pathname, origin).href : undefined;
  return {
    title,
    description,
    ...(id === 'notFound' ? { alternates: { canonical: null } } : url ? { alternates: { canonical: url } } : {}),
    robots: { index: id !== 'notFound', follow: true },
    openGraph: {
      type: 'website', locale: 'en_IN', siteName: 'Vijay Academy, Hoshiarpur',
      title, description,
      ...(url ? { url, images: [{ url: `${origin}/images/hero.webp`, width: 1920, height: 1080, alt: ACADEMY.name }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(origin ? { images: [`${origin}/images/hero.webp`] } : {}) },
  };
}

export function legalMetadata(kind) {
  const base = pageMetadata('home', LEGAL_ROUTES[kind]);
  const title = `${LEGAL_META[kind].title} | Vijay Academy`;
  const description = LEGAL_META[kind].description;
  return {
    ...base, title, description,
    openGraph: { ...base.openGraph, title, description },
    twitter: { ...base.twitter, title, description },
  };
}

export function academySchema() {
  const origin = siteOrigin();
  return {
    '@context': 'https://schema.org', '@type': 'EducationalOrganization',
    name: ACADEMY.name, alternateName: ACADEMY.shortName,
    description: 'Coaching for Classes 9th to 12th (Medical, Non-Medical and Commerce) and competitive entrance preparation for NEET-UG, JEE Main & Advanced and NDA in Hoshiarpur, Punjab.',
    ...(origin ? { url: origin } : {}),
    telephone: ACADEMY.phoneTel,
    email: ACADEMY.email,
    address: { '@type': 'PostalAddress', streetAddress: ACADEMY.address.lines.slice(0, -1).join(', '), addressLocality: ACADEMY.city, addressRegion: ACADEMY.state, postalCode: ACADEMY.address.postalCode, addressCountry: 'IN' },
    areaServed: { '@type': 'City', name: ACADEMY.city },
    founder: { '@type': 'Person', name: ACADEMY.founder, jobTitle: 'Founder, Director & Head Mentor' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '18:30' }],
    knowsAbout: ['CBSE', 'PSEB', 'ICSE', 'NEET-UG', 'JEE Main', 'JEE Advanced', 'NDA', 'Commerce stream'],
  };
}
