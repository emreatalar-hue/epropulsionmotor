// Ürün sayfası görünümü: veriler sunucuda hazırlanır (app/urun/[slug]/page.tsx)
import Image from 'next/image';
import Link from 'next/link';
import Nav from '../Nav';
import { QuestionIcon } from '../icons';
import { InstagramBox, PhotoBand } from '../home/Sections';
import BuyBox from './BuyBox';
import Gallery from './Gallery';
import Videos from './Videos';
import Reviews from './Reviews';
import Compare from './Compare';
import { IG_POSTS, igFor, reviewsFor } from '@/lib/reviews';
import { livePosts } from '@/lib/blog';
import { BY_SLUG, type Product } from '@/lib/products';
import { pickVariant, type PriceData } from '@/lib/pricing';
import { EMAIL, HOURS, KARGO, PHONE, PHONE_TEL, SERVIS, STORE_CO, WHATSAPP, formatDateSafe, productUrl, storeUrl, waProduct } from './helpers';

function ContactCard({ name }: { name: string }) {
  const wa = waProduct(name);
  return (
    <aside className="cc">
      <h3>Satış ve destek</h3>
      <p className="sm">{STORE_CO}</p>
      <dl>
        <dt>Telefon</dt><dd><a href={`tel:${PHONE_TEL}`}>{PHONE}</a></dd>
        <dt>WhatsApp</dt><dd><a href={wa} target="_blank" rel="noopener" data-ev="whatsapp_click">{WHATSAPP}</a></dd>
        <dt>E-posta</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL.split('@')[0]}@<wbr />{EMAIL.split('@')[1]}</a></dd>
        <dt>Mesai</dt><dd>{HOURS}</dd>
        <dt>Kargo</dt><dd>{KARGO}</dd>
        <dt>Servis</dt><dd><a href={SERVIS} target="_blank" rel="noopener">Erke Marine servis</a></dd>
      </dl>
      <a className="btn p" style={{ width: '100%' }} href={wa} target="_blank" rel="noopener" data-ev="whatsapp_click">WhatsApp&apos;tan sor</a>
    </aside>
  );
}

export default function ProductView({ p, prices }: { p: Product; prices: PriceData }) {
  const di = pickVariant(p, prices.items);
  const wa = waProduct(p.name);
  const defaultBuy = storeUrl(p.variants[di].path);
  const inStock = !!prices.items[p.variants[di].pid]?.[2];
  const guides = livePosts().filter((g) => g.products.includes(p.slug)).slice(0, 3);
  return (
    <div className="pg">
      <Nav solid />
      <section className="band soft" style={{ paddingBottom: 'clamp(36px,5vw,64px)' }}>
        <div className="wrap pd">
          <div className="pcol">
            <Gallery images={p.gallery?.length ? p.gallery : [p.img]} name={p.name} isNew={p.new} />
            <div className="pfaq">
              <div className="pfh"><QuestionIcon /><strong>{p.name} hakkında sık sorulanlar</strong></div>
              {p.faq.map((f) => (
                <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
              <a className="pfa" href={wa} target="_blank" rel="noopener" data-ev="whatsapp_click">Başka bir sorun mu var? WhatsApp&apos;tan sor →</a>
            </div>
          </div>
          <div>
            <nav className="crumb" aria-label="Sayfa konumu"><Link href="/">Ana sayfa</Link> / <a href="/#urunler">Ürünler</a> / <span aria-current="page">{p.name}</span></nav>
            <span className="k">{p.cat}</span>
            <h1>ePropulsion {p.name}</h1>
            <p className="tg">{p.tag}</p>
            <div className="keys">
              {p.keys.map(([a, b]) => <div key={b}><strong>{a}</strong><span>{b}</span></div>)}
            </div>
            <BuyBox
              name={p.name}
              variants={p.variants}
              initial={di}
              vlabel={p.vlabel || 'Şaft boyu'}
              prices={prices.items}
              updated={formatDateSafe(prices.updated)}
              waHref={wa}
            />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="about">
            <div>
              <h2>Ürün hakkında</h2>
              {p.intro.map((t) => <p className="intro" key={t.slice(0, 40)}>{t}</p>)}
            </div>
            <ContactCard name={p.name} />
          </div>
          <div className="ftr" style={{ marginTop: 36 }}>
            {p.feats.map(([a, b]) => <div key={a}><strong>{a}</strong><p>{b}</p></div>)}
          </div>
        </div>
      </section>

      <Compare slug={p.slug} name={p.name} />

      <Reviews items={reviewsFor(p.slug)} name={p.name} />

      <Videos videos={p.videos} poster={`/img/${p.photo || 'hero'}.webp`} />

      {p.photo && (
        <PhotoBand img={p.photo} alt="ePropulsion motorlu tekne" title={p.name} text={p.tag} href={defaultBuy} cta={inStock ? 'Satın al' : 'Mağazada incele'} />
      )}

      <section className="band soft">
        <div className="wrap cols">
          <div>
            <h2>Teknik özellikler</h2>
            <table className="st"><tbody>{p.specs.map(([a, b]) => <tr key={a}><th>{a}</th><td>{b}</td></tr>)}</tbody></table>
            {p.note && <p className="note">{p.note}</p>}
          </div>
          {p.perf && (
            <div>
              <h3 style={{ marginTop: 6 }}>Hız ve menzil</h3>
              <div className="scroll">
                <table style={{ minWidth: 0 }}>
                  <thead><tr><th>Güç</th><th>Hız</th><th>Süre</th><th>Menzil</th></tr></thead>
                  <tbody>{p.perf.rows.map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="note">Test koşulu: {p.perf.cond}. Gerçek sonuçlar tekne, yük, rüzgâr ve dalgaya göre değişir.</p>
            </div>
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Bunlara da göz at</h2>
          <div className="rel grid">
            {p.rel.map((slug) => {
              const r = BY_SLUG[slug];
              return (
                <article className="card" key={slug}>
                  <Link className="cover" href={productUrl(slug)} tabIndex={-1} aria-hidden="true" />
                  <div className="img">
                    <Image src={`/img/${r.img}.webp`} alt={`ePropulsion ${r.name}`} width={420} height={420} />
                    {r.new && <span className="tag">Yeni</span>}
                  </div>
                  <div className="b">
                    <h3>{r.name}</h3>
                    <p className="sub">{r.tag}</p>
                    <div className="act"><Link className="btn o" href={productUrl(slug)}>İncele</Link></div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="band soft">
          <div className="wrap">
            <h2>{p.name} ile ilgili rehberler</h2>
            <div className="bgrid">
              {guides.map((g) => (
                <article key={g.slug} className="bcard">
                  <span className="k">{g.cat}</span>
                  <h3><Link href={`/rehber/${g.slug}`}>{g.title}</Link></h3>
                  <p>{g.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap"><InstagramBox posts={igFor(p.slug).length ? igFor(p.slug) : IG_POSTS} /></div>
      </section>
    </div>
  );
}
