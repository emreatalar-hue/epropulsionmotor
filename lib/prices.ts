// Sunucu tarafı: mağazanın Google Merchant XML'inden ePropulsion fiyat ve stoklarını okur.
// Next.js bu isteği 30 dakika önbellekler (ISR). XML okunamazsa data/prices.json kullanılır.
import fallback from '@/data/prices.json';
import { PRICE_FEED } from './site';
import { toRow, type PriceData, type PriceMap } from './pricing';

export const PRICE_REVALIDATE = 1800;

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<g:${name}>([\\s\\S]*?)</g:${name}>`));
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
}

export function parseFeed(xml: string): PriceMap {
  const items: PriceMap = {};
  const blocks = xml.match(/<(entry|item)\b[^>]*>[\s\S]*?<\/\1>/g) || [];
  for (const b of blocks) {
    if (!/propulsion/i.test(tag(b, 'brand') + ' ' + tag(b, 'title'))) continue;
    const id = tag(b, 'id');
    if (!id) continue;
    const price = tag(b, 'price').replace('TRY', '').trim();
    const sale = tag(b, 'sale_price').replace('TRY', '').trim();
    const row = toRow(price, sale, /^in[ _]stock$/i.test(tag(b, 'availability')));
    if (!row[0]) continue; // fiyatı okunamayan kayıt yedek veriyi bozmasın
    items[id] = row;
  }
  return items;
}

export function fallbackPrices(): PriceData {
  const f = fallback as unknown as { updated: string; items: Record<string, [string, string, number]> };
  const items: PriceMap = {};
  for (const [id, [p, s, a]] of Object.entries(f.items)) items[id] = toRow(p, s, a);
  return { updated: f.updated, items };
}

// Mağaza XML'i 2 MB'tan büyük olduğu için Next.js veri önbelleğine girmez; her sayfa yeniden indirir ve bazıları zaman aşımına
// düşerek yedek fiyatları gösterir. Çözüm: ayrıştırılmış (küçük) fiyat listesini süreç belleğinde 30 dk tutmak, aynı anda tek
// indirme yapmak ve indirme başarısız olursa son başarılı canlı fiyatları kullanmak.
let mem: { at: number; data: PriceData } | null = null;
let inflight: Promise<PriceData | null> | null = null;

async function fetchLive(base: PriceData): Promise<PriceData | null> {
  try {
    const res = await fetch(PRICE_FEED, { next: { revalidate: PRICE_REVALIDATE }, signal: AbortSignal.timeout(15000) } as RequestInit);
    if (!res.ok) return null;
    const items = parseFeed(await res.text());
    if (!Object.keys(items).length) return null;
    // canlı listede olmayan ürünler yedekten gelir ama "stokta" görünmez
    const stale: PriceMap = {};
    for (const [id, r] of Object.entries(base.items)) if (!items[id]) stale[id] = [r[0], r[1], 0];
    return { updated: new Date().toISOString(), items: { ...stale, ...items } };
  } catch {
    return null;
  }
}

export async function getPrices(): Promise<PriceData> {
  const base = fallbackPrices();
  if (mem && Date.now() - mem.at < PRICE_REVALIDATE * 1000) return mem.data;
  if (!inflight) {
    inflight = fetchLive(base).then((d) => {
      if (d) mem = { at: Date.now(), data: d };
      else console.warn('[fiyat] mağaza XML okunamadı; ' + (mem ? 'son canlı fiyatlar' : 'yedek fiyatlar (data/prices.json)') + ' kullanılıyor');
      return d;
    }).finally(() => { inflight = null; });
  }
  const d = await inflight;
  return d ?? mem?.data ?? base;
}
