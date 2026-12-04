'use client';
import Image from 'next/image';
import { trapTab } from '@/lib/trap';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent, type TouchEvent } from 'react';

/** Ürün fotoğraf galerisi: büyük görsel, küçük resimler, oklar, kaydırma ve tam ekran görünüm. */
export default function Gallery({ images, name, isNew }: { images: string[]; name: string; isNew?: boolean }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const touch = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const zoomBtn = useRef<HTMLButtonElement>(null);
  const isPhoto = (s: string) => s.endsWith('-foto');
  const alt = (k: number) => `ePropulsion ${name}${n > 1 ? ` – görsel ${k + 1}/${n}` : ''}`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else trapTab(e, document.querySelector('.glb'));
    };
    document.addEventListener('keydown', onKey);
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; zoomBtn.current?.focus(); };
  }, [open, go]);

  const swipe = {
    onTouchStart: (e: TouchEvent) => { touch.current = e.touches[0].clientX; },
    onTouchEnd: (e: TouchEvent) => {
      if (touch.current === null) return;
      const dx = e.changedTouches[0].clientX - touch.current;
      touch.current = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    },
  };

  return (
    <div className="pgal">
      <div
        className={`pic${isPhoto(images[i]) ? ' ph' : ''}`}
        {...swipe}
        onKeyDown={(e: RKeyboardEvent) => { if (open) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); }}
      >
        <button ref={zoomBtn} type="button" className="gzoom" onClick={() => setOpen(true)} aria-label="Görseli büyüt">
          <Image
            key={images[i]}
            src={`/img/${images[i]}.webp`}
            alt={alt(i)}
            width={1000}
            height={1000}
            sizes="(max-width: 900px) 92vw, 560px"
            priority={i === 0}
          />
        </button>
        {isNew && <span className="tag">Yeni</span>}
        {n > 1 && (
          <>
            <button type="button" className="garr l" onClick={() => go(-1)} aria-label="Önceki görsel">‹</button>
            <button type="button" className="garr r" onClick={() => go(1)} aria-label="Sonraki görsel">›</button>
            <span className="gcnt" aria-live="polite">{i + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="gthumbs" aria-label="Ürün görselleri">
          {images.map((s, k) => (
            <button
              key={s}
              type="button"
              aria-current={k === i ? true : undefined}
              aria-label={`Görsel ${k + 1}`}
              className={`${k === i ? 'on' : ''}${isPhoto(s) ? ' ph' : ''}`}
              onClick={() => setI(k)}
            >
              <Image src={`/img/${s}.webp`} alt="" width={120} height={120} sizes="80px" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="glb" role="dialog" aria-modal="true" aria-label={`${name} görselleri`} onClick={() => setOpen(false)} {...swipe}>
          <button ref={closeBtn} type="button" className="gx" onClick={() => setOpen(false)} aria-label="Kapat">×</button>
          <div className={`glb-in${isPhoto(images[i]) ? ' ph' : ''}`} onClick={(e: MouseEvent) => e.stopPropagation()}>
            <Image key={images[i]} src={`/img/${images[i]}.webp`} alt={alt(i)} width={1000} height={1000} sizes="(max-width: 1000px) 100vw, 1000px" />
          </div>
          {n > 1 && (
            <>
              <button type="button" className="garr l" onClick={(e: MouseEvent) => { e.stopPropagation(); go(-1); }} aria-label="Önceki görsel">‹</button>
              <button type="button" className="garr r" onClick={(e: MouseEvent) => { e.stopPropagation(); go(1); }} aria-label="Sonraki görsel">›</button>
              <span className="gcnt">{i + 1} / {n}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
