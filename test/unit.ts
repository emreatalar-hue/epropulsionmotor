// Birim ve veri bütünlüğü testleri
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { formatTL, toRow, pickVariant, formatDate } from '@/lib/pricing';
import { parseFeed, fallbackPrices } from '@/lib/prices';
import { PRODUCTS, BY_SLUG, BY_ID, CATEGORIES } from '@/lib/products';
import { buildHomeData } from '@/lib/home';
import { POSTS, BLOG_CATS, livePosts, isLive, liveBlocks, liveInline, type Inline } from '@/lib/blog';
import { DESC_MAX, TITLE_MAX, pageTitle, productDesc, productTitle } from '@/lib/seo';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import Reviews from '@/components/product/Reviews';
import { InstagramBox } from '@/components/home/Sections';
import { REVIEWS, IG_POSTS } from '@/lib/reviews';
import { WA_GENERAL, waProduct } from '@/lib/site';

const ROOT = process.argv[2];
let fails = 0, passes = 0;
function ok(cond: unknown, msg: string) { if (cond) passes++; else { fails++; console.log('  ✗ ' + msg); } }
function eq(a: unknown, b: unknown, msg: string) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); }

// fiyat biçimi
eq(formatTL('149301.57'), '149.301,57 TL', 'formatTL');
eq(formatTL('1134358.32'), '1.134.358,32 TL', 'formatTL milyon');
eq(formatTL('6640.1'), '6.640,10 TL', 'formatTL kuruş');
eq(toRow('200000.00', '180000.00', 0), ['180.000,00 TL', '', 0], 'toRow indirim: indirimli fiyat gösterilir, eski fiyat (SHOW_OLD_PRICE=false) gizli');
eq(toRow('100.00', '0.00', 1), ['100,00 TL', '', 1], 'toRow: sıfır indirimli fiyat yok sayılır');
eq(toRow('100.00', 'abc', 1), ['100,00 TL', '', 1], 'toRow: okunamayan indirimli fiyat yok sayılır');
eq(toRow('1820343.59', '210568.83', 0), ['210.568,83 TL', '', 0], 'toRow: %50 üstü indirim hatalı veri sayılır, eski fiyat gösterilmez');
eq(toRow('100.00', '120.00', 1), ['100,00 TL', '', 1], 'toRow: indirimli fiyat liste fiyatından büyükse düşük olan gösterilir');
eq(toRow('149301.57', '', 1), ['149.301,57 TL', '', 1], 'toRow normal');
eq(formatDate('2026-11-30'), '30.11.2026', 'formatDate');

// XML ayrıştırma (Atom ve RSS)
const atom = `<feed xmlns:g="x"><entry><g:id>557</g:id><g:title>ePropulsion Spirit</g:title><g:availability>in_stock</g:availability><g:price>149301.57 TRY</g:price><g:sale_price></g:sale_price><g:brand>Epropulsion</g:brand></entry>
<entry><g:id>5</g:id><g:title>Kadıoğlu</g:title><g:brand>Kadıoğlu</g:brand><g:price>1 TRY</g:price><g:availability>in_stock</g:availability></entry>
<entry><g:id>560</g:id><g:title>Pod</g:title><g:brand>Epropulsion</g:brand><g:availability>out_of_stock</g:availability><g:price>1820343.59 TRY</g:price><g:sale_price>210568.83 TRY</g:sale_price></entry></feed>`;
const m = parseFeed(atom);
eq(Object.keys(m).sort(), ['557', '560'], 'parseFeed yalnız ePropulsion');
eq(m['557'], ['149.301,57 TL', '', 1], 'parseFeed stokta');
eq(m['560'], ['210.568,83 TL', '', 0], 'parseFeed: hatalı liste fiyatı gösterilmez');
const rss = `<rss><channel><item><g:id>1221</g:id><g:title>ePropulsion Spirit 2</g:title><g:brand>Epropulsion</g:brand><g:price>200180.88 TRY</g:price><g:availability>in_stock</g:availability></item></channel></rss>`;
eq(parseFeed(rss)['1221'], ['200.180,88 TL', '', 1], 'parseFeed RSS');

