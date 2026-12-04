import raw from '@/data/products.json';

export type Pair = [string, string];
export interface Variant { label: string; path: string; pid: string }
export interface Product {
  id: string;
  slug: string;
  cat: string;
  catKey: CategoryKey;
  name: string;
  img: string;
  /** Ürün sayfası galerisi (ilk görsel = ana görsel). '-foto' ile bitenler kullanım fotoğrafıdır. */
  gallery?: string[];
  photo?: string;
  new?: boolean;
  tag: string;
  intro: string[];
  keys: Pair[];
  feats: Pair[];
  specs: Pair[];
  perf?: { cond: string; rows: [string, string, string, string][] };
  note?: string;
  variants: Variant[];
  d: number;
  rel: string[];
  vlabel?: string;
  faq: { q: string; a: string }[];
  videos: { id: string; title: string }[];
}

export type CategoryKey = 'kano' | 'tasinabilir' | 'orta' | 'pod' | 'yuksek' | 'aksesuar';
export const CATEGORIES: [CategoryKey | 'all', string][] = [
  ['all', 'Tümü'],
  ['kano', 'Kano, SUP & yüzme'],
  ['tasinabilir', 'Taşınabilir 1–2 kW'],
  ['orta', 'Orta güç'],
  ['pod', 'Pod sürücü'],
  ['yuksek', 'X-Serisi'],
  ['aksesuar', 'Batarya & aksesuar'],
];

export const PRODUCTS = raw as unknown as Product[];
export const BY_SLUG: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));
export const BY_ID: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(slug: string): Product | undefined {
  return BY_SLUG[slug];
}
