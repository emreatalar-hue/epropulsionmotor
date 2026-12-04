import type { Metadata } from 'next';
import HomeView from '@/components/home/HomeView';
import { buildHomeData } from '@/lib/home';
import { getPrices } from '@/lib/prices';
import { KARGO, SITE_NAME } from '@/lib/site';
import { BASE_OG } from '@/lib/seo';

// Fiyatlar mağaza XML'inden 30 dakikada bir yenilenir
export const revalidate = 1800;

export const metadata: Metadata = {
  title: { absolute: 'ePropulsion Elektrikli Dıştan Takma Tekne Motorları – Fiyat ve Stok | ePropulsion Motor' },
  description: `ePropulsion elektrikli dıştan takma tekne motorları: eLite, Spirit 1, Spirit 2, Navy ve X-Serisi. Güncel fiyat ve stok. ${KARGO}.`,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', ...BASE_OG, url: '/', title: `${SITE_NAME} — elektrikli dıştan takma tekne motorları` },
};

export default async function HomePage() {
  const prices = await getPrices();
  return <HomeView data={buildHomeData(prices)} />;
}
