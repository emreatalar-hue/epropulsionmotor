'use client';
import { useState } from 'react';
import type { PriceMap } from '@/lib/pricing';
import { useLivePrices } from '@/lib/useLivePrices';
import { KARGO, storeUrl, waLink, WA_GREETING } from '@/lib/site';
import { TruckIcon } from '../icons';
import QuoteButton from '../quote/QuoteButton';

export interface BuyVariant { label: string; path: string; pid: string }

/** Fiyat, stok, varyant (şaft/model) seçimi ve mağaza butonu */
export default function BuyBox({ variants, initial, vlabel, prices: initialPrices, updated, waHref, name }: {
  variants: BuyVariant[]; initial: number; vlabel: string; prices: PriceMap; updated: string; waHref: string; name?: string;
}) {
  const prices = useLivePrices(initialPrices);
  const [i, setI] = useState(initial);
  const v = variants[i];
  const row = prices[v.pid];
  const inStock = !!row?.[2];
  const vtxt = variants.length > 1 ? ` (${v.label})` : '';
  const stockAsk = waLink(`${WA_GREETING} ${name ? `ePropulsion ${name}` : 'ePropulsion'}${vtxt} ne zaman stoğa girer, teslim süresi nedir?`);
  return (
    <>
      {row && (
        <>
          <div className="price" data-pid={v.pid}>
            <span className="cur">{row[0]}</span>
            {row[1] && <s className="old">{row[1]}</s>}
            <span className={`stk ${inStock ? 'in' : 'out'}`}>{inStock ? 'Stokta' : 'Stokta yok'}</span>
          </div>
          <p className="pnote">KDV dahil mağaza fiyatı · {updated} itibarıyla · güncel fiyat ve taksit mağazada</p>
        </>
      )}
      {variants.length > 1 && (
        <div className="pv">
          <div className="pick">{vlabel}</div>
          <div className="var" role="group" aria-label={vlabel}>
            {variants.map((x, k) => {
              const st = prices[x.pid]?.[2];
              return (
                <button key={x.pid} type="button" aria-pressed={k === i} onClick={() => setI(k)}>
                  {x.label}
                  {!st && <small className="vout"> · stokta yok</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className={`buy${inStock ? '' : ' oos'}`}>
        {inStock ? (
          <a className="btn p" id="buy" href={storeUrl(v.path)} target="_blank" rel="noopener" data-ev="buy_click">Satın al</a>
        ) : (
          <a className="btn p" href={stockAsk} target="_blank" rel="noopener" data-ev="stock_ask">Stok ve teslim süresini sor</a>
        )}
        <QuoteButton product={name} className="btn o">Teklif al</QuoteButton>
        {inStock ? (
          <a className="btn o" href={waHref} target="_blank" rel="noopener" data-ev="whatsapp_click">Soru sor</a>
        ) : (
          <a className="btn o" id="buy" href={storeUrl(v.path)} target="_blank" rel="noopener" data-ev="buy_click">Mağazada incele</a>
        )}
      </div>
      <div className="ship"><TruckIcon /><span>{inStock ? KARGO : 'Stokta olmayan ürünlerde tahmini teslim süresini WhatsApp’tan hemen öğrenebilirsiniz.'}</span></div>
    </>
  );
}
