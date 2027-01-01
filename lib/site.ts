export const SITE_URL = 'https://epropulsionmotor.com';
export const SITE_NAME = 'ePropulsion Motor';
/** Site içeriğinin (ürün verisi, sayfalar) son güncellenme günü — sitemap'te kullanılır; içerik değişince güncelleyin */
export const SITE_UPDATED = '2027-01-01';

export const STORE = 'https://magaza.atalarmakina.com/';
export const STORE_ALL = 'https://magaza.atalarmakina.com/elektrikli-distan-takma-motorlar-pmk81?ob=0&marka=Epropulsion';
export const PRICE_FEED = 'https://magaza.atalarmakina.com/xml-cikti/google_merchant2';

export const STORE_CO = 'Atalar İleri Teknoloji Makina Sanayi ve Ticaret Limited Şirketi';
export const OPERATOR = STORE_CO;
export const PHONE = '+90 232 504 86 33';
export const PHONE_TEL = '+902325048633';
export const WHATSAPP = '+90 532 171 48 64';
export const WHATSAPP_NUM = '905321714864';
export const EMAIL = 'info@atalarmakina.com';
export const HOURS = 'Hafta içi 09.00–18.00';
/**
 * Üstü çizili "indirim öncesi" fiyat gösterilsin mi? Mevzuat (Fiyat Etiketi Yön. m.11, Ticari Reklam Yön. m.14) indirim öncesi fiyatın
 * aynı kanaldaki son 10 günün en düşük fiyatı olmasını ister. Mağaza XML'indeki g:price bunu garanti etmediği için kapalıdır;
 * mağaza bunu yazılı olarak teyit ederse true yapın.
 */
export const SHOW_OLD_PRICE = false;

export const KARGO = "Stoktaki ürünlerde Türkiye'ye aynı gün kargo";

/** Şirket kimlik bilgileri (6563 s. Kanun ve KVKK için). Boş alanlar sitede gösterilmez; doldurulunca altbilgi, İletişim ve Aydınlatma Metni'ne kendiliğinden eklenir. */
export const COMPANY = {
  mersis: '',
  address: '',
  kep: '',
  sicil: '',
  oda: '',
};
export const SERVIS = 'https://www.erkemarine.com/iletisim/';
export const IG_URL = 'https://www.instagram.com/erkemarine/';
export const IG_HANDLE = '@erkemarine';
export const YEAR = 2027;

export const LEGAL_MAIN = `Bu site ePropulsion Türkiye Distribütörü Erke Marine'in yetkili bayisi ${OPERATOR} tarafından işletilmektedir.`;
export const LEGAL_SUB = `ePropulsion ve ilgili ürün adları ePropulsion Technology Ltd.'nin markalarıdır; ürün görselleri ve teknik veriler üreticiye aittir. Online satışlar magaza.atalarmakina.com üzerinden gerçekleştirilir; fiyat, stok ve kampanyalar için mağaza sayfası geçerlidir.`;

export function waLink(message: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUM}&text=${encodeURIComponent(message)}`;
}
// WhatsApp'ta hazır gelen mesaj (Emre'nin kararı, 2026-12-31): "Merhaba ePropulsion Ekibi! … hakkında bilgi alabilir miyim?"
export const WA_GREETING = 'Merhaba ePropulsion Ekibi!';
export const waAsk = (topic: string) => waLink(`${WA_GREETING} ${topic} hakkında bilgi alabilir miyim?`);
export const WA_GENERAL = waAsk('ePropulsion motorlar');
export const waProduct = (name: string) => waAsk(`ePropulsion ${name}`);

export const productUrl = (slug: string) => `/urun/${slug}`;
export const storeUrl = (path: string) => STORE + path;
