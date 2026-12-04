import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Montserrat } from 'next/font/google';
import SiteShell from '@/components/SiteShell';
import { KARGO, SITE_NAME, SITE_URL } from '@/lib/site';
import { BASE_OG, ORG_LD, ld } from '@/lib/seo';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-montserrat',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Elektrikli Tekne Motorları`, template: `%s | ${SITE_NAME}` },
  description: `ePropulsion elektrikli dıştan takma tekne motorları, bataryalar ve aksesuarlar. ${KARGO}.`,
  openGraph: { type: 'website', ...BASE_OG },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#005dac', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={montserrat.variable}>
      <body className="tb">
        <script type="application/ld+json" dangerouslySetInnerHTML={ld(ORG_LD)} />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
