// Test edilen sayfalar: hem sunucu render (ssr.tsx) hem tarayıcı hydrate (client.tsx) bunu kullanır
import type { ReactElement } from 'react';
import SiteShell from '@/components/SiteShell';
import HomeView from '@/components/home/HomeView';
import ProductView from '@/components/product/ProductView';
import DocPage from '@/components/DocPage';
import { AboutContent, ContactContent, CookieContent, NotFoundContent, PrivacyContent } from '@/components/legal';
import { buildHomeData } from '@/lib/home';
import { PRODUCTS, getProduct } from '@/lib/products';
import { fallbackPrices } from '@/lib/prices';
import BlogIndex from '@/components/blog/BlogIndex';
import BlogPost from '@/components/blog/BlogPost';
import QuotePage from '@/components/quote/QuotePage';
import { POST_BY_SLUG, livePosts } from '@/lib/blog';

export const ROUTES: string[] = ['/', '/hakkimizda', '/iletisim', '/gizlilik', '/cerez-politikasi', '/404', '/rehber', '/teklif',
  ...PRODUCTS.map((p) => `/urun/${p.slug}`), ...livePosts().map((p) => `/rehber/${p.slug}`)];

export function appFor(route: string): ReactElement {
  const prices = fallbackPrices();
  let page: ReactElement;
  if (route === '/') page = <HomeView data={buildHomeData(prices)} />;
  else if (route.startsWith('/urun/')) page = <ProductView p={getProduct(route.slice(6))!} prices={prices} />;
  else if (route === '/rehber') page = <BlogIndex />;
  else if (route.startsWith('/rehber/')) page = <BlogPost post={POST_BY_SLUG[route.slice(8)]} />;
  else if (route === '/teklif') page = <QuotePage />;
  else if (route === '/hakkimizda') page = <DocPage><AboutContent /></DocPage>;
  else if (route === '/iletisim') page = <DocPage><ContactContent /></DocPage>;
  else if (route === '/gizlilik') page = <DocPage><PrivacyContent /></DocPage>;
  else if (route === '/cerez-politikasi') page = <DocPage><CookieContent /></DocPage>;
  else page = <DocPage><NotFoundContent /></DocPage>;
  return <SiteShell>{page}</SiteShell>;
}
