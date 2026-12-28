# epropulsionmotor.com — Next.js

ePropulsion elektrikli tekne motorları sitesi. Next.js 16 (App Router), React 19, TypeScript.

## Kurulum

Node.js 20.9 veya üstü gerekir.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Yayına alma

### A) GitHub + Easypanel (sublueizmir.com ile aynı yapı)

**Yayın akışı:** GitHub'a gönderim → GitHub Actions: güvenlik denetimi + içerik denetimi + tüm testler + derleme + canlı sunucu denemesi + Docker görüntüsünün 1024 MB sınırla denenmesi → hepsi geçerse Easypanel'e sinyal → Easypanel kodu çeker, `Dockerfile` ile derler, kesintisiz yayınlar. Testlerden biri düşerse sinyal gitmez; site önceki hâliyle çalışır. Otomatik içerik görevleri (`AUTOMATION.md`) de bu yoldan geçer.

**1. GitHub:** `emreatalar-hue` hesabında yeni, boş bir depo açın: `epropulsionmotor` (Private önerilir; README eklemeden). Kod bu depoya gönderilir.

**2. Easypanel servis ayarları** (proje `batipro` → yeni servis `epropulsionmotor`, tür App):

| Bölüm | Alan | Değer |
|---|---|---|
| Kaynak → Git | Depo URL'si | `git@github.com:emreatalar-hue/epropulsionmotor.git` |
| | Dal / Yapı yolu | `main` / `/` |
| Derleme (Build) | Yöntem | **Dockerfile**, dosya `Dockerfile` |
| Ortam (Environment) | | `NEXT_PUBLIC_GA_ID=G-XXXX` (isteğe bağlı) |
| Depolama | | gerekmez (site kalıcı veri tutmaz) |
| Alan adları | | `epropulsionmotor.com` → port **3000**, HTTPS açık; `www.epropulsionmotor.com` → port **3000**, HTTPS açık (site kendisi çıplak alan adına yönlendirir) |
| Dağıtımlar | Otomatik dağıtım | **Kapalı** (yayını testlerden sonra GitHub Actions başlatır) |
| | Deploy Webhook | adresi kopyalayın → GitHub Secret `EASYPANEL_DEPLOY_URL` |
| Kaynaklar | Bellek sınırı | **1024 MB** (Dockerfile Node yığınını derlemede 768 MB, çalışırken 512 MB ile sınırlar; CI aynı görüntüyü 1024 MB sınırla dener) |

