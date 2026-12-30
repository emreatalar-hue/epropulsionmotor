'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './icons';
import { STORE_ALL, WA_GENERAL } from '@/lib/site';

const LINKS: [string, string][] = [
  ['/#modeller', 'Modeller'],
  ['/#secici', 'Motor seçici'],
  ['/#urunler', 'Ürünler'],
  ['/rehber', 'Rehber'],
  ['/iletisim', 'İletişim'],
  ['/#sss', 'SSS'],
];

/** solid=false: ana sayfada görselin üstünde şeffaf başlar, kaydırınca beyaza döner */
export default function Nav({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
    };
    const click = (e: globalThis.MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('click', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('click', click); };
  }, [open]);
  useEffect(() => {
    if (solid) return;
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [solid]);

  return (
    <nav id="nav" className={solid || scrolled ? 's' : open ? 's ust' : undefined} aria-label="Ana menü">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="ePropulsion Motor ana sayfa">
          <Logo />
        </Link>
        <div className="links">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
        <a className="btn o nq" href="/teklif" data-ev="quote_nav">Teklif al</a>
        <a className="btn p" href={STORE_ALL} target="_blank" rel="noopener" data-ev="store_click">
          Mağaza
        </a>
        <button ref={btn} type="button" className="mbtn" aria-expanded={open} aria-controls="mmenu" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} onClick={() => setOpen((o) => !o)}>
          <span aria-hidden="true" />
        </button>
      </div>
      <div id="mmenu" ref={panel} className="mmenu" hidden={!open}>
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
        <div className="mrow">
          <a className="btn p" href="/teklif" data-ev="quote_nav" onClick={() => setOpen(false)}>Teklif al</a>
          <a className="btn o" href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">WhatsApp</a>
        </div>
      </div>
    </nav>
  );
}
