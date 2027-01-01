// content/rehber/*.md → data/blog.json
// Biçim: üstte --- ile ayrılmış başlık bilgileri (title, slug, date, cat, excerpt, products; answer = kısa cevap; isteğe bağlı updated, seoTitle, seoDesc), altında sade markdown:
//   ## Başlık · ### Alt başlık · - madde · 1. sıralı madde · > ipucu kutusu · **kalın** · [bağlantı](/urun/spirit-2)
//   En sonda "## Kaynaklar" bölümü: her satır "- [Kaynak adı](https://...): neyi doğruladığı"
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'content/rehber');

function inline(s) {
  const out = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1] !== undefined) {
      // **[başlık](adres): ...** → bağlantı + kalın metin
      const lk = m[1].match(/^\[(.+?)\]\((.+?)\)(.*)$/);
      if (lk) { out.push({ a: lk[1], h: lk[2] }); if (lk[3].trim()) out.push({ b: lk[3] }); }
      else out.push({ b: m[1] });
    }
    else out.push({ a: m[2], h: m[3] });
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

function parse(file) {
  const raw = readFileSync(join(DIR, file), 'utf8').replace(/\r/g, '');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: başlık bilgisi yok`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  for (const k of ['title', 'slug', 'date', 'cat', 'excerpt']) if (!meta[k]) throw new Error(`${file}: ${k} eksik`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file}: tarih YYYY-AA-GG olmalı`);
  if (meta.updated && !/^\d{4}-\d{2}-\d{2}$/.test(meta.updated)) throw new Error(`${file}: updated YYYY-AA-GG olmalı`);
  const [body, src = ''] = m[2].split(/^## Kaynaklar\s*$/m);
  const sources = src.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const s = l.match(/^- \[(.+?)\]\((https:\/\/\S+)\)(?::\s*(.+))?$/);
    if (!s) throw new Error(`${file}: Kaynaklar satırı "- [Ad](https://...): açıklama" biçiminde olmalı → ${l}`);
    return { name: s[1], url: s[2], ...(s[3] && { note: s[3] }) };
  });
  const blocks = [];
  let para = [];
  const flush = () => { if (para.length) { blocks.push({ t: 'p', c: inline(para.join(' ')) }); para = []; } };
  for (const line of body.split('\n')) {
    const l = line.trim();
    if (!l) { flush(); continue; }
    let x;
    if ((x = l.match(/^###\s+(.*)/))) { flush(); blocks.push({ t: 'h3', c: inline(x[1]) }); }
    else if ((x = l.match(/^##\s+(.*)/))) { flush(); blocks.push({ t: 'h2', c: inline(x[1]) }); }
    else if ((x = l.match(/^[-*]\s+(.*)/))) { flush(); const last = blocks.at(-1); if (last?.t === 'ul') last.i.push(inline(x[1])); else blocks.push({ t: 'ul', i: [inline(x[1])] }); }
    else if ((x = l.match(/^\d+\.\s+(.*)/))) { flush(); const last = blocks.at(-1); if (last?.t === 'ol') last.i.push(inline(x[1])); else blocks.push({ t: 'ol', i: [inline(x[1])] }); }
    else if ((x = l.match(/^>\s?(.*)/))) { flush(); const last = blocks.at(-1); if (last?.t === 'tip') last.c.push(' ', ...inline(x[1])); else blocks.push({ t: 'tip', c: inline(x[1]) }); }
    else para.push(l);
  }
  flush();
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug: meta.slug, title: meta.title, date: meta.date, ...(meta.updated > meta.date && { updated: meta.updated }), cat: meta.cat, excerpt: meta.excerpt, ...(meta.answer && { answer: meta.answer }),
    ...(meta.seoTitle && { seoTitle: meta.seoTitle }), ...(meta.seoDesc && { seoDesc: meta.seoDesc }),
    products: (meta.products || '').split(',').map((s) => s.trim()).filter(Boolean),
    read: Math.max(2, Math.round(words / 180)), words, blocks, ...(sources.length && { sources }),
  };
}

const posts = readdirSync(DIR).filter((f) => f.endsWith('.md')).sort().map(parse);
const slugs = new Set();
for (const p of posts) { if (slugs.has(p.slug)) throw new Error(`tekrarlanan slug: ${p.slug}`); slugs.add(p.slug); }
posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
writeFileSync(join(ROOT, 'data/blog.json'), JSON.stringify(posts) + '\n');
console.log(`${posts.length} yazı → data/blog.json (${posts.reduce((s, p) => s + p.words, 0)} kelime)`);
