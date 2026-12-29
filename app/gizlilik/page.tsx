import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import DocPage from '@/components/DocPage';
import { PrivacyContent } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Gizlilik',
  description: 'epropulsionmotor.com gizlilik ve KVKK aydınlatma metni: hangi kişisel verilerin hangi amaçla işlendiği, aktarım, saklama süreleri ve haklarınız.',
  alternates: { canonical: '/gizlilik' },
  openGraph: { ...BASE_OG, type: 'website', url: '/gizlilik', title: 'Gizlilik' },
};

export default function PrivacyPage() {
  return <DocPage><PrivacyContent /></DocPage>;
}
