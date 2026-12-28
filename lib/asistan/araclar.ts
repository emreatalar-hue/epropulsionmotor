// Asistanın bizim sunucuda çalışan araçları: ürün araması, ürün ayrıntısı (canlı fiyat ve stokla), rehber yazısı araması ve okuma.
// Yalnız sitenin kendi verisini okur (data/products.json, data/blog.json, mağaza XML'inden gelen fiyatlar); dış adrese istek atmaz.
// Fiyat ve stok metinleri ürün sayfasıyla aynı kaynaktan gelir (lib/prices.ts getPrices); model bunları olduğu gibi aktarır.
import { PRODUCTS, BY_SLUG, type Product } from '@/lib/products';
import { livePosts, POST_BY_SLUG, isLive, type Inline, type Post } from '@/lib/blog';
import type { PriceData } from '@/lib/pricing';
import { storeUrl } from '@/lib/site';

const clip = (s: unknown, n: number) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
/** Türkçe harfleri sadeleştirip küçük harfe çevirir (arama için). */
export const fold = (s: string) =>
  String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.,]+/g, ' ').trim();

const PRICE_NOTE = 'KDV dahil mağaza fiyatı; güncel fiyat ve stok için mağaza sayfası geçerlidir.';

/** Varyantların fiyat ve stok bilgisi. */
export function variantsOf(p: Product, prices: PriceData) {
  return p.variants.map((v) => {
    const row = prices.items[v.pid];
    return {
      label: p.variants.length > 1 ? v.label : undefined,
      price: row?.[0] || 'Fiyat için mağazaya bakın',
      stock: row ? (row[2] ? 'Stokta' : 'Stokta yok') : 'Bilinmiyor',
      buy_url: storeUrl(v.path),
    };
  });
}

/** Katalog satırı (arama sonucu). */
export function summaryOf(p: Product, prices: PriceData) {
  const vs = variantsOf(p, prices);
  return {
    name: `ePropulsion ${p.name}`,
    slug: p.slug,
    url: `/urun/${p.slug}`,
    category: p.cat,
    summary: p.tag,
    key_values: p.keys.map(([a, b]) => `${a} (${b})`).join(', '),
    variants: vs.map((v) => `${v.label ? `${v.label}: ` : ''}${v.price} · ${v.stock}`),
  };
}

/** Ürün ayrıntısı (modele gönderilen biçim). */
export function detailOf(p: Product, prices: PriceData) {
  return {
    name: `ePropulsion ${p.name}`,
    slug: p.slug,
    url: `/urun/${p.slug}`,
    category: p.cat,
    summary: p.tag,
    intro: p.intro.join(' '),
    key_values: Object.fromEntries(p.keys.map(([a, b]) => [b, a])),
    features: Object.fromEntries(p.feats.map(([a, b]) => [a, b])),
    specs: Object.fromEntries(p.specs.map(([a, b]) => [a, b])),
    performance: p.perf ? { condition: p.perf.cond, rows: p.perf.rows.map((r) => r.filter((x) => x && x !== '—').join(' · ')) } : undefined,
    note: p.note || undefined,
    variants: variantsOf(p, prices),
    price_note: PRICE_NOTE,
    faq: p.faq.map((f) => ({ q: f.q, a: f.a })),
    related: p.rel.filter((s) => BY_SLUG[s]).map((s) => ({ name: `ePropulsion ${BY_SLUG[s].name}`, url: `/urun/${s}` })),
  };
}

const productText = (p: Product) =>
  fold([p.name, p.slug.replace(/-/g, ' '), p.cat, p.tag, ...p.keys.flat(), ...p.feats.flat(), ...p.specs.flat(), ...p.intro].join(' '));
const INDEX = PRODUCTS.map((p) => ({ p, name: fold(p.name), text: productText(p) }));

