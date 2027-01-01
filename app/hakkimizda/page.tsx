import type { Metadata } from 'next';
import { BASE_OG, ORG_ID, ld } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import DocPage from '@/components/DocPage';
import { AboutContent } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Hakkımızda',
  description: 'epropulsionmotor.com’u kim işletiyor, ePropulsion motorlar nereden satılıyor, servis nasıl yürüyor? İşletici firma, yetkili bayilik ve iletişim bilgileri.',
  alternates: { canonical: '/hakkimizda' },
  openGraph: { ...BASE_OG, type: 'website', url: '/hakkimizda', title: 'Hakkımızda – ePropulsion Motor' },
};

const aboutLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  '@id': `${SITE_URL}/hakkimizda#sayfa`,
  url: `${SITE_URL}/hakkimizda`,
  name: 'Hakkımızda',
  inLanguage: 'tr-TR',
  isPartOf: { '@id': `${SITE_URL}/#site` },
  about: { '@id': ORG_ID },
  mainEntity: { '@id': ORG_ID },
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(aboutLd)} />
      <DocPage><AboutContent /></DocPage>
    </>
  );
}
