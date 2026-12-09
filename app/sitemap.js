import { SITE_URL } from '@/lib/site';

const PAGES = ['', '/surf', '/stay', '/experiences', '/our-story', '/contact', '/terms', '/privacy'];

export default function sitemap() {
  return PAGES.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date(), changeFrequency: 'weekly', priority: p ? (p === '/terms' || p === '/privacy' ? 0.3 : 0.7) : 1 }));
}
