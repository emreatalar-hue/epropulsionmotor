import Nav from '../Nav';
import BlogList from './BlogList';
import Crumbs from '../Crumbs';
import QuoteButton from '../quote/QuoteButton';
import { BLOG_CATS, livePosts, trDate } from '@/lib/blog';

export default function BlogIndex({ now = Date.now() }: { now?: number }) {
  const posts = livePosts(now).map((p) => ({
    slug: p.slug, title: p.title, date: p.date, dateText: trDate(p.date), cat: p.cat, excerpt: p.excerpt, read: p.read,
  }));
  return (
    <div className="pg">
      <Nav solid />
      <section className="band soft bhead">
        <div className="wrap">
          <Crumbs name="Rehber" path="/rehber" />
          <span className="k">Rehber</span>
          <h1>Elektrikli tekne motorları rehberi</h1>
          <p className="lead">Motor seçimi, batarya ve menzil, bakım, maliyet ve seyir üzerine Türkçe yazılar. Sorunuz yazılarda yoksa bize yazın; teknenize göre teklif hazırlayalım.</p>
          <QuoteButton className="btn p">Teknem için teklif al</QuoteButton>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <BlogList posts={posts} cats={[...BLOG_CATS]} />
        </div>
      </section>
    </div>
  );
}
