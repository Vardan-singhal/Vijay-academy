import { ROUTES } from '../data/siteData';
import { siteOrigin } from '../lib/seo';
import { LEGAL_ROUTES } from '../data/legalPages';

export default function sitemap() {
  const origin = siteOrigin();
  return origin ? [...Object.values(ROUTES), ...Object.values(LEGAL_ROUTES)].map((route) => ({ url: new URL(route, origin).href })) : [];
}
