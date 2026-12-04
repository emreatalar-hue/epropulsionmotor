// Ana sayfa verisini ürün ve fiyat verisinden hazırlar (sunucu ve test ortak kullanır)
import home from '@/data/home.json';
import { PRODUCTS } from './products';
import { pickVariant, type PriceData } from './pricing';
import { storeUrl } from './site';
import type { HomeData } from '@/components/home/HomeView';

export function buildHomeData(prices: PriceData): HomeData {
  const h = home as unknown as {
    O: HomeData['options']; PR: HomeData['presets']; C: string[][]; SH: HomeData['shaft']; F: [string, string][];
  };
  const pickerProducts: HomeData['pickerProducts'] = {};
  for (const p of PRODUCTS) {
    const v = p.variants[pickVariant(p, prices.items)];
    pickerProducts[p.id] = { slug: p.slug, img: p.img, buy: v?.path ? storeUrl(v.path) : '' };
  }
  const grid: HomeData['grid'] = PRODUCTS.map((p) => ({
    id: p.id, slug: p.slug, catKey: p.catKey, name: p.name, isNew: !!p.new, sub: p.tag, img: p.img,
    keys: p.keys, pids: p.variants.map((v) => v.pid), d: pickVariant(p, prices.items),
  }));
  return {
    options: h.O, pickerProducts, grid, prices: prices.items, presets: h.PR, compare: h.C, shaft: h.SH, faq: h.F,
  };
}