/** Basit puanlı arama: ad eşleşmesi > metin eşleşmesi. */
export function searchProducts(query: string, prices: PriceData, limit = 8) {
  const words = fold(query).split(' ').filter((w) => w.length >= 2);
  if (!words.length) return [];
  const scored = INDEX.map(({ p, name, text }) => {
    let score = 0;
    for (const w of words) {
      if (name.includes(w)) score += 5;
      else if (text.includes(w)) score += 1;
    }
    return { p, score };
  }).filter((x) => x.score > 0);
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => summaryOf(x.p, prices));
}

const inlineText = (c: Inline[] | undefined) =>
  (c || []).map((x) => (typeof x === 'string' ? x : 'b' in x ? x.b : x.a)).join('');
/** Yazının düz metni (başlıklar ve maddeler dahil). */
export function postText(p: Post) {
  const out: string[] = [];
  for (const b of p.blocks) {
    if (b.t === 'ul' || b.t === 'ol') out.push((b.i || []).map((it) => `- ${inlineText(it)}`).join('\n'));
    else if (b.t === 'h2' || b.t === 'h3') out.push(`\n${inlineText(b.c)}:`);
    else out.push(inlineText(b.c));
  }
  return out.join('\n').trim();
}

export function searchGuides(query: string, now = Date.now(), limit = 5) {
  const words = fold(query).split(' ').filter((w) => w.length >= 3);
  if (!words.length) return [];
  const scored = livePosts(now).map((p) => {
    const title = fold(p.title);
    const body = fold(`${p.excerpt} ${postText(p)}`);
    let score = 0;
    for (const w of words) {
      if (title.includes(w)) score += 4;
      else if (body.includes(w)) score += 1;
    }
    return { p, score };
  }).filter((x) => x.score > 0);
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ p }) => ({ title: p.title, slug: p.slug, url: `/rehber/${p.slug}`, summary: p.excerpt }));
}

export function getGuide(slug: string, now = Date.now()) {
  const p = POST_BY_SLUG[String(slug || '').replace(/^\/?rehber\//, '').trim()];
  if (!p || !isLive(p, now)) return { error: 'Yazı bulunamadı. search_guides ile arayın.' };
  return { title: p.title, url: `/rehber/${p.slug}`, text: clip(postText(p), 6000) };
}

/** Araç çağrısını çalıştırır. Dönüş: JSON'a çevrilebilir nesne. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function runTool(name: string, input: any, prices: PriceData, now = Date.now()): unknown {
  if (name === 'search_products') {
    const q = clip(input?.query, 120);
    if (q.length < 2) return { error: 'Arama sözcüğü en az 2 karakter olmalı.' };
    const products = searchProducts(q, prices);
    return products.length ? { products } : { products: [], note: 'Bu aramayla ürün bulunamadı. Katalog listesindeki adlarla tekrar deneyebilirsin.' };
  }
  if (name === 'get_product') {
    const slug = String(input?.slug || '').trim().replace(/^\/?urun\//, '');
    const p = BY_SLUG[slug];
    return p ? detailOf(p, prices) : { error: 'Ürün bulunamadı. Katalog listesindeki slug ile isteyin.' };
  }
  if (name === 'search_guides') {
    const q = clip(input?.query, 120);
    const guides = searchGuides(q, now);
    return guides.length ? { guides } : { guides: [], note: 'Bu konuda yayında rehber yazısı yok.' };
  }
  if (name === 'get_guide') return getGuide(input?.slug, now);
  return { error: 'Bilinmeyen araç.' };
}

/** Sistem metnindeki kısa katalog (her ürün bir satır; fiyat yok, fiyat araçtan gelir). */
export function catalogLines() {
  return PRODUCTS.map((p) => {
    const keys = p.keys.map(([a, b]) => `${a} ${b}`).join(', ');
    const shafts = p.variants.length > 1 ? `; seçenekler: ${p.variants.map((v) => v.label).join(' / ')}` : '';
    return `- ${p.name} (slug: ${p.slug}; ${p.cat}): ${p.tag} [${keys}${shafts}]`;
  }).join('\n');
}