// veri bütünlüğü
const prices = fallbackPrices();
{
  const txt = (u: string) => new URL(u).searchParams.get('text');
  ok(txt(WA_GENERAL) === 'Merhaba ePropulsion Ekibi! ePropulsion motorlar hakkında bilgi alabilir miyim?', `WhatsApp genel mesajı: ${txt(WA_GENERAL)}`);
  ok(txt(waProduct('Spirit 2')) === 'Merhaba ePropulsion Ekibi! ePropulsion Spirit 2 hakkında bilgi alabilir miyim?', `WhatsApp ürün mesajı: ${txt(waProduct('Spirit 2'))}`);
}
ok(PRODUCTS.length === 23, `ürün sayısı 23 (bulunan ${PRODUCTS.length})`);
const slugs = new Set<string>();
for (const p of PRODUCTS) {
  ok(!slugs.has(p.slug), `tekil slug ${p.slug}`); slugs.add(p.slug);
  ok(CATEGORIES.some(([k]) => k === p.catKey), `${p.slug} kategori`);
  ok(p.faq.length >= 3 && p.faq.length <= 5, `${p.slug} 3–5 soru (${p.faq.length})`);
  ok(p.keys.length === 3, `${p.slug} 3 öne çıkan değer`);
  ok(p.intro.length >= 1 && p.feats.length >= 3 && p.specs.length >= 1, `${p.slug} içerik`);
  ok(existsSync(join(ROOT, 'public/img', p.img + '.webp')), `${p.slug} görsel ${p.img}`);
  ok(!!p.gallery?.length && p.gallery[0] === p.img, `${p.slug} galeri ana görselle başlar`);
  for (const g of p.gallery || []) ok(existsSync(join(ROOT, 'public/img', g + '.webp')), `${p.slug} galeri ${g}`);
  ok(new Set(p.gallery).size === (p.gallery || []).length, `${p.slug} galeride tekrar yok`);
  if (p.photo) ok(existsSync(join(ROOT, 'public/img', p.photo + '.webp')), `${p.slug} foto ${p.photo}`);
  for (const r of p.rel) ok(!!BY_SLUG[r], `${p.slug} ilgili ürün ${r}`);
  ok(p.d >= 0 && p.d < p.variants.length, `${p.slug} varsayılan varyant`);
  for (const v of p.variants) {
    ok(/pmu\d+$/.test(v.path), `${p.slug} mağaza yolu ${v.path}`);
    ok(!!prices.items[v.pid], `${p.slug} fiyat var (${v.pid})`);
  }
  for (const vd of p.videos) ok(/^[\w-]{11}$/.test(vd.id), `${p.slug} video id`);
}
// stokta olan varyant öne geliyor mu
eq(BY_SLUG['spirit-2'].variants[pickVariant(BY_SLUG['spirit-2'], prices.items)].label, 'Uzun şaft', 'Spirit 2 stoktaki uzun şaft');
eq(pickVariant(BY_SLUG['spirit-1'], prices.items), BY_SLUG['spirit-1'].d, 'Spirit 1 hiçbiri stokta değil → varsayılan');
eq(pickVariant(BY_SLUG['spirit-2'], { ...prices.items, '1219': ['x', '', 1] }), 1, 'varsayılan stoktaysa o kalır');

// ana sayfa verisi
const h = buildHomeData(prices);
ok(h.options.length === 10, 'motor seçici 10 seçenek');
for (const o of h.options) {
  ok(!!BY_ID[o.r], `seçici öneri ${o.r}`);
  for (const [id] of o.a) ok(!!BY_ID[id], `seçici alternatif ${id}`);
}
ok(h.presets.length === 7 && h.faq.length === 20 && h.compare.length >= 7 && h.shaft.length === 3, 'ana sayfa veri adetleri');
ok(h.grid.length === 23, 'ürün ızgarası 23');

