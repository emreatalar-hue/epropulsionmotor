import Link from 'next/link';
import { Logo } from './icons';
import CookieSettingsButton from './CookieSettingsButton';
import { CompanyLines } from './legal';
import {
  WA_GENERAL,
  EMAIL, HOURS, IG_HANDLE, IG_URL, KARGO, LEGAL_MAIN, LEGAL_SUB, YEAR, PHONE, PHONE_TEL,
  SERVIS, STORE_ALL, STORE_CO, WHATSAPP, productUrl,
} from '@/lib/site';

const PRODUCT_LINKS: [string, string][] = [
  ['elite', 'eLite'],
  ['spirit-1', 'Spirit 1'],
  ['spirit-1-plus', 'Spirit 1.0 Plus'],
  ['spirit-2', 'Spirit 2'],
  ['navy-3', 'Navy 3.0'],
  ['navy-6-evo', 'Navy 6.0 Evo'],
  ['x12', 'X-Serisi'],
];

export default function Footer() {
  return (
    <footer className="band">
      <div className="wrap">
        <div className="fl">
          <div>
            <div className="flogo"><Logo /></div>
            Elektrikli dıştan takma tekne motorları, bataryalar ve aksesuarlar.
            <br />
            <br />
            {STORE_CO}
            <CompanyLines />
            <br />
            Tel: <a href={`tel:${PHONE_TEL}`}>{PHONE}</a> · WhatsApp: <a href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">{WHATSAPP}</a>
            <br />
            E-posta: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <br />
            {HOURS}
            <br />
            {KARGO}
          </div>
          <div>
            <strong>Ürünler</strong>
            <ul>
              {PRODUCT_LINKS.map(([slug, name]) => (
                <li key={slug}><Link href={productUrl(slug)}>{name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Kurumsal</strong>
            <ul>
              <li><Link href="/teklif">Teklif al</Link></li>
              <li><Link href="/rehber">Rehber</Link></li>
              <li><Link href="/hakkimizda">Hakkımızda</Link></li>
              <li><Link href="/iletisim">İletişim</Link></li>
              <li><a href={SERVIS} target="_blank" rel="noopener">Servis</a></li>
              <li><a href={IG_URL} target="_blank" rel="noopener">Instagram · {IG_HANDLE}</a></li>
              <li><a href="/#sss">Sıkça sorulan sorular</a></li>
              <li><Link href="/gizlilik">Gizlilik</Link></li>
              <li><Link href="/cerez-politikasi">Çerez politikası</Link></li>
              <li><CookieSettingsButton className="fx">Çerez ayarları</CookieSettingsButton></li>
              <li><a href={STORE_ALL} target="_blank" rel="noopener">Online mağaza</a></li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <p><b>{LEGAL_MAIN}</b></p>
          <p>{LEGAL_SUB}</p>
        </div>
        <div className="copy">
          <span>© {YEAR} epropulsionmotor.com · Tüm hakları saklıdır.</span>
          <span>ePropulsion yetkili satış noktası</span>
        </div>
      </div>
    </footer>
  );
}
