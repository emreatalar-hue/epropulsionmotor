'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { productUrl } from '@/lib/site';
import QuoteButton from '../quote/QuoteButton';

export interface PickerOption {
  k: string; t: string; s: string; r: string; h: string; w: string;
  d: [string, string][]; a: [string, string][]; n: string;
}
export interface PickerProduct { slug: string; img: string; buy: string }

export default function Picker({ options, products }: { options: PickerOption[]; products: Record<string, PickerProduct> }) {
  const [sel, setSel] = useState('sisme');
  const choose = (k: string) => {
    setSel(k);
    // mobilde öneri seçeneklerin altında kalıyor: seçimden sonra öneriyi göster
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(() => document.getElementById('secici-oneri')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
    }
  };
  const o = options.find((x) => x.k === sel) ?? options[0];
  const p = products[o.r];
  return (
    <section className="band soft" id="secici">
      <div className="wrap">
        <div className="center">
          <h2>Hangi motor senin teknene uyar?</h2>
          <p className="lead">Teknenin tipini seç; önerdiğimiz modeli ve nedenini gör.</p>
        </div>
        <div className="picker">
          <div className="opts" role="group" aria-label="Tekne tipi">
            {options.map((x) => (
              <button key={x.k} type="button" className="opt" aria-pressed={x.k === sel} aria-controls="secici-oneri" onClick={() => choose(x.k)}>
                {x.t}
                <small>{x.s}</small>
              </button>
            ))}
          </div>
          <p className="sr" role="status">Önerimiz: {o.h}</p>
          <div className="rec" id="secici-oneri">
            <Image src={`/img/${p.img}.webp`} alt={`ePropulsion ${o.h}`} width={420} height={420} />
            <div>
              <span className="k">Önerimiz</span>
              <h3>{o.h}</h3>
              <p className="why">{o.w}</p>
              <dl>
                {o.d.map(([a, b]) => (
                  <div key={a} style={{ display: 'contents' }}>
                    <dt>{a}</dt>
                    <dd>{b}</dd>
                  </div>
                ))}
              </dl>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link className="btn p" href={productUrl(p.slug)}>Ürünü incele</Link>
                <QuoteButton product={o.h} className="btn o">Teklif al</QuoteButton>
              </div>
              <p className="alt">
                Alternatifler:{' '}
                {o.a.map(([id, name], i) => (
                  <span key={id}>
                    {i > 0 && ' · '}
                    <Link href={productUrl(products[id].slug)}>{name}</Link>
                  </span>
                ))}
                . {o.n}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
