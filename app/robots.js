import { SITE_URL } from '@/lib/site';

export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/kit', '/book'] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
