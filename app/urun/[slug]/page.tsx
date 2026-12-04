import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductView from '@/components/product/ProductView';
import { PRODUCTS, getProduct } from '@/lib/products';
import { getPrices } from '@/lib/prices';
import { pickVariant } from '@/lib/pricing';
import { KARGO, SITE_URL, storeUrl } from '@/lib/site';
import { BASE_OG, ORG_ID, breadcrumbLd, ld } from '@/lib/seo';

const TYPE: Record<string, string> = {
  kano: 'Elektrikli Kano ve SUP Motoru',
  tasinabilir: 'Elektrikli Dıştan Takma Motor',
  orta: 'Elektrikli Dıştan Takma Motor',
  yuksek: 'Elektrikli Dıştan Takma Motor',
  pod: 'Elektrikli Pod Sürücü',
};

export const revalidate = 1800;
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const prices = await getPrices();
  const row = prices.items[p.variants[pickVariant(p, prices.items)].pid];
  const type = TYPE[p.catKey];
  const title = `ePropulsion ${p.name} Fiyatı${type ? ` – ${type}` : ''}`;
  const desc = `${p.tag}${row ? ` Güncel fiyat ${row[0]} (KDV dahil).` : ''} ${row?.[2] ? `Stokta; ${KARGO.toLowerCase()}.` : 'Stok ve teslim süresi için WhatsApp’tan yazın.'}`;
  return {
    title: { absolute: `${title} | ePropulsion Motor` },
    description: desc,
    alternates: { canonical: `/urun/${p.slug}` },
    openGraph: { ...BASE_OG, type: 'website', title, description: p.tag, url: `/urun/${p.slug}`, images: [{ url: `/img/${p.img}.webp`, width: 1000, height: 1000, alt: `ePropulsion ${p.name}` }, BASE_OG.images[0]] },
    twitter: { card: 'summary' },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const prices = await getPrices();
  const v = p.variants[pickVariant(p, prices.items)];
  const row = prices.items[v.pid];
  const num = (s: string) => s.replace(/[^\d,]/g, '').replace(',', '.');

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `ePropulsion ${p.name}`,
    brand: { '@type': 'Brand', name: 'ePropulsion' },
    description: p.tag,
    sku: v.pid,
    category: p.cat,
    image: (p.gallery || [p.img]).map((g) => `${SITE_URL}/img/${g}.webp`),
    url: `${SITE_URL}/urun/${p.slug}`,
    ...(row && {
      offers: {
        '@type': 'Offer',
        url: storeUrl(v.path),
        priceCurrency: 'TRY',
        price: num(row[0]),
        availability: row[2] ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': ORG_ID },
      },
    }),
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(productLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(faqLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(breadcrumbLd([['Ana sayfa', '/'], [p.cat, '/#urunler'], [p.name, `/urun/${p.slug}`]]))} />
      <ProductView p={p} prices={prices} />
    </>
  );
}
