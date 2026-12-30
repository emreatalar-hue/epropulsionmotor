// Ana sayfanın sunucuda render edilen statik bölümleri
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { InstagramIcon } from '../icons';
import type { IgPost } from '@/lib/reviews';
import { IG_HANDLE, IG_URL, PHONE, PHONE_TEL, STORE_ALL, WHATSAPP, KARGO, waLink } from '@/lib/site';

export function PhotoBand({ img, alt, title, text, href, cta }: {
  img: string; alt: string; title: ReactNode; text: string; href?: string; cta?: string;
}) {
  return (
    <section className="photo">
      <Image src={`/img/${img}.webp`} alt={alt} fill sizes="100vw" />
      <div className="in">
        <div className="wrap">
          <h2>{title}</h2>
          <p>{text}</p>
          {href && cta && (href.startsWith('http')
            ? <a className="btn w" href={href} target="_blank" rel="noopener" data-ev="buy_click">{cta}</a>
            : <Link className="btn w" href={href}>{cta}</Link>)}
        </div>
      </div>
    </section>
  );
}

export function WhyElectric() {
  const items: [string, string][] = [
    ['Sessiz', 'Konuşmayı bastırmayan, balığı kaçırmayan sessizlik. Egzoz dumanı ve benzin kokusu yok.'],
    ['Bakımsız', 'Yağ, buji, karbüratör ve kışlama yok. Kullanımdan sonra tatlı suyla durulamak yeterli.'],
    ['Kolay', 'İp çekme yok; tek dokunuş ya da elektrikli start. Kalan süre, güç ve batarya ekranda.'],
    ['Güvenli', 'Manyetik kill-switch, çocuklar ve kiralama için ayarlanabilir azami güç.'],
  ];
  return (
    <section className="band" id="neden">
      <div className="wrap">
        <h2>Neden elektrikli?</h2>
        <div className="feat">
          {items.map(([t, d]) => <div key={t}><strong>{t}</strong><p>{d}</p></div>)}
        </div>
      </div>
    </section>
  );
}

export function CompareTable({ rows }: { rows: string[][] }) {
  return (
    <section className="band soft" id="karsilastir">
      <div className="wrap">
        <h2>Modelleri karşılaştır</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Model</th><th>Güç</th><th>Benzinli eşdeğeri</th><th>Motor ağırlığı</th><th>Batarya</th><th>Hidrojenerasyon</th><th>Uygun tekne</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]}><th>{r[0]}</th>{r.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          Değerler ePropulsion&apos;ın yayımladığı teknik verilerdir; benzinli eşdeğeri itki bazlı teorik karşılıktır. Hız ve menzil
          tekne, yük, rüzgâr ve dalgaya göre değişir.
        </p>
      </div>
    </section>
  );
}

export function ShaftGuide({ items }: { items: [string, string, string, number][] }) {
  return (
    <section className="band soft" id="saft">
      <div className="wrap">
        <h2>Şaft boyunu doğru seç</h2>
        <p className="lead">
          Ayna (transom) yüksekliğini, motorun bağlanacağı üst kenardan omurga altına kadar dikey ölç. Spirit modelleri bu üç boyda gelir.
        </p>
        <div className="shaft">
          {items.map(([n, h, t, k]) => {
            const y = 30 + (1 - k) * 60;
            return (
              <div className="sh" key={n}>
                <svg viewBox="0 0 200 140" aria-hidden="true">
                  <rect y="98" width="200" height="42" fill="#d6e9f8" />
                  <path d={`M20 ${y} H120 V108 H20Z`} fill="#c9d3de" />
                  <rect x="126" y={y - 24} width="34" height="22" rx="6" fill="#1d2433" />
                  <rect x="139" y={y - 2} width="8" height={124 - y} fill="#687186" />
                  <ellipse cx="143" cy="124" rx="14" ry="6" fill="#005dac" />
                  <path d={`M110 ${y} V108`} stroke="#005dac" strokeWidth="2" strokeDasharray="4 3" />
                </svg>
                <div className="pick">{n}</div>
                <strong>{h}</strong>
                <p style={{ margin: '6px 0 0', color: '#687186' }}>{t}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OrderSection() {
  return (
    <section className="band" id="siparis">
      <div className="wrap two">
        <div>
          <h2>Sipariş &amp; kargo</h2>
          <p className="lead">
            Stoktaki ürünlerin sayfasındaki &quot;Satın al&quot; düğmesi, ürünün resmi satış mağazasındaki sayfasını açar. Siparişini oradan güvenle
            verirsin; stoktaki ürünler tüm Türkiye&apos;ye aynı gün kargoya verilir. Model ya da şaft boyu seçiminde emin değilsen bize yaz, birlikte seçelim.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a className="btn p" href={STORE_ALL} target="_blank" rel="noopener" data-ev="store_click">Mağazaya git</a>
            <a className="btn o" href={waLink('Merhaba, epropulsionmotor.com üzerinden yazıyorum.')} target="_blank" rel="noopener" data-ev="whatsapp_click">
              WhatsApp&apos;tan yaz
            </a>
          </div>
        </div>
        <div className="box">
          <dl>
            <dt>Kargo</dt><dd>{KARGO}</dd>
            <dt>Sipariş</dt><dd><a href={STORE_ALL} target="_blank" rel="noopener">magaza.<wbr />atalarmakina.com</a></dd>
            <dt>Telefon</dt><dd><a href={`tel:${PHONE_TEL}`}>{PHONE}</a></dd>
            <dt>WhatsApp</dt><dd><a href={waLink('Merhaba, ePropulsion motorlar hakkında bilgi almak istiyorum.')} target="_blank" rel="noopener" data-ev="whatsapp_click">{WHATSAPP}</a></dd>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function InstagramBox({ posts = [] }: { posts?: IgPost[] }) {
  return (
    <>
      <a className="ig" href={IG_URL} target="_blank" rel="noopener" data-ev="instagram_click">
        <div className="ic"><InstagramIcon /></div>
        <div>
          <h2>{IG_HANDLE}</h2>
          <p>ePropulsion motorlarla Türkiye sularından kullanıcı videoları, yeni ürünler ve etkinlikler Erke Marine&apos;in Instagram hesabında.</p>
        </div>
        <span className="btn">Instagram&apos;da takip et</span>
      </a>
      {posts.length > 0 && (
        <div className="igrid">
          {posts.slice(0, 6).map((x) => (
            <a key={x.id} href={x.url} target="_blank" rel="noopener" data-ev="instagram_post" title={x.caption}>
              <Image src={`/img/ig/${x.img}.webp`} alt={x.caption.slice(0, 120)} width={300} height={300} />
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export function FaqList({ items }: { items: [string, string][] }) {
  return (
    <section className="band" id="sss">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h2>Sık sorulan sorular</h2>
        <p className="lead">Sipariş, kargo, şarj, menzil, bakım ve servis hakkında en çok sorulanlar.</p>
        <div>
          {items.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}

