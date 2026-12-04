'use client';
import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import QuoteForm from './QuoteForm';
import { trapTab } from '@/lib/trap';
import { QUOTE_MODELS } from '@/lib/quote';

/** "Teklif al" butonu: tıklanınca teklif formunu pencere içinde açar */
export default function QuoteButton({ product, className = 'btn o', children = 'Teklif al' }: { product?: string; className?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); else trapTab(e, box.current); };
    document.addEventListener('keydown', onKey);
    box.current?.querySelector<HTMLInputElement>('input')?.focus();
    const b = btn.current;
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); b?.focus(); };
  }, [open]);
  return (
    <>
      <button ref={btn} type="button" className={`${className} qbtn`} onClick={() => setOpen(true)} data-ev="quote_open">{children}</button>
      {open && (
        <div className="qmodal" role="dialog" aria-modal="true" aria-labelledby="qtitle" onClick={() => setOpen(false)}>
          <div className="qbox" ref={box} onClick={(e: MouseEvent) => e.stopPropagation()}>
            <button type="button" className="qx" onClick={() => setOpen(false)} aria-label="Kapat">×</button>
            <h2 id="qtitle">Teklif al</h2>
            <p className="qsub">{product ? `${product} için` : 'Teknenize uygun motor için'} birkaç bilgi yeterli; uygun model, şaft boyu ve batarya önerisiyle size dönelim.</p>
            <QuoteForm product={product} models={QUOTE_MODELS} idPrefix="qm" />
          </div>
        </div>
      )}
    </>
  );
}
