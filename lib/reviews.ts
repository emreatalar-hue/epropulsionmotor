import raw from '@/data/reviews.json';
import igRaw from '@/data/instagram.json';

/**
 * Web'de herkese açık paylaşılmış gerçek kullanıcı yorumları (otomatik görev ekler, bkz. AUTOMATION.md).
 * Uydurma yorum eklenmez; her kayıt kaynağının adresini taşır. Metin kısa bir alıntı ya da Türkçe çevirisidir.
 */
export interface Review {
  id: string;
  products: string[];
  name: string;
  text: string;
  date: string;
  source: string;
  url: string;
  rating?: number;
  translated?: boolean;
}
export const REVIEWS = raw as Review[];
export const reviewsFor = (slug: string) =>
  REVIEWS.filter((r) => r.products.includes(slug)).sort((a, b) => b.date.localeCompare(a.date));

/** Instagram paylaşımları: görsel yerelde public/img/ig/ altında tutulur, bağlantı paylaşıma gider. */
export interface IgPost { id: string; url: string; img: string; caption: string; date: string; products?: string[] }
export const IG_POSTS = (igRaw as IgPost[]).slice().sort((a, b) => b.date.localeCompare(a.date));
export const igFor = (slug?: string) => (slug ? IG_POSTS.filter((p) => p.products?.includes(slug)) : IG_POSTS);
