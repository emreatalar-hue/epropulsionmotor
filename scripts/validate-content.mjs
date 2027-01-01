// İçerik denetimi (bağımlılıksız): otomatik görevler her değişiklikten sonra çalıştırır.
// Kullanım: node scripts/validate-content.mjs   → hata varsa çıkış kodu 1
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const errs = [];
const bad = (m) => errs.push(m);

execFileSync('node', [join(ROOT, 'scripts/build-blog.mjs')], { stdio: 'inherit' });
const products = J('data/products.json');
const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
const blog = J('data/blog.json');
const reviews = J('data/reviews.json');
const ig = J('data/instagram.json');
const img = (n) => existsSync(join(ROOT, 'public/img', n + '.webp'));
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const today = new Date().toISOString().slice(0, 10);
const trToday = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

// ürünler: galeri ve videolar
for (const p of products) {
  if (!img(p.img)) bad(`${p.slug}: ana görsel yok (${p.img})`);
  if (p.gallery && p.gallery[0] !== p.img) bad(`${p.slug}: galerinin ilki ana görsel olmalı`);
  for (const g of p.gallery || []) if (!img(g)) bad(`${p.slug}: galeri görseli yok (${g})`);
  if (new Set(p.gallery || []).size !== (p.gallery || []).length) bad(`${p.slug}: galeride tekrar`);
  const vids = new Set();
  for (const v of p.videos) {
    if (!/^[\w-]{11}$/.test(v.id)) bad(`${p.slug}: geçersiz YouTube kimliği ${v.id}`);
    if (vids.has(v.id)) bad(`${p.slug}: aynı video iki kez ${v.id}`);
    vids.add(v.id);
  }
}

// rehber
const slugs = new Set();
const titles = new Set();
for (const b of blog) {
  if (slugs.has(b.slug)) bad(`rehber: tekrar eden slug ${b.slug}`);
  if (titles.has(b.title)) bad(`rehber: tekrar eden başlık ${b.title}`);
  slugs.add(b.slug); titles.add(b.title);
  if (!iso(b.date)) bad(`${b.slug}: tarih`);
  // arama sonucunda kesilmesin: sınırlar lib/seo.ts TITLE_MAX / DESC_MAX ile aynı
  const st = b.seoTitle || b.title, sd = b.seoDesc || b.excerpt;
  if (st.length > 65) bad(`${b.slug}: arama başlığı ${st.length} karakter (en çok 65); title'ı kısaltın ya da seoTitle ekleyin`);
  if (sd.length > 160) bad(`${b.slug}: arama açıklaması ${sd.length} karakter (en çok 160); excerpt'i kısaltın ya da seoDesc ekleyin`);
  if (b.words < 200) bad(`${b.slug}: 200 kelimeden kısa`);
  // kısa cevap ve kaynaklar (AUTOMATION.md bölüm 1)
  const aw = (b.answer || '').split(/\s+/).filter(Boolean).length;
  if (aw < 40 || aw > 60) bad(`${b.slug}: answer (Kısa cevap) 40–60 kelime olmalı (${aw})`);
  if (!b.sources?.length) bad(`${b.slug}: yazının sonunda "## Kaynaklar" bölümü ve en az bir kaynak olmalı`);
  for (const s of b.sources || []) if (/epropulsionmotor\.com|atalarmakina\.com|torqeedo/i.test(s.url)) bad(`${b.slug}: kaynak üretici ya da resmî kurum olmalı (${s.url})`);
  if (b.updated && (!iso(b.updated) || b.updated > trToday)) bad(`${b.slug}: updated tarihi`);
  for (const s of b.products) if (!bySlug[s]) bad(`${b.slug}: bilinmeyen ürün ${s}`);
}
const known = new Set(['/', '/teklif', '/rehber', '/hakkimizda', '/iletisim', '/gizlilik', '/cerez-politikasi']);
const linkOk = (h) => { const p = h.split('#')[0]; return /^https:\/\//.test(h) || known.has(p) || (p.startsWith('/urun/') && bySlug[p.slice(6)]) || (p.startsWith('/rehber/') && slugs.has(p.slice(8))); };
for (const b of blog) {
  const links = [];
  const walk = (c) => (c || []).forEach((x) => { if (x && typeof x === 'object' && x.h) links.push(x.h); });
  for (const bl of b.blocks) { walk(bl.c); (bl.i || []).forEach(walk); }
  for (const l of links) if (!linkOk(l)) bad(`${b.slug}: kırık bağlantı ${l}`);
}

// yorumlar
const rids = new Set();
for (const r of reviews) {
  const k = `yorum ${r.id}`;
  if (!r.id || rids.has(r.id)) bad(`${k}: id boş ya da tekrar`); rids.add(r.id);
  if (!Array.isArray(r.products) || !r.products.length || r.products.some((s) => !bySlug[s])) bad(`${k}: ürün slug`);
  if (!r.name || !r.text || !r.source) bad(`${k}: ad, metin ve kaynak zorunlu`);
  if (!/^https:\/\//.test(r.url || '')) bad(`${k}: kaynak adresi (https) zorunlu`);
  if (!iso(r.date) || r.date > today) bad(`${k}: tarih`);
  if (r.text.split(/\s+/).length > 45) bad(`${k}: alıntı 45 kelimeyi geçmesin`);
  if (r.rating !== undefined && !(r.rating >= 1 && r.rating <= 5)) bad(`${k}: puan 1–5`);
}

// instagram
const iids = new Set();
for (const x of ig) {
  if (!x.id || iids.has(x.id)) bad(`instagram ${x.id}: id`); iids.add(x.id);
  if (!/^https:\/\/www\.instagram\.com\/(p|reel)\//.test(x.url || '')) bad(`instagram ${x.id}: adres`);
  if (!img('ig/' + x.img)) bad(`instagram ${x.id}: görsel public/img/ig/${x.img}.webp yok`);
  if (!iso(x.date)) bad(`instagram ${x.id}: tarih`);
  for (const s of x.products || []) if (!bySlug[s]) bad(`instagram ${x.id}: ürün ${s}`);
}

// benzin fiyatı (tasarruf hesabı)
const fuel = J('data/fuel.json');
if (!(typeof fuel.price === 'number' && fuel.price >= 20 && fuel.price <= 300)) bad('fuel.json: price 20–300 TL arası sayı olmalı');
if (!iso(fuel.checked) || fuel.checked > today) bad('fuel.json: checked tarihi');
if (!/^https:\/\//.test(fuel.source || '')) bad('fuel.json: kaynak adresi');

if (errs.length) { console.error('✗ ' + errs.join('\n✗ ')); process.exit(1); }
console.log(`İçerik denetimi geçti: ${products.length} ürün, ${blog.length} yazı, ${reviews.length} yorum, ${ig.length} Instagram paylaşımı`);
