import { siteOrigin } from '../lib/seo';

export default function robots() {
  const origin = siteOrigin();
  return { rules: { userAgent: '*', allow: '/' }, ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}) };
}
