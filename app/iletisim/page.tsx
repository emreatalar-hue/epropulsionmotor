import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import DocPage from '@/components/DocPage';
import { ContactContent } from '@/components/legal';

export const metadata: Metadata = {
  title: 'İletişim',
  description: 'ePropulsion motorlar hakkında bilgi, sipariş ve servis için iletişim.',
  alternates: { canonical: '/iletisim' },
  openGraph: { ...BASE_OG, type: 'website', url: '/iletisim', title: 'İletişim – ePropulsion Motor' },
};

export default function ContactPage() {
  return <DocPage><ContactContent /></DocPage>;
}
