'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CATEGORIES, type CategoryKey } from '@/lib/products';
import type { PriceMap } from '@/lib/pricing';
import { useLivePrices } from '@/lib/useLivePrices';
import { productUrl } from '@/lib/site';

export interface GridItem {
  id: string; slug: string; catKey: CategoryKey; name: string; isNew: boolean; sub: string; img: string;
  keys: [string, string][]; pids: string[]; d: number;
}

const KEY = 'epm-cat';

export default function ProductGrid({ items, prices: initial }: { items: GridItem[]; prices: PriceMap }) {
  const prices = useLivePrices(initial);
  const [cat, setCat] = useState<string>('all');
  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v && CATEGORIES.some(([k]) => k === v)) setCat(v);
    } catch { /* yok say */ }
  }, []);
  const choose = (k: string) => {
    setCat(k);
    try { localStorage.setItem(KEY, k); } catch { /* yok say */ }
  };

  const list = items.filter((p) => cat === 'all' || p.catKey === cat);
  return (
    <section className="band soft" id="urunler">
      <div className="wrap">
        <div className="center">
          <h2>Ürünler</h2>
          <p className="lead">Ayrıntılar, teknik özellikler ve satın alma bağlantısı her ürünün kendi sayfasında.</p>
        </div>
        <div className="filters" role="group" aria-label="Kategori filtresi">
          {CATEGORIES.map(([k, label]) => (
            <button key={k} type="button" className="f" aria-pressed={k === cat} onClick={() => choose(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="grid">
          {list.map((p) => {
            // canlı fiyat gelince stokta olan varyantı öne al
            let k = p.d;
            if (!prices[p.pids[k]]?.[2]) {
              const j = p.pids.findIndex((id) => prices[id]?.[2]);
              if (j >= 0) k = j;
            }
            const row = prices[p.pids[k]];
            return (
              <article className="card" key={p.id} id={`p-${p.id}`}>
                <Link className="cover" href={productUrl(p.slug)} tabIndex={-1} aria-hidden="true" />
                <div className="img">
                  <Image src={`/img/${p.img}.webp`} alt={`ePropulsion ${p.name}`} width={420} height={420} />
                  {p.isNew && <span className="tag">Yeni</span>}
                </div>
                <div className="b">
                  <h3>{p.name}</h3>
                  <p className="sub">{p.sub}</p>
                  {row && (
                    <p className="cprice">
                      <span className="cur" data-pid={p.pids[k]}>{row[0]}</span>
                      <span className={`stk ${row[2] ? 'in' : 'out'}`}>{row[2] ? 'Stokta' : 'Stokta yok'}</span>
                    </p>
                  )}
                  <dl className="specs">
                    {p.keys.map(([value, label]) => (
                      <div key={label} style={{ display: 'contents' }}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="act">
                    <Link className="btn p" href={productUrl(p.slug)}>İncele</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="note">Fiyatlar KDV dahil magaza.atalarmakina.com fiyatlarıdır; güncel fiyat ve stok için mağaza sayfası geçerlidir.</p>
      </div>
    </section>
  );
}
