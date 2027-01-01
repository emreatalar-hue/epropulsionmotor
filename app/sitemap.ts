import type { MetadataRoute } from 'next';
import { PRODUCTS } from '@/lib/products';
import { livePosts, modifiedDate } from '@/lib/blog';
import { SITE_URL, SITE_UPDATED } from '@/lib/site';

// Gelecek tarihli yazılar yayın günü gelince eklenir
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const upd = new Date(`${SITE_UPDATED}T09:00:00+03:00`);
  const latest = livePosts().map(modifiedDate).sort().at(-1);
  const blogUpd = latest ? new Date(`${latest}T09:00:00+03:00`) : upd;
  const pages = ['', '/rehber', '/teklif', '/hakkimizda', '/iletisim', '/gizlilik', '/cerez-politikasi'].map((p) => ({
    url: `${SITE_URL}${p}`, lastModified: p === '/rehber' ? blogUpd : upd, changeFrequency: 'weekly' as const, priority: p ? 0.4 : 1,
  }));
  const products = PRODUCTS.map((p) => ({
    url: `${SITE_URL}/urun/${p.slug}`, lastModified: upd, changeFrequency: 'daily' as const, priority: 0.8,
  }));
  const posts = livePosts().map((p) => ({
    url: `${SITE_URL}/rehber/${p.slug}`, lastModified: new Date(`${modifiedDate(p)}T09:00:00+03:00`), changeFrequency: 'monthly' as const, priority: 0.6,
  }));
  return [...pages, ...products, ...posts];
}
