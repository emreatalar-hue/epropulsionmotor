'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { EMAIL, PHONE, PHONE_TEL, waLink, WA_GREETING, WHATSAPP } from '@/lib/site';
import { hasAnalyticsConsent } from '../CookieBanner';

export const BOAT_TYPES = ['Şişme bot / dingi', 'Kano, kayak, SUP', 'Balıkçı kayığı', 'Yelkenli', 'Gezi teknesi / yat', 'Yat botu (tender)', 'Ticari / kiralık tekne', 'Diğer'];
const USES = ['Koy gezisi', 'Balıkçılık', 'Yelkenliye yardımcı motor', 'Marina / yat botu', 'Ticari kullanım', 'Diğer'];

type Gtag = (...a: unknown[]) => void;

export interface QuoteFormProps { product?: string; models: string[]; onDone?: () => void; idPrefix?: string }

/** Teklif / danışma formu. Bilgiler her zaman WhatsApp hattına (WHATSAPP_NUM) hazır mesaj olarak gider. */
export default function QuoteForm({ product = '', models, idPrefix = 'q' }: QuoteFormProps) {
  const [state, setState] = useState<'form' | 'wa'>('form');
  const [err, setErr] = useState('');
  const [bad, setBad] = useState('');
  const [waHref, setWaHref] = useState('');
  const id = (s: string) => `${idPrefix}-${s}`;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || '').trim();
    const phone = v('telefon').replace(/\D/g, '');
    const form = e.currentTarget;
    const fail = (field: string, msg: string) => {
      setErr(msg); setBad(field);
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };
    if (v('ad').length < 2) return fail('ad', 'Lütfen adınızı yazın.');
    if (phone.length < 10) return fail('telefon', 'Lütfen geçerli bir telefon numarası yazın.');
    setErr(''); setBad('');
    const data = {
      ad: v('ad'), telefon: v('telefon'), eposta: v('eposta'), il: v('il'),
      tekne: v('tekne'), boy: v('boy'), kullanim: v('kullanim'), model: v('model'), mesaj: v('mesaj'),
      sayfa: typeof location !== 'undefined' ? location.pathname : '',
    };
    const g = (window as unknown as { gtag?: Gtag }).gtag;
    if (hasAnalyticsConsent()) g?.('event', 'quote_submit', { model: data.model || 'belirsiz' });
    const text = [
      `${WA_GREETING} ePropulsion için teklif almak istiyorum.`,
      `Ad: ${data.ad}`, `Telefon: ${data.telefon}`, data.eposta && `E-posta: ${data.eposta}`, data.il && `İl: ${data.il}`,
      data.tekne && `Tekne: ${data.tekne}${data.boy ? `, ${data.boy} m` : ''}`, data.kullanim && `Kullanım: ${data.kullanim}`,
      `İlgilendiğim model: ${data.model || 'Emin değilim'}`, data.mesaj && `Not: ${data.mesaj}`,
      data.sayfa && `Sayfa: epropulsionmotor.com${data.sayfa}`,
    ].filter(Boolean).join('\n');
    const href = waLink(text);
    setWaHref(href);
    setState('wa');
    window.open(href, '_blank', 'noopener');
  }

  if (state === 'wa') {
    return (
      <div className="qdone" role="status">
        <strong>Mesajınız WhatsApp&apos;ta hazır.</strong>
        <p>Açılan pencerede <b>Gönder</b>&apos;e basmanız yeterli. Mesaj {WHATSAPP} numaralı WhatsApp hattımıza gider. Pencere açılmadıysa <a href={waHref} target="_blank" rel="noopener">buraya tıklayın</a>.</p>
      </div>
    );
  }
  return (
    <form className="qform" onSubmit={submit} noValidate>
      <div className="qrow">
        <label htmlFor={id('ad')}>Ad soyad *<input id={id('ad')} name="ad" autoComplete="name" required aria-invalid={bad === 'ad' || undefined} aria-describedby={bad === 'ad' ? id('err') : undefined} /></label>
        <label htmlFor={id('tel')}>Telefon *<input id={id('tel')} name="telefon" type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" required aria-invalid={bad === 'telefon' || undefined} aria-describedby={bad === 'telefon' ? id('err') : undefined} /></label>
      </div>
      <div className="qrow">
        <label htmlFor={id('mail')}>E-posta<input id={id('mail')} name="eposta" type="email" autoComplete="email" /></label>
        <label htmlFor={id('il')}>İl<input id={id('il')} name="il" autoComplete="address-level1" /></label>
      </div>
      <div className="qrow">
        <label htmlFor={id('tekne')}>Tekne tipi
          <select id={id('tekne')} name="tekne" defaultValue=""><option value="">Seçin</option>{BOAT_TYPES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label htmlFor={id('boy')}>Tekne boyu (m)<input id={id('boy')} name="boy" inputMode="decimal" placeholder="ör. 3,2" /></label>
      </div>
      <div className="qrow">
        <label htmlFor={id('kul')}>Kullanım
          <select id={id('kul')} name="kullanim" defaultValue=""><option value="">Seçin</option>{USES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label htmlFor={id('model')}>İlgilendiğiniz model
          <select id={id('model')} name="model" defaultValue={product}><option value="">Emin değilim</option>{product && !models.includes(product) && <option>{product}</option>}{models.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
      </div>
      <label htmlFor={id('msg')}>Notunuz<textarea id={id('msg')} name="mesaj" rows={3} placeholder="Ayna yüksekliği, mevcut motorunuz, günlük kullanım süresi…" /></label>
      {err && <p className="qerr" id={id('err')} role="alert">{err}</p>}
      <button className="btn p" type="submit">WhatsApp ile gönder</button>
      <p className="qnote">
        Gönder&apos;e bastığınızda bilgileriniz WhatsApp&apos;ta hazır mesaj olarak açılır; mesajı gönderirseniz WhatsApp (Meta) altyapısı ve yurt dışındaki sunucuları üzerinden {WHATSAPP} hattımıza ulaşır. Bilgileriniz yalnızca teklif talebinizi yanıtlamak için işlenir (<Link href="/gizlilik" target="_blank">Aydınlatma Metni</Link>). WhatsApp kullanmak istemezseniz <a href={`tel:${PHONE_TEL}`}>{PHONE}</a> numarasını arayabilir ya da <a href={`mailto:${EMAIL}`}>{EMAIL}</a> adresine yazabilirsiniz. Teklif ücretsizdir, bağlayıcı değildir.
      </p>
    </form>
  );
}