// rehber yazıları
ok(POSTS.length >= 50, `en az 50 rehber yazısı (bulunan ${POSTS.length})`);
const pslugs = new Set(POSTS.map((p) => p.slug));
ok(pslugs.size === POSTS.length, 'rehber slug tekil');
const dset = new Set(POSTS.map((p) => p.date));
ok(dset.size >= 40, `rehberler farklı tarihli (${dset.size} farklı tarih)`);
const titles = new Set(POSTS.map((p) => p.title));
ok(titles.size === POSTS.length, 'rehber başlıkları tekil');
ok(POSTS.every((p) => !/^["'].*["']$/.test(p.title) && !/^["'].*["']$/.test(p.excerpt)), 'başlık ve özetlerde tırnak artığı yok');
ok(livePosts(Date.parse('2026-12-05T12:00:00+03:00')).length === 10, 'yayın günü 10 yazı yayında, kalanı ileri tarihli');
ok(dset.size === POSTS.length - 9, 'lansman dışındaki her yazının tarihi farklı');
ok(!isLive({ ...POSTS[0], date: '2099-01-01' }, Date.parse('2026-12-02T12:00:00+03:00')), 'ileri tarihli yazı yayına girmez');
// yayında olmayan yazıya gönderme cümlesi gizlenir, yazı yayına girince görünür
{
  const FUT = POSTS[0], before = Date.parse(`${FUT.date}T00:00:00+03:00`) - 1, L = { a: 'bu yazıda', h: `/rehber/${FUT.slug}` };
  eq(liveInline(['Rüzgâr 3.5 kat etkiler. Ayrıntılar ', L, '. Son cümle.'], before), ['Rüzgâr 3.5 kat etkiler.', ' Son cümle.'], 'yalnız gönderme cümlesi çıkar');
  eq(liveInline([{ b: 'Pervaneyi sökün.' }, ' Bkz. ', L, '.'], before), [{ b: 'Pervaneyi sökün.' }], '"Bkz." cümleyi bölmez');
  eq(liveInline(['Ayrıntılar ', L, '.'], before + 1), ['Ayrıntılar ', L, '.'], 'yazı yayınlanınca cümle geri gelir');
  eq(liveBlocks([{ t: 'p', c: [L, ' anlattık.'] }, { t: 'ul', i: [[L], ['Kalan.']] }], before), [{ t: 'ul', i: [['Kalan.']] }], 'boş paragraf ve madde kalmaz');
  const text = (c?: Inline[]) => (c || []).map((x) => (typeof x === 'string' ? x : 'b' in x ? x.b : x.a)).join('');
  for (const day of dset) {
    const now = Date.parse(`${day}T12:00:00+03:00`);
    for (const p of livePosts(now)) {
      const bl = liveBlocks(p.blocks, now);
      for (const [k, b] of bl.entries()) {
        if (b.t === 'h2' || b.t === 'h3') ok(bl[k + 1] && bl[k + 1].t !== 'h2', `${p.slug} ${day}: "${text(b.c)}" başlığının altı boş kalmaz`);
        for (const s of b.i ? b.i.map(text) : [text(b.c)]) ok(s.trim() && !/^[\s.,;)]|\(\s*\)|(Bkz|bkz)\.$/.test(s), `${p.slug} ${day}: yarım cümle "${s.slice(0, 60)}"`);
      }
    }
  }
}
const known = new Set(['/', '/teklif', '/rehber', '/hakkimizda', '/iletisim', '/gizlilik', '/cerez-politikasi']);
for (const p of POSTS) {
  ok(/^\d{4}-\d{2}-\d{2}$/.test(p.date), `${p.slug} tarih biçimi`);
  ok((BLOG_CATS as readonly string[]).includes(p.cat), `${p.slug} kategori ${p.cat}`);
  ok(p.excerpt.length >= 60 && p.excerpt.length <= 260, `${p.slug} özet uzunluğu ${p.excerpt.length}`);
  ok(p.words >= 200, `${p.slug} en az 200 kelime (${p.words})`);
  ok(p.blocks.some((b) => b.t === 'h2'), `${p.slug} ara başlık`);
  for (const s of p.products) ok(!!BY_SLUG[s], `${p.slug} ürün ${s}`);
  const links: string[] = [];
  const walk = (c?: unknown[]) => (c || []).forEach((x) => { if (x && typeof x === 'object' && 'h' in (x as object)) links.push((x as { h: string }).h); });
  for (const b of p.blocks) { walk(b.c); (b.i || []).forEach(walk); }
  for (const l of links) {
    const path = l.split('#')[0];
    const okLink = /^https:\/\//.test(l) || known.has(path) || (path.startsWith('/urun/') && !!BY_SLUG[path.slice(6)]) || (path.startsWith('/rehber/') && pslugs.has(path.slice(8)));
    ok(okLink, `${p.slug} bağlantı ${l}`);
    ok(path !== `/rehber/${p.slug}`, `${p.slug} kendine bağlantı vermez`);
  }
}

// arama başlıkları ve açıklamaları
for (const p of POSTS) {
  ok(pageTitle(p.seoTitle || p.title).length <= TITLE_MAX, `${p.slug} arama başlığı ≤${TITLE_MAX}`);
  ok((p.seoDesc || p.excerpt).length <= DESC_MAX, `${p.slug} arama açıklaması ≤${DESC_MAX}`);
}
for (const p of PRODUCTS) {
  ok(pageTitle(productTitle(p)).length <= TITLE_MAX, `${p.slug} başlık ≤${TITLE_MAX}: ${productTitle(p)}`);
  for (const stok of [0, 1]) { const d = productDesc(p, ['1.125.051,84 TL', '', stok]); ok(d.length <= DESC_MAX, `${p.slug} açıklama ${d.length} ≤${DESC_MAX}`); }
}
ok(new Set(PRODUCTS.map(productTitle)).size === PRODUCTS.length, 'ürün başlıkları tekil');
eq(productTitle(BY_SLUG['spirit-tasima-cantasi']), 'ePropulsion Spirit 1.0 Taşıma Çantası Seti Fiyatı', 'parça adı başlık düzeninde');
eq(productTitle(BY_SLUG.elite), 'ePropulsion eLite 500 W Fiyatı – Elektrikli Kano ve SUP Motoru', 'eLite yazımı korunur');
eq(pageTitle('Gizlilik'), 'Gizlilik | ePropulsion Motor', 'kısa başlıkta site eki kalır');

// yorumlar ve Instagram bileşenleri
ok(Array.isArray(REVIEWS) && Array.isArray(IG_POSTS), 'yorum ve Instagram verisi dizi');
ok(renderToString(createElement(Reviews, { items: [], name: 'X' })) === '', 'yorum yoksa bölüm görünmez');
const rv = renderToString(createElement(Reviews, { name: 'Spirit 2', items: [
  { id: 'a', products: ['spirit-2'], name: 'Ali K.', text: 'Çok sessiz <b>ve</b> hafif.', date: '2026-06-01', source: 'Örnek forum', url: 'https://ornek.com/x', rating: 4, translated: true },
] }));
ok(rv.includes('id="yorumlar"') && rv.includes('Ali K.') && rv.includes('1 Haziran 2026') && rv.includes('href="https://ornek.com/x"') && rv.includes('nofollow'), 'yorum kartı ad, tarih ve kaynak bağlantısı');
ok(rv.includes('&lt;b&gt;'), 'yorum metni HTML olarak yorumlanmaz');
ok(rv.includes('5 üzerinden 4') && rv.includes('çeviri'), 'puan ve çeviri etiketi');
ok(!renderToString(createElement(InstagramBox, {})).includes('igrid'), 'Instagram paylaşımı yoksa ızgara yok');
const igh = renderToString(createElement(InstagramBox, { posts: [{ id: 'p1', url: 'https://www.instagram.com/p/abc/', img: 'p1', caption: 'Koyda Spirit', date: '2026-07-01' }] }));
ok(igh.includes('igrid') && igh.includes('/img/ig/p1.webp') && igh.includes('instagram.com/p/abc'), 'Instagram ızgarası');

console.log(`Birim testleri: ${passes} geçti, ${fails} başarısız`);
process.exit(fails ? 1 : 0);
