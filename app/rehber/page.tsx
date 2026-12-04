import type { Metadata } from 'next';
import { BASE_OG } from '@/lib/seo';
import BlogIndex from '@/components/blog/BlogIndex';

// Gelecek tarihli yazılar, tarihi gelince saatlik yenilemeyle listeye girer
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Rehber: elektrikli tekne motorları',
  description: 'Elektrikli dıştan takma motor seçimi, batarya ve menzil, bakım, maliyet ve seyir üzerine Türkçe rehber yazıları.',
  alternates: { canonical: '/rehber' },
  openGraph: { ...BASE_OG, type: 'website', url: '/rehber', title: 'Rehber: elektrikli tekne motorları' },
};

export default function BlogPage() {
  return <BlogIndex />;
}
