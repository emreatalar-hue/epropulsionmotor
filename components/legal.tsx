// Hakkımızda, iletişim, gizlilik, çerez politikası ve 404 içerikleri (sayfalar ve testler ortak kullanır)
import type { ReactNode } from 'react';
import Link from 'next/link';
import Crumbs from './Crumbs';
import CookieSettingsButton from './CookieSettingsButton';
import {
  EMAIL, HOURS, IG_HANDLE, IG_URL, KARGO, LEGAL_MAIN, LEGAL_SUB, OPERATOR, PHONE, PHONE_TEL,
  SERVIS, STORE, STORE_ALL, STORE_CO, WA_GENERAL, WHATSAPP, COMPANY,
} from '@/lib/site';

const Mail = () => <a href={`mailto:${EMAIL}`}>{EMAIL.split('@')[0]}@<wbr /><span style={{ whiteSpace: 'nowrap' }}>{EMAIL.split('@')[1]}</span></a>;

export function ContactContent() {
  const cards: [string, ReactNode][] = [
    ['Satış firması', STORE_CO],
    ['WhatsApp / GSM', <a key="wa" className="link" href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">{WHATSAPP}</a>],
    ['Telefon', <a key="tel" className="link" href={`tel:${PHONE_TEL}`}>{PHONE}</a>],
    ['E-posta', <Mail key="m" />],
    ['Çalışma saatleri', HOURS],
    ['Online mağaza', <a key="s" className="link" href={STORE_ALL} target="_blank" rel="noopener">magaza.<wbr />atalarmakina.<wbr />com</a>],
    ['Servis', <a key="sv" className="link" href={SERVIS} target="_blank" rel="noopener">Erke Marine servis</a>],
    ['Instagram', <a key="ig" className="link" href={IG_URL} target="_blank" rel="noopener">{IG_HANDLE}</a>],
  ];
  return (
    <>
      <Crumbs name="İletişim" path="/iletisim" />
      <h1>İletişim</h1>
      <p className="intro">Model seçimi, stok, fiyat ve servis için bize ulaşın. {KARGO}.</p>
      <div className="cards3">
        {cards.map(([t, v]) => <div key={t}><strong>{t}</strong>{v}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <a className="btn p" href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">WhatsApp&apos;tan yaz</a>
        <a className="btn o" href={STORE_ALL} target="_blank" rel="noopener" data-ev="store_click">Mağazaya git</a>
      </div>
      <div className="note" style={{ marginTop: 28 }}>
        <p><b>{LEGAL_MAIN}</b></p>
        <p>{LEGAL_SUB}</p>
      </div>
    </>
  );
}

export function AboutContent() {
  return (
    <>
      <Crumbs name="Hakkımızda" path="/hakkimizda" />
      <h1>Hakkımızda</h1>
      <p className="intro">
        epropulsionmotor.com, ePropulsion elektrikli tekne motorlarını, bataryalarını ve aksesuarlarını Türkçe tanıtan satış ve bilgi sitesidir.
        Siteyi, ePropulsion Türkiye distribütörü Erke Marine&apos;in yetkili bayisi {STORE_CO} işletir.
      </p>
      <h2>Ne yapıyoruz?</h2>
      <ul>
        <li><b>Ürün bilgisi:</b> <a className="link" href="/#urunler">Ürün sayfalarında</a> üreticinin teknik verileri, şaft seçenekleri, güncel fiyat ve stok durumu yer alır.</li>
        <li><b>Seçim desteği:</b> Tekne tipinizi ve kullanımınızı <Link className="link" href="/teklif">teklif formuna</Link> yazarsanız model, şaft boyu ve batarya önerisiyle fiyat teklifi göndeririz. Hızlı bir başlangıç için <a className="link" href="/#secici">motor seçiciyi</a> kullanabilirsiniz.</li>
        <li><b>Rehber:</b> <Link className="link" href="/rehber">Rehber yazıları</Link> motor seçimi, batarya ve menzil, bakım ve seyir konularını anlatır; dayandıkları üretici ve resmî kurum sayfaları yazının sonunda gösterilir.</li>
      </ul>
      <h2>Satış ve kargo</h2>
      <p>
        Online satışlar <a className="link" href={STORE} target="_blank" rel="noopener">magaza.atalarmakina.com</a> üzerinden yapılır. Ürün sayfalarındaki
        “Satın al” düğmesi sizi bu mağazadaki ilgili ürüne götürür; fiyat ve stok bilgisi de mağazadan gelir. {KARGO} yapılır.
      </p>
      <h2>Servis</h2>
      <p>
        ePropulsion ürünlerinin Türkiye&apos;deki servis süreçleri distribütör <a className="link" href={SERVIS} target="_blank" rel="noopener">Erke Marine</a> üzerinden
        yürütülür.
      </p>
      <h2>İletişim</h2>
      <p>
        {STORE_CO}<CompanyLines />
        <br />
        Telefon: <a className="link" href={`tel:${PHONE_TEL}`}>{PHONE}</a> · WhatsApp: <a className="link" href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">{WHATSAPP}</a>
        <br />
        E-posta: <Mail />
        <br />
        {HOURS}
      </p>
      <p>Tüm iletişim kanalları: <Link className="link" href="/iletisim">İletişim sayfası →</Link></p>
      <div className="note" style={{ marginTop: 28 }}>
        <p>{LEGAL_SUB}</p>
      </div>
    </>
  );
}

export function CompanyLines() {
  const rows: [string, string][] = [
    ['MERSİS No', COMPANY.mersis], ['Ticaret sicil', COMPANY.sicil], ['Merkez adresi', COMPANY.address], ['KEP', COMPANY.kep], ['Meslek odası', COMPANY.oda],
  ];
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return <>{shown.map(([k, v]) => <span key={k}> · {k}: {v}</span>)}</>;
}

export function PrivacyContent() {
  return (
    <>
      <Crumbs name="Gizlilik" path="/gizlilik" />
      <h1>Gizlilik ve KVKK Aydınlatma Metni</h1>
      <p className="meta">Son güncelleme: 4 Aralık 2026</p>
      <p>
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) m.10 uyarınca, epropulsionmotor.com sitesini kullanırken ve bizimle
        iletişime geçerken işlenen kişisel verileriniz hakkında sizi bilgilendirmek için hazırlanmıştır. Sitede üyelik veya ödeme alanı yoktur.
      </p>
      <h2>Veri sorumlusu</h2>
      <p>{STORE_CO}<CompanyLines /> · E-posta: <Mail /> · Tel: {PHONE}</p>
      <h2>İşlenen veriler ve toplama yöntemi</h2>
      <ul>
        <li><b>Teklif ve iletişim:</b> ad soyad, telefon, isteğe bağlı e-posta, il, tekne bilgileri ve mesaj içeriği. Teklif formu bilgileri sitemizin sunucusuna kaydedilmez; cihazınızda WhatsApp mesajına dönüştürülür ve yalnızca siz <b>Gönder</b>&apos;e bastığınızda bize ulaşır. Telefon veya e-posta ile ilettiğiniz bilgiler de bu kapsamdadır.</li>
        <li><b>Site kullanımı:</b> IP adresi, tarayıcı/cihaz bilgisi, ziyaret zamanı ve istenen sayfa (barındırma sağlayıcısının sunucu kayıtları); yalnızca çerez bandında onay verirseniz Google Analytics çerez kimliği ve sayfa/tıklama olayları.</li>
      </ul>
      <h2>Amaçlar ve hukuki sebepler</h2>
      <ul>
        <li>Teklif ve bilgi taleplerinizin yanıtlanması, ürün seçimi danışmanlığı ve satış öncesi iletişim: sözleşmenin kurulmasıyla doğrudan ilgili olması ve meşru menfaat (KVKK m.5/2-c, m.5/2-f).</li>
        <li>Sitenin güvenli çalışması ve kötüye kullanımın önlenmesi: meşru menfaat (m.5/2-f).</li>
        <li>Yasal yükümlülüklerin yerine getirilmesi (m.5/2-ç) ile hakların tesisi, kullanılması ve korunması (m.5/2-e).</li>
        <li>Site kullanımının istatistiksel ölçümü: açık rızanız, yani çerez tercihiniz (m.5/1).</li>
      </ul>
      <h2>Aktarım</h2>
      <p>
        Hizmet aldığımız WhatsApp LLC / Meta Platforms (mesajlaşma), Google (analitik; yalnızca onayınızla), barındırma hizmeti aldığımız sunucu sağlayıcısı ve e-posta
        hizmet sağlayıcımız; servis talebinizde ePropulsion Türkiye distribütörü Erke Marine; talep hâlinde yetkili kamu kurumları ile hukuk ve
        mali danışmanlarımız. Verileriniz pazarlama listelerine eklenmez, satılmaz.
      </p>
      <h2>Yurt dışına aktarım</h2>
      <p>
        WhatsApp ve Google sunucuları yurt dışında (ağırlıklı olarak ABD ve AB) bulunur. Google Analytics kapsamındaki aktarım, çerez
        bandında vereceğiniz açık rızaya (KVKK m.9) dayanır. WhatsApp, sizin tercih ettiğiniz iletişim kanalıdır; istemezseniz bize telefon
        ({PHONE}) veya e-posta (<Mail />) ile ulaşabilirsiniz.
      </p>
      <h2>Saklama süresi</h2>
      <p>
        Satışa dönüşmeyen teklif yazışmaları son yazışmadan itibaren 1 yıl, satışa dönüşenler ilgili mevzuattaki süreler boyunca (TTK, VUK)
        saklanır. Analitik veriler Google Analytics&apos;te en fazla 14 ay tutulur; süre sonunda silinir veya anonim hâle getirilir.
      </p>
      <h2>Haklarınız (KVKK m.11)</h2>
      <p>
        Kişisel verilerinizin işlenip işlenmediğini öğrenme; işlenmişse bilgi talep etme; işlenme amacını ve amacına uygun kullanılıp
        kullanılmadığını öğrenme; yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme; eksik veya yanlış işlenmişse düzeltilmesini
        isteme; m.7 şartları çerçevesinde silinmesini veya yok edilmesini isteme; bu işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme;
        münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme; kanuna aykırı işleme sebebiyle zarara
        uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz. Çerez onayınızı dilediğiniz zaman{' '}
        <CookieSettingsButton className="link inline-btn">Çerez ayarları</CookieSettingsButton>{' '}bağlantısından geri alabilirsiniz.
      </p>
      <h2>Başvuru</h2>
      <p>
        Başvurularınızı Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca yazılı olarak{COMPANY.address ? ` ${COMPANY.address} adresine` : ' şirket merkez adresimize'},
        {COMPANY.kep ? ` ${COMPANY.kep} adresine KEP ile,` : ''} güvenli elektronik imza veya mobil imza ile ya da daha önce bize bildirdiğiniz ve
        sistemimizde kayıtlı e-posta adresinizden <Mail /> adresine iletebilirsiniz. Talebiniz en geç 30 gün içinde ücretsiz sonuçlandırılır;
        işlemin ayrıca bir maliyet gerektirmesi hâlinde Kurulca belirlenen tarife uygulanabilir.
      </p>
      <h2>Satın alma</h2>
      <p>
        “Satın al” düğmeleri sizi magaza.atalarmakina.com&apos;a yönlendirir. Sipariş, ödeme ve kargo sırasında işlenen veriler için o sitenin
        gizlilik ve KVKK metinleri geçerlidir.
      </p>
      <p>Ayrıntılı çerez bilgisi: <Link className="link" href="/cerez-politikasi">Çerez Politikası</Link>.</p>
    </>
  );
}

export function CookieContent() {
  return (
    <>
      <Crumbs name="Çerez politikası" path="/cerez-politikasi" />
      <h1>Çerez Politikası</h1>
      <p className="meta">Son güncelleme: 4 Aralık 2026</p>
      <p>Bu politika, {OPERATOR} tarafından işletilen epropulsionmotor.com sitesinde kullanılan çerezleri ve benzeri teknolojileri açıklar.</p>
      <h2>Çerez nedir?</h2>
      <p>
        Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınıza kaydedilen küçük metin dosyalarıdır. Benzer şekilde tarayıcının yerel
        depolama alanı (localStorage) da bazı tercihlerin hatırlanması için kullanılır.
      </p>
      <h2>Kullandığımız çerez türleri</h2>
      <table>
        <thead><tr><th>Tür</th><th>Amaç ve süre</th></tr></thead>
        <tbody>
          <tr><td><b>Zorunlu</b></td><td>Çerez tercihinizin ve ürün listesinde seçtiğiniz kategori filtresinin hatırlanması (tarayıcınızın yerel depolama alanında, siz silene kadar). Sitenin çalışması için gereklidir; kapatılamaz.</td></tr>
          <tr><td><b>YouTube videoları</b></td><td>Ürün sayfalarındaki videolar youtube-nocookie.com üzerinden ve yalnızca oynat düğmesine bastığınızda yüklenir. Oynattığınızda YouTube (Google) tarayıcınızın yerel depolama alanına veri yazabilir ve izleme verilerini kendi politikası kapsamında işler. Video önizleme görseli YouTube sunucularından (i.ytimg.com) yüklenir; bu sırada IP adresiniz Google&apos;a iletilir.</td></tr>
          <tr><td><b>Instagram bağlantısı</b></td><td>Instagram yalnızca bağlantı olarak verilir; sitemize Instagram içeriği gömülmez ve Instagram çerezi yerleştirilmez.</td></tr>
          <tr><td><b>Analitik (Google Analytics 4)</b></td><td>Yalnızca çerez bandında “Kabul et”e basarsanız yüklenir. Hangi sayfaların ziyaret edildiği ve hangi düğmelere tıklandığı gibi bilgileri takma ad niteliğinde bir çerez kimliğiyle ölçer; GA4 IP adreslerini saklamaz. Veriler Google&apos;ın yurt dışındaki sunucularına aktarılır ve en fazla 14 ay tutulur. Çerezler: _ga (2 yıl), _ga_&lt;kimlik&gt; (2 yıl).</td></tr>
        </tbody>
      </table>
      <h2>Sitemizin kullanmadığı çerezler</h2>
      <p>
        epropulsionmotor.com reklam veya yeniden pazarlama (remarketing) çerezi kullanmaz, ziyaretçi verilerini satmaz. Google&apos;a reklam
        amaçlı veri paylaşımı (ad_storage, ad_user_data, ad_personalization) varsayılan olarak kapalıdır. Yazı tipi sitemizin kendi
        sunucusundan yüklenir.
      </p>
      <h2>Tercihlerinizi nasıl değiştirirsiniz?</h2>
      <p>
        Dilediğiniz zaman{' '}
        <CookieSettingsButton className="link inline-btn">Çerez ayarları</CookieSettingsButton>{' '}
        bağlantısından tercihinizi değiştirebilirsiniz. Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz.
      </p>
      <h2>Bağlantılı siteler</h2>
      <p>
        “Satın al” ve “Mağaza” düğmeleri sizi magaza.atalarmakina.com&apos;a, “Servis” bağlantısı erkemarine.com&apos;a, Instagram
        bağlantısı instagram.com/erkemarine&apos;e, WhatsApp bağlantıları WhatsApp&apos;a yönlendirir. Bu sitelerin çerez ve gizlilik
        uygulamaları kendi politikalarına tabidir.
      </p>
      <h2>İletişim</h2>
      <p>Sorularınız için: <Mail /> · {WHATSAPP}</p>
      <p><Link className="link" href="/gizlilik">Gizlilik bilgilendirmesi →</Link></p>
    </>
  );
}

export function NotFoundContent() {
  return (
    <>
      <h1>Sayfa bulunamadı</h1>
      <p className="intro">Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link className="btn p" href="/">Ana sayfa</Link>
        <a className="btn o" href="/#urunler">Ürünler</a>
      </div>
    </>
  );
}
