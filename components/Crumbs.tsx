import Link from 'next/link';
import { breadcrumbLd, ld } from '@/lib/seo';

/** "Ana sayfa / Sayfa" konum satırı ve BreadcrumbList verisi (rehber, teklif, iletişim, hakkımızda, yasal sayfalar) */
export default function Crumbs({ name, path }: { name: string; path: string }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(breadcrumbLd([['Ana sayfa', '/'], [name, path]]))} />
      <nav className="crumb" aria-label="Sayfa konumu"><Link href="/">Ana sayfa</Link> / <span aria-current="page">{name}</span></nav>
    </>
  );
}
