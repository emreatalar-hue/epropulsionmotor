import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogPost from '@/components/blog/BlogPost';
import { POSTS, POST_BY_SLUG, isLive, modifiedDate } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';
import { BASE_OG, OG_IMAGE, ORG_ID, breadcrumbLd, ld, pageTitle } from '@/lib/seo';

export const revalidate = 3600;
// Sunucuda (Node.js / Docker) gelecek tarihli yazılar tarihi gelince istek anında üretilir.
// Next.js bu ayarın sabit olmasını ister. Statik dışa aktarım (STATIC_EXPORT=1) yapacaksanız bunu false yapın;
// o kurulumda yalnızca derleme anında yayında olan yazılar üretilir, yenileri için yeniden derleyin.
export const dynamicParams = true;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.filter((p) => isLive(p)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = POST_BY_SLUG[slug];
  if (!p || !isLive(p)) return {};
  return {
    title: { absolute: pageTitle(p.seoTitle || p.title) },
    description: p.seoDesc || p.excerpt,
    alternates: { canonical: `/rehber/${p.slug}` },
    openGraph: { ...BASE_OG, type: 'article', title: p.title, description: p.excerpt, url: `/rehber/${p.slug}`, publishedTime: `${p.date}T09:00:00+03:00`, modifiedTime: `${modifiedDate(p)}T09:00:00+03:00` },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const p = POST_BY_SLUG[slug];
  if (!p || !isLive(p)) notFound();
  const postLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt,
    datePublished: `${p.date}T09:00:00+03:00`,
    dateModified: `${modifiedDate(p)}T09:00:00+03:00`,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    inLanguage: 'tr-TR',
    wordCount: p.words,
    articleSection: p.cat,
    mainEntityOfPage: `${SITE_URL}/rehber/${p.slug}`,
    ...(p.sources?.length && { citation: p.sources.map((s) => s.url) }),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(postLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(breadcrumbLd([['Ana sayfa', '/'], ['Rehber', '/rehber'], [p.title, `/rehber/${p.slug}`]]))} />
      <BlogPost post={p} />
    </>
  );
}
