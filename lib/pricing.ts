// Tarayıcıda ve sunucuda çalışan fiyat yardımcıları
import type { Product } from './products';
import { SHOW_OLD_PRICE } from './site';

/** [güncel fiyat, eski (üstü çizili) fiyat, stok 1/0] — biçimlendirilmiş */
export type PriceRow = [string, string, number];
export type PriceMap = Record<string, PriceRow>;
export interface PriceData { updated: string; items: PriceMap }

export function formatTL(value: string | number): string {
  const n = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^\d.]/g, ''));
  if (!isFinite(n)) return '';
  const [int, dec] = n.toFixed(2).split('.');
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec + ' TL';
}

/** XML'deki ham değerleri (price, sale_price, stok) biçimlendirilmiş satıra çevirir */
export function toRow(price: string, sale: string, inStock: number | boolean): PriceRow {
  const s = (sale || '').trim();
  const n = (x: string) => parseFloat(x.replace(/[^\d.]/g, ''));
  // Mağaza verisinde hatalı liste fiyatı olursa (%50'den büyük indirim) eski fiyat gösterilmez
  const st = inStock ? 1 : 0;
  const ok = (x: string) => isFinite(n(x)) && n(x) > 0;
  if (!ok(price) && ok(s)) return [formatTL(s), '', st];
  if (s && !ok(s)) return [ok(price) ? formatTL(price) : '', '', st];
  const plausible = s && n(s) < n(price) && n(s) >= n(price) * 0.5;
  if (s && !plausible) return [formatTL(n(s) > n(price) ? price : s), '', st];
  return s ? [formatTL(s), SHOW_OLD_PRICE ? formatTL(price) : '', st] : [formatTL(price), '', st];
}

/** Varsayılan varyant stokta değilse stokta olan ilk varyantı seçer */
export function pickVariant(p: Product, prices: PriceMap): number {
  const d = p.d ?? 0;
  const row = prices[p.variants[d]?.pid];
  if (row && row[2]) return d;
  const i = p.variants.findIndex((v) => prices[v.pid]?.[2]);
  return i >= 0 ? i : d;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric' });
}
