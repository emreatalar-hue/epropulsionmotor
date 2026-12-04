# Otomatik içerik görevleri

Bu dosya, zamanlanmış görevlerin (Claude) siteye içerik eklerken uyacağı kuralları içerir. Görev her çalıştığında önce bu dosyayı okur.

Yayın akışı: değişiklik `main` dalına gönderilir → GitHub Actions testleri ve derlemeyi çalıştırır → hepsi geçerse Easypanel siteyi yeniden derleyip yayınlar (testlerden biri düşerse site eski hâliyle kalır). Göndermeden önce **her zaman** `node scripts/validate-content.mjs` çalıştırılır; hata varsa gönderilmez.

Commit mesajları Türkçe ve kısa olur (ör. `rehber: Spirit 2 ile göl gezisi`, `yorumlar: 2 yeni yorum`).

## 1. Rehber yazısı (2 günde bir)

- `content/rehber/` altına yeni bir `.md` dosyası ekle. Dosya adı: sıradaki numara + slug (ör. `53-....md`).
- Biçim README'deki "Rehber yazısı eklemek" bölümündeki gibidir. `date` = görevin çalıştığı gün (Türkiye saati), `YYYY-AA-GG`.
- Kategori şu altısından biri: Seçim rehberi, Batarya ve menzil, Bakım ve kullanım, Seyir ve rota, Teknik, Maliyet ve çevre. En az yazısı olan kategoriye öncelik ver.
- Konu, mevcut yazıların hiçbirinin tekrarı olmamalı (önce `data/blog.json` içindeki başlık ve slugları oku). Mevsime uygun konular tercih edilir.
- 300–450 kelime, Türkçe, sade ve bilgi veren bir dil. En az iki `##` ara başlık, en az bir liste, bir `>` ipucu kutusu.
- Teknik rakamlar yalnızca `data/products.json` içinden ya da ePropulsion'ın resmi kaynaklarından alınır; uydurma rakam, fiyat, test sonucu veya müşteri hikâyesi yazılmaz.
- `products:` alanına ilgili 1–3 ürün slugu yaz; metinde en az bir ürün sayfasına (`/urun/...`) ve bir başka rehber yazısına (`/rehber/...`) bağlantı ver.
- Başka sitelerden metin kopyalanmaz; tamamen özgün yazılır.

## 2. Haftalık içerik taraması

### Yeni fotoğraflar
- Kaynak: yalnızca ePropulsion'ın resmi siteleri ve ürün kataloğu (epropulsion.com) ile Erke Marine'in kendi materyalleri. Başka bayi siteleri ve kişisel/izinsiz fotoğraflar kullanılmaz.
- Ürün başına galeride en fazla 8 görsel. Var olan görselin aynısı ya da çok benzeri eklenmez.
- Görseller 1000×1000 webp'ye çevrilip `public/img/p/<slug>-<n>.webp` olarak kaydedilir; kullanım fotoğrafı ise adı `-foto` ile biter. `data/products.json` içinde ilgili ürünün `gallery` dizisine eklenir (ilk görsel değişmez).

### YouTube
- Kaynak: ePropulsion Technology resmi kanalı ve Erke Marine'in kendi kanalı.
- Videonun yayında ve yerleştirilebilir olduğu `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` ile doğrulanır.
- İlgili ürünün `videos` dizisine `{ "id": "...", "title": "Türkçe kısa başlık" }` olarak eklenir. Ürün başına en fazla 4 video.

### Instagram (@erkemarine)
- Yalnızca Erke Marine'in kendi hesabındaki herkese açık paylaşımlar. Erişilemiyorsa (giriş duvarı vb.) bu adım atlanır, zorlanmaz.
- Görsel `public/img/ig/<id>.webp` (600×600) olarak kaydedilir, `data/instagram.json` dizisine eklenir:
  `{ "id": "<kısa kod>", "url": "https://www.instagram.com/p/<kısa kod>/", "img": "<id>", "caption": "kısa Türkçe açıklama", "date": "YYYY-AA-GG", "products": ["spirit-2"] }`
- En yeni 24 paylaşım tutulur; eskileri listeden ve klasörden silinir.

### Kullanıcı yorumları — ŞU AN KAPALI

1 Ağustos 2026'dan beri Ticari Reklam ve Haksız Ticari Uygulamalar Yönetmeliği m.28/B, satın almayı doğrulayamayan platformlardan alınan yorumların yayımlanmasını ve doğrulanmamış yorumların reklamda kullanılmasını yasaklıyor. Bu yüzden web'den (forum, YouTube, Instagram, Google vb.) yorum **toplanmaz ve `data/reviews.json`'a eklenmez**. Site sahibi ileride yalnızca mağazanın doğrulanmış alıcı yorumlarını kullanmaya karar verirse bu bölüm yeniden yazılacak.

### Fotoğraf kaynağı sınırı

Fotoğraflar yalnızca epropulsion.com (üretici) ve Erke Marine'in kendi materyallerinden alınır; başka bayi sitelerinin fotoğrafları kullanılmaz (telif).

## 3. Benzin fiyatı (2 haftada bir)

- Tasarruf hesaplayıcısının varsayılan benzin fiyatı `data/fuel.json` dosyasındadır: `price` (TL/litre), `checked` (kontrol tarihi), `basis`, `source`.
- Güncel kurşunsuz benzin (95 oktan) pompa fiyatını güvenilir bir kaynaktan bul (akaryakıt dağıtım şirketlerinin resmi fiyat sayfaları ya da EPDK/haber kaynakları). İstanbul ve İzmir fiyatlarının ortalamasını al, tam sayıya yuvarla.
- Fiyat değişmişse `price`, `checked` ve `source`'u güncelle; değişmemişse yalnızca `checked`'i güncelle. Fiyatı bulamıyorsan dosyaya dokunma.
- Rehber yazılarındaki örnek hesaplar yazıldıkları tarihin fiyatıyla kalır; onları değiştirme.

## Görev raporu

Her çalışmanın sonunda kısa bir özet yazılır: ne eklendi (başlık, ürün, kaynak adresleri), neyin atlandığı ve nedeni. Hiçbir şey bulunamadıysa bu da belirtilir ve commit yapılmaz.
