import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import { PHONE, WHATSAPP } from '@/lib/site';
import DocPage from '@/components/DocPage';
import { ContactContent } from '@/components/legal';

export const metadata: Metadata = {
  title: 'İletişim',
  description: `ePropulsion elektrikli tekne motorlarında model seçimi, stok, fiyat ve servis için bize ulaşın: WhatsApp ${WHATSAPP}, telefon ${PHONE}.`,
  alternates: { canonical: '/iletisim' },
  openGraph: { ...BASE_OG, type: 'website', url: '/iletisim', title: 'İletişim – ePropulsion Motor' },
};

export default function ContactPage() {
  return <DocPage><ContactContent /></DocPage>;
}
