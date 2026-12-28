import type { ReactNode } from 'react';
import TopBar from './TopBar';
import Footer from './Footer';
import CookieBanner from './CookieBanner';
import FloatingButtons from './FloatingButtons';
import AsistanLauncher from './asistan/AsistanLauncher';

/** Tüm sayfaları saran ortak parçalar (layout.tsx ve testler kullanır) */
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">İçeriğe geç</a>
      <CookieBanner />
      <TopBar />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <FloatingButtons />
      <AsistanLauncher />
    </>
  );
}
