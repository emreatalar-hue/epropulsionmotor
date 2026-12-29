import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import DocPage from '@/components/DocPage';
import { CookieContent } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
  description: 'epropulsionmotor.com çerez politikası: zorunlu kayıtlar, YouTube videoları ve onayınıza bağlı analitik çerezler; tercihinizi nasıl değiştireceğiniz.',
  alternates: { canonical: '/cerez-politikasi' },
  openGraph: { ...BASE_OG, type: 'website', url: '/cerez-politikasi', title: 'Çerez Politikası' },
};

export default function CookiePolicyPage() {
  return <DocPage><CookieContent /></DocPage>;
}
