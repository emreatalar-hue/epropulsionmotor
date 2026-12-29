// Ortak SEO yardımcıları: paylaşım görseli, JSON-LD
import type { PriceRow } from './pricing';
import type { Product } from './products';
import { EMAIL, IG_URL, PHONE_TEL, SITE_NAME, SITE_URL, STORE_CO } from './site';

export const OG_IMAGE = { url: '/img/og.jpg', width: 1200, height: 630, alt: 'ePropulsion elektrikli dıştan takma tekne motorları' };

/** Sayfa openGraph'ı layout'unkini tamamen değiştirdiği için ortak alanlar her sayfada tekrarlanır */
export const BASE_OG = { siteName: SITE_NAME, locale: 'tr_TR', images: [OG_IMAGE] };

/** JSON-LD'yi <script> içine güvenle yazar (</script> kaçışı) */
export const ld = (o: unknown) => ({ __html: JSON.stringify(o).replace(/</g, '\\u003c') });

export const ORG_ID = `${SITE_URL}/#org`;

export const ORG_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: SITE_NAME,
      legalName: STORE_CO,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      email: EMAIL,
      sameAs: [IG_URL],
      description: "ePropulsion elektrikli tekne motorlarının yetkili satış noktası (Türkiye distribütörü Erke Marine'nin yetkili bayisi).",
      contactPoint: [{ '@type': 'ContactPoint', telephone: PHONE_TEL, contactType: 'sales', areaServed: 'TR', availableLanguage: ['tr'] }],
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: SITE_NAME, url: SITE_URL, inLanguage: 'tr-TR', publisher: { '@id': ORG_ID } },
  ],
};

/** Arama sonucunda kesilmemesi için sınırlar; scripts/validate-content.mjs ve AUTOMATION.md ile aynı */
export const TITLE_MAX = 65;
export const DESC_MAX = 160;
/** Sayfa başlığı: site eki yalnız sığıyorsa eklenir */
export const pageTitle = (t: string) => (`${t} | ${SITE_NAME}`.length <= TITLE_MAX ? `${t} | ${SITE_NAME}` : t);

const DISTAN = 'Elektrikli Dıştan Takma Motor';
const TYPE: Record<string, string> = { kano: 'Elektrikli Kano ve SUP Motoru', tasinabilir: DISTAN, orta: DISTAN, yuksek: DISTAN, pod: 'Elektrikli Pod Sürücü' };
/** Kalıbın 65 karakteri aştığı ya da kendini tekrarladığı ürünlerde elle yazılan başlık */
const PRODUCT_TITLE: Record<string, string> = {
  'spirit-1-plus': 'ePropulsion Spirit 1.0 Plus Fiyatı – Elektrikli Tekne Motoru',
  vaquita: 'ePropulsion Vaquita Fiyatı – Elektrikli SUP ve Kano Motoru',
  'swimn-s1': 'ePropulsion Swimn S1 Fiyatı – Akülü Yüzme Tahtası',
};
/** Tamamı küçük harfli sözcükleri başlık düzenine çevirir ("taşıma çantası" → "Taşıma Çantası"); "eLite" gibi adlara dokunmaz */
const trTitle = (s: string) => s.replace(/(?<![\p{L}\p{N}])\p{Ll}+(?![\p{L}\p{N}])/gu, (w) => w[0].toLocaleUpperCase('tr') + w.slice(1));

export function productTitle(p: Product): string {
  const type = TYPE[p.catKey];
  return PRODUCT_TITLE[p.slug] || `ePropulsion ${trTitle(p.name)} Fiyatı${type ? ` – ${type}` : ''}`;
}

/** Ürün açıklaması: tanıtım + güncel fiyat + stok; sınırı aşarsa yalnız stok cümlesi kısalır */
export function productDesc(p: Product, row?: PriceRow): string {
  const base = `${p.tag}${row ? ` Güncel fiyat ${row[0]} (KDV dahil).` : ''}`;
  const ends = row?.[2]
    ? ["Stokta; Türkiye'ye aynı gün kargo.", 'Stokta; aynı gün kargo.', 'Stokta.']
    : ['Stok ve teslim süresi için WhatsApp’tan yazın.', 'Stok için WhatsApp’tan yazın.', 'Stok için bize yazın.'];
  return `${base} ${ends.find((e) => base.length + 1 + e.length <= DESC_MAX - 2) || ends[2]}`;
}

export function breadcrumbLd(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}
