import data from '@/data/blog.json';

export type Inline = string | { b: string } | { a: string; h: string };
export interface Block { t: 'h2' | 'h3' | 'p' | 'ul' | 'ol' | 'tip'; c?: Inline[]; i?: Inline[][] }
export interface Post {
  slug: string; title: string; date: string;
  /** İçeriğin son güncellendiği gün; yayın tarihinden sonraysa dolu */
  updated?: string;
  cat: string; excerpt: string;
  /** Yazının başındaki 40–60 kelimelik "Kısa cevap" kutusu */
  answer?: string;
  /** Yalnız arama sonuçları için kısa başlık/açıklama; yoksa title/excerpt kullanılır */
  seoTitle?: string; seoDesc?: string;
  products: string[]; read: number; words: number; blocks: Block[];
  sources?: { name: string; url: string; note?: string }[];
}

/** Tüm yazılar, yeniden eskiye. Gelecek tarihli olanlar o gün gelince yayına girer. */
export const POSTS = data as unknown as Post[];
export const POST_BY_SLUG: Record<string, Post> = Object.fromEntries(POSTS.map((p) => [p.slug, p]));

/** Yayın anı: yazının tarihinde İstanbul saatiyle 00.00 */
export const publishTime = (p: Post) => Date.parse(`${p.date}T00:00:00+03:00`);
/** Sitemap ve yapısal veri için son değişiklik günü */
export const modifiedDate = (p: Post) => p.updated || p.date;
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

/** Bağlantı, henüz yayına girmemiş bir rehbere mi gidiyor? */
function toFuturePost(x: Inline, now: number): boolean {
  if (typeof x === 'string' || !('h' in x)) return false;
  const p = POST_BY_SLUG[x.h.match(/^\/rehber\/([^/?#]+)/)?.[1] ?? ''];
  return !!p && !isLive(p, now);
}

/** Cümle sonu: nokta/soru/ünlem + boşluk + büyük harf, rakam ya da tırnak ("Bkz." gibi kısaltmalar hariç) */
const DOT = String.raw`(?<=[.!?…])(?<!(?:^|[^\p{L}])(?:[Bb]kz|vb|vs|[Öö]rn)\.)`;
const NEXT = String.raw`\s+(?:[\p{Lu}\p{N}"“(]|$)`;
const SPLIT = new RegExp(`${DOT}(?=${NEXT})`, 'u');
const ENDS = new RegExp(`${DOT}$`, 'u');
const STARTS = new RegExp(`^${NEXT}`, 'u');
const inlineText = (x: Inline) => (typeof x === 'string' ? x : 'b' in x ? x.b : x.a);

/** Yayında olmayan yazıya gönderme yapan cümleyi, o yazı yayınlanana kadar metinden çıkarır; cümlenin kalan bilgisi yazıda ayrı cümle olmalıdır */
export function liveInline(c: Inline[], now = Date.now()): Inline[] {
  if (!c.some((x) => toFuturePost(x, now))) return c;
  const sentences: Inline[][] = [];
  let prev = '';
  for (const x of c.flatMap<Inline>((y) => (typeof y === 'string' ? y.split(SPLIT) : [y]))) {
    const text = inlineText(x);
    if (!sentences.length || (ENDS.test(prev) && STARTS.test(text))) sentences.push([]);
    sentences[sentences.length - 1].push(x);
    prev = text;
  }
  const out = sentences.filter((s) => !s.some((x) => toFuturePost(x, now))).flat();
  if (typeof out[0] === 'string') out[0] = out[0].trimStart();
  return out.filter((x) => x !== '');
}

/** Yazının, şu an gösterilecek blokları (boş kalan paragraf, madde ve liste atlanır) */
export function liveBlocks(blocks: Block[], now = Date.now()): Block[] {
  return blocks
    .map((b) => ({ ...b, ...(b.c && { c: liveInline(b.c, now) }), ...(b.i && { i: b.i.map((it) => liveInline(it, now)).filter((it) => it.length) }) }))
    .filter((b) => (b.c || b.i || []).length > 0);
}
