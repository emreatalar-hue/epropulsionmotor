import Image from 'next/image';
import { KARGO } from '@/lib/site';

export default function Hero() {
  return (
    <header className="hero" id="top">
      <Image src="/img/hero.webp" alt="ePropulsion Spirit motorlu teknede balık tutan kişi" fill priority sizes="100vw" />
      <div className="in wrap" style={{ width: '100%' }}>
        <h1>
          Sessiz, temiz, güçlü.
          <br />
          Elektrikli tekne motorları.
        </h1>
        <p>
          Kano ve SUP&apos;tan yelkenliye, balıkçı kayığından 40 kW&apos;lık gezi teknesine kadar ePropulsion&apos;ın tüm dıştan takma
          serisi. {KARGO}.
        </p>
        <div className="cta">
          <a className="btn w" href="#secici">Teknene uygun motoru bul</a>
          <a className="btn ow" href="#urunler">Tüm ürünler</a>
        </div>
      </div>
    </header>
  );
}

export function Strip() {
  return (
    <div className="strip">
      <div className="wrap">
        <span>{KARGO}.</span>
        <a href="#urunler">Ürünleri gör →</a>
      </div>
    </div>
  );
}
