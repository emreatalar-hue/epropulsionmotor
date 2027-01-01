import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Nav from '../Nav';
import QuoteButton from '../quote/QuoteButton';
import { liveBlocks, relatedPosts, trDate, type Block, type Inline, type Post } from '@/lib/blog';
import { BY_SLUG } from '@/lib/products';
import { productUrl, WA_GENERAL } from '@/lib/site';

function Rich({ c }: { c?: Inline[] }) {
  return (
    <>
      {(c || []).map((x, i) => {
        if (typeof x === 'string') return x;
        if ('b' in x) return <strong key={i}>{x.b}</strong>;
        const ext = /^https?:/.test(x.h);
        return ext
          ? <a key={i} href={x.h} target="_blank" rel="noopener">{x.a}</a>
          : <Link key={i} href={x.h}>{x.a}</Link>;
      })}
    </>
  );
}

function Body({ blocks }: { blocks: Block[] }) {
  const out: ReactNode[] = [];
  blocks.forEach((b, i) => {
    if (b.t === 'h2') out.push(<h2 key={i}><Rich c={b.c} /></h2>);
    else if (b.t === 'h3') out.push(<h3 key={i}><Rich c={b.c} /></h3>);
    else if (b.t === 'p') out.push(<p key={i}><Rich c={b.c} /></p>);
    else if (b.t === 'tip') out.push(<aside key={i} className="btip"><Rich c={b.c} /></aside>);
    else {
      const L = b.t === 'ol' ? 'ol' : 'ul';
      out.push(<L key={i}>{(b.i || []).map((it, k) => <li key={k}><Rich c={it} /></li>)}</L>);
    }
  });
  return <>{out}</>;
}

export default function BlogPost({ post, now = Date.now() }: { post: Post; now?: number }) {
  const prods = post.products.map((s) => BY_SLUG[s]).filter(Boolean);
  const rel = relatedPosts(post, 3, now);
  return (
    <div className="pg">
      <Nav solid />
      <article className="band post">
        <div className="wrap pw">
          <nav className="crumb" aria-label="Sayfa konumu"><Link href="/">Ana sayfa</Link> / <Link href="/rehber">Rehber</Link> / <span aria-current="page">{post.cat}</span></nav>
          <span className="k">{post.cat}</span>
          <h1>{post.title}</h1>
          <div className="bmeta">
            Yayın: <time dateTime={post.date}>{trDate(post.date)}</time>
            {post.updated && <> · Güncelleme: <time dateTime={post.updated}>{trDate(post.updated)}</time></>}
            {' '}· {post.read} dk okuma
          </div>
          <p className="blead">{post.excerpt}</p>
          <div className="pbody">
            {post.answer && <aside className="btip" aria-label="Kısa cevap"><strong>Kısa cevap:</strong> {post.answer}</aside>}
            <Body blocks={liveBlocks(post.blocks, now)} />
            {!!post.sources?.length && (
              <section aria-labelledby="kaynaklar">
                <h2 id="kaynaklar">Kaynaklar</h2>
                <ul>
                  {post.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener">{s.name}</a>{s.note && `: ${s.note}`}</li>)}
                </ul>
              </section>
            )}
          </div>

          <div className="bcta">
            <div>
              <strong>Teknenize uygun motoru birlikte seçelim</strong>
              <p>Tekne tipini, boyunu ve kullanımınızı yazın; uygun model, şaft boyu ve batarya için teklif gönderelim.</p>
            </div>
            <div className="bcta-b">
              <QuoteButton className="btn p">Teklif al</QuoteButton>
              <a className="btn o" href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">WhatsApp</a>
            </div>
          </div>

          {prods.length > 0 && (
            <section className="bprod">
              <h2>Yazıda geçen ürünler</h2>
              <div className="bprod-g">
                {prods.map((p) => (
                  <Link key={p.slug} href={productUrl(p.slug)} className="bpc">
                    <Image src={`/img/${p.img}.webp`} alt={`ePropulsion ${p.name}`} width={160} height={160} />
                    <span><strong>{p.name}</strong><small>{p.tag}</small></span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
      {rel.length > 0 && (
        <section className="band soft">
          <div className="wrap">
            <h2 className="center">Diğer rehberler</h2>
            <div className="bgrid">
              {rel.map((p) => (
                <article key={p.slug} className="bcard">
                  <span className="k">{p.cat}</span>
                  <h3><Link href={`/rehber/${p.slug}`}>{p.title}</Link></h3>
                  <p>{p.excerpt}</p>
                  <div className="bmeta"><time dateTime={p.date}>{trDate(p.date)}</time> · {p.read} dk okuma</div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
