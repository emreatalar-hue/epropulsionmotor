import data from '@/data/blog.json';

export type Inline = string | { b: string } | { a: string; h: string };
export interface Block { t: 'h2' | 'h3' | 'p' | 'ul' | 'ol' | 'tip'; c?: Inline[]; i?: Inline[][] }
export interface Post {
  slug: string; title: string; date: string; cat: string; excerpt: string;
  /** Yalnız arama sonuçları için kısa başlık/açıklama; yoksa title/excerpt kullanılır */
  seoTitle?: string; seoDesc?: string;
  products: string[]; read: number; words: number; blocks: Block[];
}

/** Tüm yazılar, yeniden eskiye. Gelecek tarihli olanlar o gün gelince yayına girer. */
export const POSTS = data as unknown as Post[];
export const POST_BY_SLUG: Record<string, Post> = Object.fromEntries(POSTS.map((p) => [p.slug, p]));

/** Yayın anı: yazının tarihinde İstanbul saatiyle 00.00 */
export const publishTime = (p: Post) => Date.parse(`${p.date}T00:00:00+03:00`);
export const isLive = (p: Post, now = Date.now()) => publishTime(p) <= now;
export const livePosts = (now = Date.now()) => POSTS.filter((p) => isLive(p, now));

export const BLOG_CATS = ['Seçim rehberi', 'Batarya ve menzil', 'Bakım ve kullanım', 'Maliyet ve çevre', 'Seyir ve rota', 'Teknik'] as const;

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export function trDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Aynı kategoriden (yoksa en yeni) yayındaki diğer yazılar */
export function relatedPosts(p: Post, n = 3, now = Date.now()): Post[] {
  const live = livePosts(now).filter((x) => x.slug !== p.slug);
  const same = live.filter((x) => x.cat === p.cat);
  const rest = live.filter((x) => x.cat !== p.cat);
  return [...same, ...rest].slice(0, n);
}

export const postUrl = (slug: string) => `/rehber/${slug}`;
