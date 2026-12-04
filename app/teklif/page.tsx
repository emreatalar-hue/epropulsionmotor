import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import QuotePage from '@/components/quote/QuotePage';

export const metadata: Metadata = {
  title: 'Teklif al',
  description: 'Teknenize uygun ePropulsion elektrikli motor, şaft boyu ve batarya için ücretsiz teklif ve danışma.',
  alternates: { canonical: '/teklif' },
  openGraph: { ...BASE_OG, type: 'website', url: '/teklif', title: 'Teklif al – ePropulsion elektrikli motor' },
};

export default function Page() {
  return <QuotePage />;
}
