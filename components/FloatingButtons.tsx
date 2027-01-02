'use client';
import { useEffect, useState } from 'react';
import { WhatsAppIcon } from './icons';
import { WA_GENERAL } from '@/lib/site';

export default function FloatingButtons() {
  const [top, setTop] = useState(false);
  const [buyVisible, setBuyVisible] = useState(false);
  useEffect(() => {
    const on = () => setTop(window.scrollY > 700);
    on();
    window.addEventListener('scroll', on, { passive: true });
    // ürün sayfasında satın alma düğmeleri görünürken yüzen WhatsApp düğmesi onların üstüne binmesin
    const buy = document.querySelector('.buy');
    let io: IntersectionObserver | undefined;
    if (buy && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([en]) => setBuyVisible(en.isIntersecting && window.innerWidth < 700));
      io.observe(buy);
    }
    return () => { window.removeEventListener('scroll', on); io?.disconnect(); };
  }, []);
  const smooth = () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <>
      <button
        type="button"
        className={`totop${top ? ' on' : ''}`}
        aria-label="Yukarı çık"
        tabIndex={top ? 0 : -1}
        aria-hidden={top ? undefined : true}
        onClick={(e) => {
          // düğme 700 px'in altında gizlenir; odaktayken gizlenirse tarayıcı yumuşak kaydırmayı yarıda keser
          e.currentTarget.blur();
          window.scrollTo({ top: 0, behavior: smooth() ? 'smooth' : 'auto' });
        }}
      >
        ↑
      </button>
      <a className={`wa${buyVisible ? ' off' : ''}`} href={WA_GENERAL} target="_blank" rel="noopener" aria-label="WhatsApp ile yaz" data-ev="whatsapp_click">
        <WhatsAppIcon />
      </a>
    </>
  );
}
