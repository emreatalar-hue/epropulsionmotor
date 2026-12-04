import type { Review } from '@/lib/reviews';
import { trDate } from '@/lib/blog';

function Stars({ n }: { n: number }) {
  const v = Math.max(0, Math.min(5, Math.round(n)));
  return <span className="rstars" aria-label={`5 üzerinden ${v}`}>{'★'.repeat(v)}<span>{'★'.repeat(5 - v)}</span></span>;
}

/** Ürün sayfasında kullanıcı yorumları. Yorum yoksa hiç görünmez. */
export default function Reviews({ items, name }: { items: Review[]; name: string }) {
  if (!items.length) return null;
  return (
    <section className="band" id="yorumlar">
      <div className="wrap">
        <h2>{name} kullanıcı yorumları</h2>
        <p className="lead">Kullanıcıların web&apos;de herkese açık paylaştığı değerlendirmelerden kısa alıntılar. Tamamını kaynağında okuyabilirsiniz.</p>
        <div className="rgrid">
          {items.slice(0, 9).map((r) => (
            <figure className="rcard" key={r.id}>
              {r.rating ? <Stars n={r.rating} /> : null}
              <blockquote>“{r.text}”</blockquote>
              <figcaption>
                <b>{r.name}</b>
                <span>
                  <time dateTime={r.date}>{trDate(r.date)}</time> · <a href={r.url} target="_blank" rel="noopener nofollow">{r.source}</a>
                  {r.translated ? ' · çeviri' : ''}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
