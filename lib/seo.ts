// Ortak SEO yardımcıları: paylaşım görseli, JSON-LD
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

export function breadcrumbLd(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}
