import { ROUTES } from '../data/siteData';
import { siteOrigin } from '../lib/seo';

export default function sitemap() {
  const origin = siteOrigin();
  return origin ? Object.values(ROUTES).map((route) => ({ url: new URL(route, origin).href })) : [];
}