**3. GitHub ayarları** (depo → Settings):
1. *Deploy keys* → Add deploy key → başlık `Easypanel`, anahtar Easypanel'in Kaynak → Git altında gösterdiği `ssh-ed25519 …` satırı; "Allow write access" **işaretsiz**.
2. *Secrets and variables → Actions* → New repository secret → `EASYPANEL_DEPLOY_URL` = Easypanel Deploy Webhook adresi.
3. *Code security* → Dependabot alerts ve security updates açık.
4. `main` için "pull request zorunlu" kuralı açmayın (otomatik içerik görevleri doğrudan `main`'e gönderir; koruma yayından önce çalışan testlerdir).

**4. DNS:** `epropulsionmotor.com` ve `www` için A kaydı Easypanel sunucusunun IP'sine (sublueizmir.com ile aynı IP). Ad sunucularını ve MX kayıtlarını değiştirmeyin. SSL'i Easypanel DNS yönlendikten sonra otomatik alır. Şu an alan adında görünen WordPress kurulum ekranı, A kaydı değişince kaybolur.

**5. İlk yayın:** Easypanel'de servisi bir kez elle **Deploy** edin (ilk derleme 3–6 dk). Kayıtlarda `Compiled successfully` ve `next start` görünmeli. Sonraki güncellemeler GitHub Actions'taki **Yayınla** iş akışıyla gelir.

**6. Kontrol:**
- `https://epropulsionmotor.com/saglik` → `{"ok":true}`
- `https://www.epropulsionmotor.com` → `https://epropulsionmotor.com`
- Bir ürün sayfasında fiyat ve "Stokta / Stokta yok" görünür; "Teklif al" WhatsApp'ı açar.
- Google Search Console'a `https://epropulsionmotor.com/sitemap.xml` ekleyin; UptimeRobot gibi bir servise `/saglik` adresini ekleyin.

**Güvenlik güncellemeleri:** `.github/workflows/guncelle.yml` her gün Next.js/React yama sürümlerini kontrol eder; testlerden geçerse kaydedip yayınlar.

### A2) Vercel veya Docker'sız Node.js sunucusu

```bash
npm run build
npm start
```

Fiyat ve stoklar sunucuda `magaza.atalarmakina.com/xml-cikti/google_merchant2` adresinden okunur ve 30 dakikada bir kendiliğinden yenilenir. XML'e ulaşılamazsa `data/prices.json` kullanılır.

Eski statik sitedeki `.html` adresleri (`/urun/spirit-2.html` gibi) yeni adreslere kalıcı olarak yönlendirilir.

### B) Statik site (cPanel / PHP'li host)

```bash
NEXT_PUBLIC_PRICE_API=/api/fiyatlar.php npm run build:static
```

`out/` klasörünün içeriğini sunucuya yükleyin. Fiyatlar build anındaki fiyatlardır. `public/api/fiyatlar.php` sunucuda çalışıyorsa tarayıcıda canlı fiyat ve stokla güncellenir.

## Yasal ve güvenlik ayarları (lib/site.ts, next.config.ts)

- `COMPANY` (lib/site.ts): MERSİS no, ticaret sicil, merkez adresi, KEP adresi, meslek odası. 6563 sayılı Kanun ve KVKK için gereklidir; doldurulan alanlar altbilgi, İletişim ve Aydınlatma Metni'nde kendiliğinden görünür.
- `SHOW_OLD_PRICE` (lib/site.ts): üstü çizili "indirim öncesi" fiyat. Mevzuat, indirim öncesi fiyatın aynı kanaldaki son 10 günün en düşük fiyatı olmasını ister; mağaza XML'i bunu garanti etmediği için kapalıdır.
- `SITE_UPDATED` (lib/site.ts): sitemap'teki sayfa ve ürün güncelleme tarihi; içerik değişince güncelleyin.
- Güvenlik başlıkları (next.config.ts): HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy. İçerik Güvenlik Politikası (CSP) önce **Report-Only** modundadır; yayından birkaç gün sonra tarayıcı konsolunda CSP uyarısı yoksa başlığın adını `Content-Security-Policy` yapın.
- `.dockerignore`: statik kurulum için olan `public/api/fiyatlar.php` ve testler Docker görüntüsüne alınmaz.

## Ortam değişkenleri

| Değişken | Açıklama |
| --- | --- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 kimliği. Boşsa analitik yüklenmez; doluysa yalnızca çerez onayından sonra yüklenir. |
| `NEXT_PUBLIC_PRICE_API` | Yalnızca statik kurulumda: canlı fiyat adresi (ör. `/api/fiyatlar.php`). |

`.env.example` dosyasını `.env.local` olarak kopyalayıp doldurun.

## Yapay zekâ asistanı

Sağ altta, WhatsApp düğmesinin üstünde duran sohbet asistanı (pesinkaca.com'daki asistanın isimsiz uyarlaması; kod `lib/asistan/`,
`components/asistan/`, uçlar `app/api/asistan/[islem]`, yönetim `app/yonetim/asistan`). Anthropic Claude ile çalışır; ürün bilgisini,
canlı fiyat ve stoğu sitenin kendi verisinden alır, teknik ayrıntı için web araması yapabilir. Varsayılan **kapalıdır**.

Easypanel → servis → **Ortam** (Environment):

| Değişken | Açıklama |
| --- | --- |
| `ASISTAN` | `1` asistanı açar; başka değer/boş → düğme görünmez, uçlar 404. |
| `ANTHROPIC_API_KEY` | Anthropic API anahtarı (yalnız sunucuda; tarayıcıya gitmez). |
| `ASISTAN_GUNLUK_LIMIT_USD` | Günlük harcama tavanı (varsayılan `3`). Dolunca asistan susar, WhatsApp gösterilir. |
| `ASISTAN_YONETIM_SIFRE` | `/yonetim/asistan` sayfasının şifresi (en az 12 karakter; kullanıcı adı `yonetim`). Boşsa sayfa kapalı. |
| `ASISTAN_MODEL` | İsteğe bağlı model kimliği (varsayılan `lib/asistan/ayar.ts` → `DEFAULT_MODEL`). |
| `ASISTAN_SAKLAMA_GUN` | Yazışma saklama süresi, gün (varsayılan `90`). |

Easypanel → servis → **Depolama** (Mounts): **Volume** ekleyin, bağlama yolu `/app/kayit`. Yazışmalar ve günlük harcama buraya
yazılır; volume yoksa her yayında silinir (asistan yine çalışır). Yazışmalara yalnızca kişisel bilgileri gizlenmiş metin yazılır, IP adresi
saklanmaz. Kurallar ve gizlilik metni: `lib/asistan/istem.ts`, `components/legal.tsx` (#asistan).

## Klasörler

| Yol | İçerik |
| --- | --- |
| `app/` | Sayfalar: ana sayfa, `urun/[slug]` (23 ürün), `rehber` ve `rehber/[slug]`, `teklif`, iletişim, gizlilik, çerez politikası, 404, `api/fiyatlar`, sitemap, robots, manifest |
| `components/` | Menü, alt bilgi, çerez bandı, motor seçici, ürün ızgarası, tasarruf hesabı, fiyat/varyant kutusu, videolar |
| `lib/` | Site sabitleri (telefon, e-posta, linkler), ürün verisi, fiyat okuma ve biçimlendirme |
| `data/products.json` | Ürünler: metinler, teknik özellikler, varyantlar (mağaza yolları), sorular, videolar |
| `data/home.json` | Motor seçici, tasarruf hazır karşılaştırmaları, karşılaştırma tablosu, şaft rehberi, SSS |
| `content/rehber/` | Rehber yazıları (Markdown); `data/blog.json` buradan üretilir |
| `data/prices.json` | Yedek fiyatlar (XML okunamazsa) |
| `public/img/` | Fotoğraflar; ürün galerileri `public/img/p/` altında (1000×1000 webp, beyaz zemin) |
| `test/` | Test düzeneği |

### Ürün eklemek veya değiştirmek

`data/products.json` içine bir kayıt ekleyin. `variants[].path` mağazadaki ürün yoludur (`...-pmu1234`), `pid` de mağaza XML'indeki ürün kimliğidir (`1234`). Görselleri `public/img/p/` altına koyun ve `img` (ana görsel) ile `gallery` (ürün sayfasındaki tüm görseller, ilki ana görsel) alanlarını doldurun. Adı `-foto` ile biten görseller kullanım fotoğrafı sayılır ve kutuyu tam doldurur. Sayfa, sitemap ve ana sayfa kartı kendiliğinden oluşur.

Ürün görsellerinin kaynağı: ePropulsion resmi ürün kataloğu (epropulsion.com/parts-database) ve Fransız bayi Comptoir Nautique (Spirit 1.0 Plus / Evo, çanta).

### Rehber yazısı eklemek

`content/rehber/` altına bir `.md` dosyası koyun:

```
---
title: Yazı başlığı
slug: yazi-adresi
date: 2027-05-02
cat: Seçim rehberi
excerpt: Listede ve arama sonuçlarında görünen bir-iki cümlelik özet.
products: spirit-2, navy-3
---
Giriş paragrafı…

## Ara başlık
- madde
> İpucu kutusu
[bağlantı](/urun/spirit-2) ve **kalın** yazı
```

`npm run dev` ve `npm run build` yazıları kendiliğinden derler (elle: `npm run blog`). Kategoriler: Seçim rehberi, Batarya ve menzil, Bakım ve kullanım, Seyir ve rota, Teknik, Maliyet ve çevre.

**Zamanlanmış yayın:** tarihi gelmemiş yazı listede, sitemap'te ve adresinde görünmez; tarihi geldiğinde (Türkiye saatiyle 00.00) bir saat içinde kendiliğinden yayına girer. Henüz yayında olmayan bir yazıya verilen bağlantı o güne kadar düz metin olarak görünür. Statik kurulumda (B) yeni tarihli yazıların çıkması için siteyi yeniden derleyip yüklemek gerekir; bunu haftada bir yapmak yeterli.

### Teklif formu

Ürün sayfalarındaki "Teklif al" butonu, menüdeki "Teklif al" ve rehber yazılarının sonundaki buton aynı formu açar; ayrıca `/teklif` sayfası vardır. Formda ad ve telefon zorunlu, KVKK onayı gereklidir. Gönderilen tüm talepler WhatsApp'ta hazır mesaj olarak açılır ve `lib/site.ts` içindeki `WHATSAPP_NUM` hattına (+90 532 171 48 64) gider; numarayı değiştirmek için yalnızca orayı düzenleyin. Her gönderim Analytics'e `quote_submit` olayı olarak düşer.

### Otomatik içerik

Zamanlanmış görevler 2 günde bir rehber yazısı ekler, haftada bir yeni ürün fotoğrafı, YouTube videosu ve Instagram paylaşımı tarar, ayda iki kez benzin fiyatını günceller. Web'den kullanıcı yorumu toplanmaz (Ticari Reklam Yönetmeliği m.28/B). Her değişiklik `npm run validate` (bağımlılıksız içerik denetimi) ve ayrı bir kontrol ajanının onayından geçmeden gönderilmez; büyük değişiklikler site sahibine sorulur. Kurallar `AUTOMATION.md` dosyasındadır. Instagram paylaşımları `data/instagram.json` içinde tutulur; boşken ilgili bölüm sitede görünmez.

## Testler

Test araçları sitenin kurulumuna dahil değildir (sunucu derlemesini hafif tutmak için; GitHub Actions bunları kendisi kurar); yalnızca test çalıştıracağınız bilgisayarda bir kez kurun:

```bash
npm i --no-save esbuild playwright && npx playwright install chromium
npm test
```

İçerik denetimi ise bağımlılıksızdır: `npm run validate`.

`npm test` şunları yapar:

1. **Birim testleri:** Fiyat biçimi, XML ayrıştırma, stokta olan varyantın seçilmesi ve ürün verisinin bütünlüğü kontrol edilir. Veri bütünlüğü kapsamında görseller, ilgili ürünler, fiyatlar, 3 soru, mağaza yolları ve seçici önerileri denetlenir.
2. **Render ve hydrate:** Her sayfa sunucuda render edilip tarayıcıda hydrate edilir.
3. **Playwright, 81 sayfa × 2 ekran genişliği (1280 / 390 px), ana sayfa ayrıca 7 genişlikte (320–1440 px):** Her sayfada hydration hatası, konsol hatası, yatay taşma, kırık görsel, tek h1 ve kırık iç bağlantı aranır.
4. **Etkileşim testleri:**
   - Çerez bandı
   - Menü
   - Motor seçici
   - Kategori filtresi ve filtrenin hatırlanması
   - Tasarruf hesabı (sonuç elle doğrulandı)
   - SSS
   - Varyant seçiminde fiyat, stok ve link değişimi
   - Videolar
   - Ürün soruları
   - Telefonda içerik sırası

Rapor `test/out/report.txt` dosyasına yazılır.

Ayrıca:

```bash
npm run typecheck
npm run lint
npm run build
```
