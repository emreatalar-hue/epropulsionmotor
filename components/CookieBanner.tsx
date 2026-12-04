'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OPEN_CONSENT_EVENT } from './CookieSettingsButton';

const KEY = 'epm-consent';
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag }
}

function gtag(...args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // gtag, argümanları "arguments" nesnesi olarak bekler
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function loadAnalytics() {
  if (!GA_ID || document.getElementById('ga-src')) return;
  const s = document.createElement('script');
  s.id = 'ga-src';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });
}

/** Analitik onayı verilmiş mi (olay göndermeden önce kontrol edilir) */
export function hasAnalyticsConsent(): boolean {
  return read() === 'all';
}

function read(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function write(v: string) {
  try { localStorage.setItem(KEY, v); } catch { /* depolama kapalı olabilir */ }
}

/** Çerez bandı + Google Analytics onay yönetimi + tıklama olayları */
export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    window.gtag = window.gtag || gtag;
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    const v = read();
    if (!v) setOpen(true);
    else if (v === 'all') { gtag('consent', 'update', { analytics_storage: 'granted' }); loadAnalytics(); }

    const show = () => setOpen(true);
    const track = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('[data-ev]') as HTMLElement | null;
      if (a && read() === 'all') gtag('event', a.dataset.ev, { link_url: (a as HTMLAnchorElement).href || '' });
    };
    window.addEventListener(OPEN_CONSENT_EVENT, show);
    document.addEventListener('click', track);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, show);
      document.removeEventListener('click', track);
    };
  }, []);

  const acceptAll = () => {
    write('all');
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadAnalytics();
    setOpen(false);
  };
  const necessary = () => {
    write('nec');
    // önceden onay verildiyse: ölçümü durdur ve Analytics çerezlerini sil
    if (window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
    const host = location.hostname.replace(/^www\./, '');
    for (const c of document.cookie.split(';')) {
      const name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) for (const d of ['', `;domain=${host}`, `;domain=.${host}`]) document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`;
    }
    setOpen(false);
  };

  if (!open) return null;
  return (
    <div className="ck" role="region" aria-label="Çerez tercihleri">
      <div className="ck-in">
        <p>
          Onayınızla Google Analytics çerezi kullanırız; veriler yurt dışına aktarılır. <Link href="/cerez-politikasi">Ayrıntılar</Link>
        </p>
        <div className="ck-b">
          <button type="button" className="ck-btn ck-all" onClick={acceptAll}>Kabul et</button>
          <button type="button" className="ck-btn o ck-nec" onClick={necessary}>Reddet</button>
        </div>
      </div>
    </div>
  );
}
