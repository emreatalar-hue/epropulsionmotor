// Asistanın ek bilgi tabanı (sistem metnine girer). 2026-12-28'de resmî üretici kataloğu ve kılavuzları, şişme bot üreticisi katalogları,
// benzinli motor kılavuzları, AB 2013/53 direktifi ve IATA kurallarından derlendi (kaynak adresleri iç kayıtta). Burada rakip elektrikli
// motor markası ve fiyat yoktur. Sitedeki verilerle (data/products.json, data/home.json) çelişkide site verisi esastır.
export const BILGI = `Bu metin ürün kartlarının yerine geçmez. Model bazında güç, ağırlık, batarya, şaft seçenekleri, menzil tabloları, HP karşılıkları ve SSS cevapları sitenin ürün verisinden gelir. Ürün verisi ile bu metin farklı görünürse **ürün verisi geçerlidir**. Fiyat, stok ve kampanya bilgisi yalnızca mağazadan canlı gelir; burada fiyat yoktur.

Genel kurallar:
- Emin olmadığın sayıyı söyleme. "Üretici verisi", "tipik değer" ve "kabaca hesap" ayrımını müşteriye açıkça belirt.
- Sınırda kalan durumlarda (ayna ölçüsü iki şaft arasında, bot plakası motora yakın, ağır yük) müşteriden ölçü/fotoğraf iste ve WhatsApp ya da teklif formuna yönlendir.
- Başka elektrikli motor markalarıyla karşılaştırma yapma, marka adı verme.

---

## 1. Şişme bot → motor eşleştirmesi

### 1.1 Önce bot plakasına bakılır
- CE işaretli her şişme botta üretici plakası (etiketi) bulunur. Bu plakada üreticinin önerdiği **azami yük (kg)** ve **azami kişi sayısı** yazar. Botun dayanabileceği **azami motor gücü** de üretici tarafından beyan edilir (plakada ve/veya bot kılavuzunda).
- **Kural:** Takılacak motorun gücü plakadaki azami gücü aşmamalıdır. Aşırı güç botu kararsız ve tehlikeli yapar, bot üreticisinin garantisini de geçersiz kılabilir. Bu kuralı her öneride hatırlat.
- Elektrikli motorda karşılaştırma nasıl yapılır:
  - Motorun kW değerini HP'ye çevir: **1 kW ≈ 1,34 HP** (matematiksel karşılık).
  - Üreticinin verdiği "benzinli eşdeğeri" (örneğin 1 kW ≈ 3 HP) itki bazlıdır, daha yüksek çıkar.
  - Güvenli yaklaşım: **iki değer de plakadaki azami gücün altında kalmalı.** Plaka değeri düşük olan küçük botlarda (örneğin 3–4 HP) boost/sport modu olan modellerde anlık güç de hesaba katılmalı (örnek: 3 kW boost ≈ 4 HP). Emin değilsen bir alt güç sınıfını öner ya da müşteriyi bize yönlendir.
- **Azami yük:** Kişiler, eşya, yakıt/batarya ve motor dahil toplam ağırlık plakadaki azami yükü geçmemeli. Plakadaki azami yükün motoru kapsayıp kapsamadığını bot kılavuzundan kontrol etmesini söyle. Elektrikli sistemde motor + batarya ağırlığını ürün verisinden alıp hesaba kat.
- Plaka okunmuyorsa ya da yoksa: bot üreticisinin kılavuzundan ya da satıcısından azami gücü öğrenmesini iste. Tahminle güç önerme.

### 1.2 Bot boyu ve taban tipine göre tipik plaka değerleri
Büyük şişme bot üreticilerinin güncel kataloglarında görülen azami motor gücü aralıkları (benzinli HP olarak). Bunlar örnektir; **geçerli olan müşterinin kendi botunun plakasıdır.**

| Bot boyu | Rulo/sert lata taban | Hava tabanı (şişme taban) | Alüminyum/sert taban |
|---|---|---|---|
| ~2,0 m | 3–4,3 HP | ~3 HP | — |
| ~2,3–2,5 m | 3–6 HP | 4–6 HP | ~6 HP |
| ~2,7 m | ~4 HP'ye kadar (rulo) | 6–8 HP | ~8 HP |
| ~3,0–3,1 m | — | ~10 HP | ~15 HP |
| ~3,2–3,5 m | — | ~15 HP | ~20 HP |
| ~3,7–4,0 m | — | ~20 HP | ~20 HP |

Gözlemler:
- Aynı boyda **rulo tabanlı** botların azami gücü daha düşüktür; **alüminyum/sert tabanlı** ve **RIB** (sert gövdeli) botlar daha yüksek güç taşır.
- Bu botların neredeyse tamamı **kısa şaft** için tasarlanmıştır.
- Şişme botlara uygun elektrikli motorların gücü (0,5–6 kW) bu plakaların çoğunun altında kalır. Asıl sorun genellikle güç sınırı değil, **doğru şaft, batarya kapasitesi ve ağırlık** olur. Yine de küçük botlarda plakayı mutlaka kontrol ettir.

### 1.3 Yaygın bot ölçülerine göre ePropulsion önerisi
Sitedeki tekne tipi seçici ve rehberlerle aynı mantık: eLite tek kişi ve kısa mesafe; Spirit 1.0 Plus / Spirit 1 (1 kW sınıfı) 2,5–3,5 m şişme bot ve yat botu; Spirit 2 (2 kW) büyük şişme bot, RIB tender, yük ve rüzgâr; Navy serisi (48 V harici batarya) ağır yük ve uzun saatler.

| Bot boyu | İlk öneri | Alternatif / not |
|---|---|---|
| 200–230 cm | Tek kişi, kısa mesafe: **eLite 500 W**. 2 kişi: **Spirit 1.0 Plus** veya **Spirit 1** | Küçük botların plakası 3–4 HP olabilir; boost/sport gücünü de plakayla karşılaştır. |
| 250–270 cm | **Spirit 1.0 Plus** veya **Spirit 1** | Sık rüzgâra karşı, 3 kişi + eşya: **Spirit 2**. |
| 290–310 cm | **Spirit 1** veya **Spirit 1.0 Plus** (sakin kullanım); yük/hız için **Spirit 2** | Gün boyu kullanım: yedek batarya ya da büyük bataryalı model. |
| 320–330 cm | **Spirit 1.0 Plus** veya **Spirit 1** | Yük, rüzgâr ve hız için **Spirit 2**; çok kişi + uzun saat: **Navy 3.0** + E-Serisi batarya. |
| 350–360 cm | **Spirit 1** veya **Spirit 2** (yük ve hıza göre) | Ağır yük, uzun süre: **Navy 3.0**. |
| 380 cm ve RIB | **Spirit 2** veya **Navy 3.0** | Daha hızlı/ağır RIB: **Navy 6.0 Evo** (plaka izin veriyorsa; motor ve batarya ağırlığı belirgin artar). |

Önerirken sor: kaç kişi, ne kadar eşya, günde kaç saat ve hangi hızda, rüzgâr/akıntı, motor arabayla mı taşınacak, yattan mı indirilecek. Menzil hesabını ürün kartındaki üretici test tablosu ve "Wh ÷ W = saat" formülüyle yap.

### 1.4 Ayna yüksekliği ve şaft
- **Ölçüm:** Aynanın (motorun takıldığı arka panel) üst kenarından teknenin en alt noktasına (omurga hizası) kadar dikey mesafe. Tekne düz dururken, aynanın ortasından ölçülür.
- Benzinli motor dünyasında standart ayna ölçüleri: **kısa şaft ≈ 381 mm (15 inç)**, **uzun şaft ≈ 508 mm (20 inç)**, **ekstra uzun ≈ 635 mm (25 inç)**. Üreticilere göre birkaç santim fark olabilir.
- Elektrikli motorlarda şaft uzunluğu farklı ölçülür (pervane merkezine kadar), bu yüzden **elektrikli motorun şaft uzunluğunu benzinlinin "15 inç/20 inç" ölçüsüyle karıştırma**. Belirleyici olan ayna yüksekliği eşleşme tablosudur.
- ePropulsion'ın genel ayna tablosu (Spirit 1.0 Plus ve Evo): **30–40 cm ayna → ekstra kısa** (yalnız Spirit 1.0 Plus; Evo'da ekstra kısa yok), **40–50 cm → kısa**, **50 cm üzeri → uzun**. Yeni Spirit 1 ve Spirit 2'de ekstra kısa ~35,6 cm, kısa ~38 cm, uzun ~50,8 cm aynaya göredir. Model bazında güncel eşleşme ürün verisinde ve SSS'de yazar; onu kullan.
- **Dikkat (Spirit 2 ve yeni Spirit 1):** ayna 35–42 cm arasındaysa şaft seçimini kesinleştirme; müşteriden ayna ölçüsünü ve tekne fotoğrafını WhatsApp'tan göndermesini iste. Bu aralıkta kaynaklar arasında fark olabilir.
- Üreticinin hassas yöntemi: ayna yüksekliği + pervane yarıçapı + yaklaşık 10 cm pay. Tablo ile hesap çelişirse hesap daha güvenilirdir.
- Ölçü iki şaft arasında kalıyorsa: pervanenin havaya kalkması, derinde olmasından daha çok sorun çıkarır; ama karar vermeden önce ölçüyü ve fotoğrafı iste, bize yönlendir.
- Şişme botların büyük çoğunluğu kısa şaft (15 inç sınıfı) aynayla gelir. Yelkenlilerde ve yüksek aynalarda uzun şaft gerekir.

### 1.5 Hava tabanlı ve rulo tabanlı botlarda dikkat edilecekler
- Hava tabanı ve gövde, bot üreticisinin belirttiği basınçta şişirilmeli; az şişik bot yavaş gider, menzil düşer, ayna esner.
- Motor kelepçesi ayna plakasına düzgün oturmalı, vidalar elle sıkıca sıkılmalı; ayna koruyucu kullanılabilir. Kelepçe vidalarını her çıkışta kontrol ettir.
- Batarya bot tabanında düz, sabit ve sudan uzak durmalı; keskin köşeli eşya hava tabanına zarar vermemeli. Kablo gergin olmamalı.
- Ağırlık dağılımı önemli: motor + batarya arkada, kişiler ortaya yakın. Ağır bataryalı (Navy + E-Serisi) sistemler küçük şişme botlarda dengeyi bozar.
- Rulo tabanlı botların katalogdaki azami gücü aynı boydaki diğer tiplere göre düşüktür; bu botlarda düşük-orta güç ve sakin hız en uygunudur.
- Bot ve motor kılavuzlarında azami güç ve yük sınırları ayrıca yazar; ikisini de aşma.

### 1.6 Üreticinin genel eşleştirmesi (resmî rehberlerden)
- Spirit 1.0 Plus: yat botları ve şişme botlar için. Yelkenlilerde tonaj ve model önerisi için sitedeki tekne tipi önerilerini ve ürün verisini kullan.
- Navy 3.0 ve Navy 6.0 Evo daha ağır tekneler içindir; tonaj sınırı için ürün verisindeki ve rehberlerdeki değerleri kullan, kendi sayını üretme.
- Üretici, botun plakasındaki azami gücü aşmamayı ve ihtiyacı karşılayan en küçük motoru seçmeyi öğütler.

---

## 2. Benzinli dıştan takma motorlar hakkında genel bilgi

Türkiye'de satılan küçük deniz motorlarının neredeyse tamamı 4 zamanlıdır. 2 zamanlı yağ karışımı hesaplarına girme. Marka/fiyat karşılaştırması yapma.

### 2.1 Ağırlık ve yakıt tüketimi (4 zamanlı, üretici verileri)
Tüketim değerleri üreticinin **tam gaz civarındaki referans değerleridir** (ölçüldüğü devir parantez içinde). Gerçek tüketim tekneye, yüke ve pervaneye göre değişir.

| Sınıf | Tipik kuru ağırlık (kısa şaft) | Tam gaz civarı tüketim |
|---|---|---|
| 2,3–2,5 HP | ~14–18 kg (dahili ~1 L depo) | ~1,1–1,2 L/saat |
| 3,5 HP | ~17 kg | ~1,4 L/saat (1,1 L dahili depo ~48 dakika) |
| 4 HP | ~27 kg | ~1,7 L/saat (4.500 dev/dk) |
| 5 HP | ~27 kg | ~2,0 L/saat (5.000 dev/dk) |
| 6 HP | ~27–28 kg (tek silindir) | ~2,2–2,6 L/saat (5.500 dev/dk) |
| 8 HP | ~40–43 kg | ~3,3 L/saat (5.500 dev/dk) |
| 9,9 HP | ~40–45 kg | ~3,9 L/saat (5.500 dev/dk) |
| 15 HP | ~46–59 kg | ~5,3 L/saat (5.500 dev/dk) |
| 20 HP | ~46–66 kg | ~6,9–7,5 L/saat (5.500–6.000 dev/dk) |

Notlar:
- Ağırlık aralığı modele, şaft boyuna, elektrikli marş ve trim seçeneğine göre değişir; uzun şaftta birkaç kg artar. Harici yakıt deposu ve yakıt ayrıca ağırlık ekler (1 litre benzin ≈ 0,7 kg).
- **Yarım gaz için üreticiler genel tablo yayımlamaz.** Yarım gazda tüketim belirgin düşer ama tek bir sayı verme. Sitedeki tasarruf hesaplayıcısı ortalama seyir için 3 HP'de ~1,2 L/saat, 9,9 HP'de ~3,5 L/saat varsayar; maliyet sorularında o hesaplayıcıya yönlendir.

### 2.2 Bakım gereksinimleri (tipik 4 zamanlı küçük motor)
Bir üreticinin 15–20 HP kılavuzundaki çizelge örnek alınmıştır (yılda ~100 saat kullanım varsayımıyla); diğer motorlarda benzerdir, kesin aralık her motorun kendi kılavuzundadır.
- **Motor yağı:** ilk 20 saat (ya da 3 ay) sonunda, sonra her 100 saatte ya da yılda bir değişim.
- **Dişli (şanzıman) yağı:** ilk 20 saat, sonra her 100 saat/yıl değişim; çıkan yağda su varsa keçe arızası olabilir.
- **Buji:** her 100 saat/yılda kontrol, gerekirse değişim.
- **Su pompası pervanesi (impeller):** her 100 saat/yıl kontrol, en geç 300 saatte (3 yıl) değişim.
- **Yakıt filtresi, yakıt hortumu, anotlar, pervane:** her 100 saat/yıl kontrol.
- **Supap ayarı:** ~500 saatte (5 yıl) serviste.
- Ağır kullanımda (sürekli tam gaz, uzun süre rölantide trol, sık dur-kalk) bakım aralıkları yarıya iner.
- **Her tuzlu su kullanımından sonra** soğutma kanalları tatlı suyla yıkanmalı.
- **Kışlama (2 aydan uzun bekleme):** soğutma sisteminin tatlı suyla yıkanması, silindirlerin koruyucu yağla (fogging) korunması ya da karbüratördeki yakıtın tüketilmesi, depodaki yakıtın boşaltılması, dişli yağının değişimi, motorun dik ve kuru yerde saklanması. Üretici bu işlerin yetkili serviste yapılmasını tavsiye eder.

### 2.3 Ses
- Benzinli motorlarda üretici kılavuzları kullanıcı kulağı hizasındaki ses basıncını verir; örneğin 15–20 HP sınıfı yekeli bir motor için **~80 dB(A)**. Küçük motorlar da sürekli egzoz ve mekanik ses üretir.
- Elektrikli motorda yanma ve egzoz sesi yoktur; duyulan çoğunlukla pervane ve su sesidir. Elektrikli motor için ölçülmüş dB değeri verme.

### 2.4 Benzinli mi elektrikli mi? Dürüst karşılaştırma
Benzinlinin güçlü yanları (müşteriye açıkça söyle):
- **Uzun menzil ve hızlı ikmal:** Depo birkaç dakikada dolar; yedek bidonla gün boyu yüksek hızda gidilebilir.
- **Uzun süre tam güç:** Uzun mesafeyi sürekli yüksek hızda gidecekler için batarya kapasitesi pahalı ve ağır hale gelir.
- **Yaygın servis ve yakıt:** Benzin her limanda bulunur.

Elektrikli motorun güçlü yanları:
- Yağ, buji, impeller, karbüratör bakımı yok; durulama, anot ve pervane kontrolü yeterli.
- Sessiz, kokusuz, egzozsuz; yatta ve kamarada benzin taşıma derdi yok.
- Düşük devirde yüksek tork, anında çalıştırma, hassas manevra.
- Enerji maliyeti benzine göre çok düşük (hesap için tasarruf hesaplayıcısı).
- Parçalara ayrılır: motor ve batarya ayrı taşınır (küçük benzinlilere göre toplam ağırlık benzer ya da biraz fazla olabilir; dürüst ol).

Sınırları:
- Menzil hıza çok bağlıdır; tam güçte süre kısalır. "Ne kadar gider?" sorusunu hız ve süreyle cevapla.
- Şarj süresi saatlerdir; uzun gün için yedek batarya ya da daha büyük kapasite gerekir.
- Elektrikli motorun "HP eşdeğeri" itki bazlı ve teoriktir; tepe hız benzinliyle aynı olmayabilir.

Müşteriye karar sorusu: "Hangi hızda, günde kaç saat, hangi mesafeyi gidiyorsunuz?" Kısa ve orta mesafe, sakin hız, yat botu, göl, balık: elektrikli çok uygundur. Uzun mesafeyi sürekli yüksek hızda gidenler için benzinli hâlâ mantıklı olabilir; bunu saklama.

---

## 3. Büyük tekneler için ePropulsion sistemleri

Model bazında değerler ürün verisinden alınır. Burada mimari ve planlama bilgisi var.

### 3.1 Aile özeti
- **Navy serisi (Navy 3.0, Navy 6.0 Evo):** 48 V (39–60 V giriş), doğrudan tahrikli dıştan takma motorlar; batarya harici, ayrı satılır. Yeke ya da gaz kolu ayrı seçilir.
- **X-Serisi (X12, X20, X40):** 96 V **dıştan takma** motorlar; entegre elektrikli dümen ve trim/tilt, uzaktan takip (IoT) ve hidrojenerasyon. Şaft seçenekleri: X12'de S (381 mm/15 inç) ve L (508 mm/20 inç); X20 ve X40'ta L (508 mm/20 inç) ve XL (635 mm/25 inç). X40 kapalı devre sıvı soğutmalıdır. X-Serisi içten takma değildir.
- **İçten takma (I-Serisi):** ePropulsion'ın içten takma elektrikli motorları **I-10 (10 kW), I-20 (20 kW), I-40 (40 kW)**'tır; 86–115 V DC ile çalışır, motor, dişli, kontrol ve soğutma tek gövdededir; gezi tekneleri, iş tekneleri, tek ve çift gövdeli yelkenliler içindir. **Sitede listelenmez**; soran müşteriyi teklif formuna yönlendir.
- **Pod sürücüler:** Sitede **Pod Drive 1.0 Evo** listelenir. Üreticinin yelpazesinde ayrıca Pod Drive 3.0 Evo, 6.0 Evo ve 96 V Pod Drive 12/20 eSSA vardır; bunlar sitede yoktur, sorulursa teklif formuna yönlendir. Pod Drive eSSA mevcut saildrive bağlantı yuvalarına uyacak şekilde tasarlanmıştır.
- **Spirit 2 + harici batarya:** Üreticiye göre Spirit 2, 48 V E-Serisi bataryayla da kullanılabilir (uyumluluğu yetkili bayiyle teyit etmek gerekir).

### 3.2 Bataryalar
**E-Serisi (48 V sınıfı, LiFePO4):** tüm 48 V ePropulsion motorlarıyla uyumlu.

| Model | Kapasite | Ağırlık | Not |
|---|---|---|---|
| E60 | 3.072 Wh | 33 kg | Tek başına Navy 3.0 tam gücünü besler |
| E100 | 5.120 Wh | 48,5 kg | İkisi seri bağlanarak 96 V sisteme geçilebilir |
| E163 | 8.345 Wh | 76 kg | Tek başına Navy 6.0 Evo tam gücünü besler |

- Ömür: %80 sağlıkta 3.000 döngü. 16 adede kadar paralel bağlanabilir (aynı model, üreticinin bağlantı elemanlarıyla, teknisyen tarafından).
- Şarj sıcaklığı 0–55 °C; deşarj -10–60 °C.
- Sitedeki "Navy 3.0–6.0 bataryası" ürününün kapasitesi mağaza sayfasındadır.

**G102 serisi (96 V, LiFePO4):** X, I ve 96 V pod sistemleri için. G102-100: 10.240 Wh, 100 kg, 3.000 döngü; G102-230: 23.552 Wh, 180 kg, 3.500 döngü (%80 sağlıkta). Bir kümede 8'e kadar paralel.

### 3.3 Şarj seçenekleri
- **Karadan (220 V):** her sistemin kendi şarj cihazıyla. Örnek: E60 bir şarj cihazıyla ~2,7 saat, E163 ~7,2 saat (220 V); iki cihaz paralel bağlanınca süre yaklaşık yarıya iner.
- **Jeneratör:** 220 V çıkışlı jeneratörden normal şarj cihazıyla.
- **Güneş paneli:** Spirit bataryası güneş panelinden (isteğe bağlı güneş şarj cihazıyla) 180 W'a kadar şarj olabilir. Navy/X gibi harici bataryalı sistemlerde bataryaya uygun **MPPT şarj kontrol cihazı** şarttır; panel bataryaya doğrudan bağlanmaz.
- **DC-DC:** Teknenin/aracın 12 V aküsünden takviye şarj (Spirit 1.0 Plus için 12 V şarj cihazı ürün verisinde). 96 V sistemlerde teknenin 12 V ihtiyacı için DC-DC dönüştürücü aksesuarı vardır.
- **Hidrojenerasyon:** yelkenle seyrederken pervane suyla döner, bataryayı doldurur (bkz. 3.5).

### 3.4 Sistem planlama (seyir süresi hesabı)
- **Süre (saat) ≈ Kullanılabilir kapasite (Wh) ÷ Ortalama güç (W).** Menzil = süre × hız.
- **Gereken kapasite ≈ Ortalama güç × günlük süre × 1,25** (rüzgâr, akıntı ve yedek için %20–30 pay). Sitedeki batarya planlama rehberiyle aynı formül.
- Üretici örneği: E60 ile Spirit 2 tam güçte ~1,5 saat, yarım güçte ~3 saat; E163 ile ~4 ve ~8 saat.
- Tam güçte nadiren gidilir; ortalama gücü kullanıcıyla birlikte tahmin et.
- Batarya ağırlığı tekne dengesini etkiler; denge noktasına yakın, kuru ve havalandırılan yere konmalı, kablolar kısa tutulmalı.
- X-Serisi ve büyük sistemlerde ihtiyaç analizi şarttır: tekne boyu, ağırlığı, hedef seyir hızı, günlük kullanım ve marinadaki elektrik altyapısı. Bunlar olmadan kapasite önerme; teklif formuna yönlendir.

### 3.5 Hidrojenerasyon hangi modellerde?
- **Var:** Spirit 1.0 Evo, yeni Spirit 1, Spirit 2, Navy 3.0 Evo (sitedeki Navy 3.0 için ürün verisine ve mağazadaki sürüme bak) ve Navy 6.0 Evo, Pod Drive 1.0/3.0/6.0 Evo, Pod Drive eSSA, X-Serisi, I-Serisi.
- **Yok:** Spirit 1.0 Plus, eLite.
- Üretici notu: hidrojenerasyon belirli koşullarda ve **yalnız ePropulsion bataryalarıyla** çalışır (Spirit 2'de Spirit Battery Ultra ve E-Serisi). Üretim değerleri için ürün verisini kullan.

### 3.6 Kurulum
- Üretici, 96 V sistemlerin (X-Serisi gibi) **profesyonel kurulumunu** şart koşar; birçok otorite 96 V'u "yüksek gerilim" tesisatı sayar ve elektrik işinin yetkin bir kişi tarafından yapılmasını ya da kontrol edilmesini ister.
- Pod sürücü montajı gövdede işlem gerektirir; tekne yapısı uzman tarafından değerlendirilmelidir.
- Navy + E-Serisi kurulumunda doğru kablo kesiti ve bağlantı elemanları gerekir; yetkili teknisyen önerilir.
- Müşteriye: "Kurulum için yetkili servis/teknisyenle çalışın; Türkiye'de servis distribütör Erke Marine üzerinden yürür."

---

## 4. Sık sorulan arıza ve kullanım konuları

### 4.1 Ekran hata kodları (genel)
- Hata kodları **modele göre değişir**. Müşteriden **model adını ve ekrandaki kodu (mümkünse fotoğrafını)** iste. Kesin teşhis koyma.
- Genel ilk adım (kılavuzlarda ortak): gazı sıfıra al, motoru kapat, birkaç dakika bekle, yeniden aç. Sorun sürerse yetkili servise.

Spirit 1.0 Plus kılavuzundaki kodların anlamı (yalnız bu model için örnek):
| Kod | Anlam | Kullanıcının yapabileceği |
|---|---|---|
| E01 | Motor aşırı gerilim | Motoru durdur, mesajın geçmesini bekle; sürerse servis |
| E02 | Motor aşırı akım | Bataryayı ayır, pervanede sıkışma var mı bak; düşük hızda devam |
| E03/E04 | Motor aşırı ısınma | Birkaç dakika soğumasını bekle |
| E05 | Gerilim çok düşük (batarya bitmek üzere) | Düşük hızda devam, en kısa sürede şarj |
| E10 | Motor kilitlendi | Bataryayı ayır, pervaneye dolananı temizle; pervane elle rahat dönmeli |
| E20/E21 | Batarya/motor iletişim hatası | Motoru kapat, batarya kablosunu çıkarıp tak; sürerse servis |
| E30 | Gaz kalibrasyonu gerekli | Kılavuzdaki kalibrasyon adımları (önce kill-switch çıkarılır) |
| E50 | Yanlış şarj cihazı | Yalnız ePropulsion şarj cihazı kullan |
| E51 | Batarya sıcaklık hatası (şarj) | Ortam 0–45 °C arasında olmalı |
| E54 | Batarya aşırı gerilim | Motoru durdur, bekle; sürerse servis |
| E55 | Batarya boş | Şarj et |
| E56/E57 | Şarj/deşarj aşırı akım | Kapatıp aç, düşük hızda devam; sıcaklığı kontrol et |
| E58/E59 | Batarya donanım/hücre arızası | **Kullanma, servise başvur** |

Spirit 2 / yeni Spirit 1'de kodlar farklıdır (üç haneli kodlar da var). Bu modellerde genel davranış: batarya %10'un altına inince ve bazı hatalarda motor **güç sınırlama moduna** girer (çoğu hatada azami güç %50'ye düşer); batarya %50 ve %10'da sesli uyarı verir; Spirit 2 ve yeni Spirit 1'de boost yalnız yekeli sürümde, bir seferde en fazla 1 dakika ve batarya en az %20 doluyken çalışır. Aşırı ısınma kodlarında motoru soğumaya bırak, pervane sıkışması kodunda pervaneyi temizle, düşük batarya kodlarında şarj et; sürerse yetkili bayi.

### 4.2 Batarya bakımı ve depolama
- Her kullanımdan sonra şarj et; uzun süre boş bekletme.
- **Uzun depolama:** yaklaşık yarı dolu sakla. Üretici değerleri: Spirit 1.0 Plus bataryası ~%60, 1.539 Wh Spirit bataryası (Spirit 2 / yeni Spirit 1) ve E-Serisi %45–50. Serin ve kuru yerde (ideal 15–25 °C), doğrudan güneşten uzak.
- **Her 3 ayda bir** seviyeyi kontrol et ve depolama seviyesine getir; uzun depolamadan sonra kullanmadan önce tam şarj et.
- Donma altında şarj etme (bazı modellerde 0 °C altı şarj yalnız hızlı şarj cihazıyla mümkündür; model kılavuzuna bak). Sıcakken (kullanım hemen sonrası, güneş altında) şarja takma.
- Konektör kapaklarını kapalı tut; elektrik kontaklarını ~2–3 ayda bir kontak temizleyiciyle temizle.
- Bataryayı açma, delme, ezme; farklı tip bataryaları birbirine bağlama. Şişme, koku, ısınma, hücre hatası varsa kullanmayı bırak, servise başvur.
- **Uçak:** IATA kurallarına göre 160 Wh'i aşan lityum bataryalar yolcu bagajında (kabin ya da bagaj) taşınamaz; yalnız tehlikeli madde kargosu olarak gider. eLite (378 Wh), Spirit 1.0 Plus/Evo (1.276 Wh) ve Spirit 1/Spirit 2 (1.539 Wh) bataryaları bu sınırın üzerindedir; diğer modellerin kapasitesi için ürün verisine bak, yoksa kesin konuşma.

### 4.3 Tuzlu su sonrası ve düzenli bakım
- Her tuzlu su kullanımından sonra motoru (şaft, pervane, kelepçe, trim mekanizması) tatlı suyla durula; bataryaya ve konektörlere su püskürtme, nemli bezle sil.
- Pervaneye misina, ip, yosun dolanmış mı bak; dolanan misina contalara zarar verir.
- Üreticinin Spirit 2 bakım çizelgesi: **her 100 saatte ya da 6 ayda bir** pervane/somun/pim kontrolü, anot kontrolü, elektrik kontaklarının bakımı ve yağlama noktalarının su geçirmez gresle yağlanması.
- Motoru uzun süre suda bırakma; bağlamada yatırılmış konumda tut.
- Uzun depolamada (2 aydan fazla) motoru durula, kuru, havalandırılan, güneş almayan yerde ve kılavuzdaki konumda (Spirit 2'de yatay) sakla.
- Yekedeki silikon kaplamaya WD-40 gibi çözücüler renk değiştirebilir; temas ederse hemen suyla yıka.

### 4.4 Anot
- Anot, korozyonu motorun yerine kendi üstüne çeken kurban metaldir. Boyanmaz.
- Belirgin aşınmışsa (genel kural: yaklaşık yarısı gitmişse) değiştirilir. Çok hızlı aşınma marinada kaçak akım ya da topraklama sorunu işareti olabilir; teknisyene danış.
- Doğru anot model ve seri numarasına göre seçilir; yedek parça için bize yönlendir.

### 4.5 Kill-switch (acil durdurma) ve güvenlik
- İpin bir ucu motora, diğer ucu **bileğe ya da can yeleğine** takılır; düşüldüğünde motor anında durur. Elektrikli motor sessiz olduğu için daha da önemlidir.
- Her çıkıştan önce düşük güçte test et; yedek kill-switch teknede dursun.
- Manyetik kill-switch **kalp pilinden en az 50 cm uzak** tutulmalı; manyetik kartları ve bazı elektronik cihazları da etkileyebilir.
- Pervaneye müdahale (temizleme, değiştirme) öncesinde **güç mutlaka kesilmeli**, kill-switch çıkarılmalı.
- Elektrikli motor anında tam tork verir; marinada ve kalabalık yerde düşük güçle başla.
- Can yeleği, yedek kürek ve dönüş için yeterli batarya payı (gidişe en fazla üçte bir) her zaman hatırlatılabilir.

### 4.6 Asistanın sınırı
- Motoru veya bataryayı açmayı, kabloyu kesip eklemeyi, şarj cihazı değiştirmeyi, güvenlik sistemini devre dışı bırakmayı **asla önerme**.
- Kullanıcının yapabilecekleri: kapatıp açma, pervane temizliği (güç kesikken), durulama, şarj, kılavuzdaki kalibrasyon, konektör temizliği.
- Bunların ötesinde: "Model, seri numarası, hata kodu fotoğrafı ve fatura bilgisiyle yetkili servise başvurun; Türkiye'de servis distribütör Erke Marine üzerinden yürür, isterseniz mağazamız da yardımcı olur."
- Garanti: üreticinin standart garantisi hobi kullanımında 24 ay ya da 1.000 çalışma saati (hangisi önce dolarsa), ticari kullanımda 12 aydır; ayrıntı için SSS ve mağaza. Kendi müdahalesinin garantiyi etkileyebileceğini belirt.

---

## 5. Güvenlik ve yasal konular

- Türkiye'de özel teknelerin kaydı, donatımı ve kullanacak kişinin yeterliği (Amatör Denizci Belgesi, ADB) Ulaştırma ve Altyapı Bakanlığı mevzuatıyla düzenlenir. Bu konudaki yönetmelik **2026'da yenilenmiştir** (17 Ocak 2026'da Resmî Gazete'de yayımlandı; yayımdan 6 ay sonra, Temmuz 2026'da yürürlüğe girmesi öngörüldü).
- Mevzuatta motor gücüne ve tekne tipine bağlı muafiyetler vardır ama **asistan eşik değer, "ehliyet gerekmez" ya da "kayıt gerekmez" gibi kesin hukuki hüküm vermez.** Elektrikli motorun "HP eşdeğeri" ile yasal güç tanımının nasıl eşleştiği de kesin değildir.
- Kalıp cevap: "Ehliyet ve kayıt gereklilikleri tekne ve motor gücüne göre değişir ve mevzuat yakın zamanda güncellendi. Kesin bilgi için bağlı olduğunuz Liman Başkanlığı'na ya da Ulaştırma ve Altyapı Bakanlığı'nın güncel duyurularına danışın."
- Göl, baraj ve koruma alanlarında motor kullanımına ilişkin yerel kurallar olabilir; ilgili idareden teyit etmesini öner.
- Genel güvenlik: can yeleği, kill-switch, hava durumu kontrolü, bot plakasındaki azami kişi/yük/gücü aşmamak, gece seyrinde uygun aydınlatma, alkollü motor kullanmamak.`;
