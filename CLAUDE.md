# epropulsionmotor.com – çalışma kuralları

Çalışma dili Türkçedir; commit mesajları ve raporlar Türkçe yazılır. Kurulum ve yayın akışı `README.md`, otomatik içerik görevlerinin kuralları `AUTOMATION.md` dosyasındadır; ikisi de geçerlidir.

## Kontrol ve yayın
- **Teknik kontrol (`kontrol`), zorunlu:** her değişikliği, onu yapmamış taze bir ajan denetler; ONAY olmadan `main`'e gönderilmez.
- **İçerik ve ekran kontrolü (`icerik-ekran`), zorunlu:** ziyaretçiye görünen her değişiklikte `kontrol` ajanından ayrı, taze bir ajan daha çalışır: yazım, doğruluk, tutarlılık ve 320–1920 px görünüm. Yayın için iki ajanın da ONAY'ı gerekir.
- Gönderimden önce: `npm ci && npm i --no-save esbuild playwright && npx playwright install chromium && node scripts/validate-content.mjs && npm test && npm run build` (esbuild ve playwright bilerek package.json'da yoktur). `main`'e gönderim "Yayınla" iş akışını başlatır; testler geçerse site yayınlanır. "Yayında" yalnız iş akışı başarılı ve sayfa canlıda 200 ise yazılır.
- Küçük düzeltme yetkisi (Emre'nin kararı, 2026-12-24): yazım hatası, kırık bağlantı ve görünüm hatası (taşma, üst üste binme, okunmayan yazı) düzeltmeleri, `kontrol` ve `icerik-ekran` ajanlarının ikisi de ONAY verirse Emre'ye sorulmadan yayınlanır ve raporda bildirilir. Şunlar bu yetkinin dışındadır, her zaman Emre'ye sorulur: fiyat, stok mantığı, ödeme, kargo, yasal metin, içerik/ürün/sayfa silme, güvenlik ayarı, üyelik ve erişim kuralları, yeni özellik, tasarım değişikliği. Emin olunamayan her şey sorulur. Zamanlanmış içerik görevleri yalnız `AUTOMATION.md` bölüm 0'daki dosyalara dokunur ve aynı iki onayı alır.
