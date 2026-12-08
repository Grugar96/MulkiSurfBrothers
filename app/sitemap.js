import { SITE_URL } from '@/lib/site';

const PAGES = ['', '/surf', '/stay', '/experiences', '/our-story', '/contact'];

export default function sitemap() {
  return PAGES.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date(), changeFrequency: 'weekly', priority: p ? 0.7 : 1 }));
}
