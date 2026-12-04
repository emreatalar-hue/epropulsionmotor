'use client';
import { useEffect, useState } from 'react';
import type { PriceMap } from './pricing';

/**
 * Sunucuda (ISR) gelen fiyatları kullanır. Site statik dışa aktarılıp PHP'li bir hostta
 * yayınlanırsa NEXT_PUBLIC_PRICE_API (ör. /api/fiyatlar.php) ile tarayıcıda canlı güncellenir.
 */
export function useLivePrices(initial: PriceMap): PriceMap {
  const [prices, setPrices] = useState(initial);
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_PRICE_API;
    if (!url) return;
    let alive = true;
    fetch(url, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { items?: PriceMap } | null) => {
        if (alive && j?.items) setPrices((p) => ({ ...p, ...j.items }));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return prices;
}
