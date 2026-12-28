// Yapay zekâ asistanı birim testleri: kişisel veri gizleme, bağlantı denetimi, araçlar, sistem metni, konuşma döngüsü (sahte API),
// kayıtlar (geçici klasör), uçlar ve yönetim sayfası. Ağ kullanılmaz.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { redactInfo, redactPii, safeHref, parseMarkdownLight, wantsHuman, handoffText, validRef, blocksText } from '@/lib/asistan/metin';
import { runTool, searchProducts, catalogLines, getGuide } from '@/lib/asistan/araclar';
import { systemPrompt, buildRequest, clientTools, WELCOME } from '@/lib/asistan/istem';
import { costOf, budgetReached, assistantEnabled, adminPassword, DEFAULT_MODEL, FALLBACK_MODEL } from '@/lib/asistan/ayar';
import { runTurn, BUDGET_TEXT, FALLBACK_TEXT } from '@/lib/asistan/sohbet';
import * as S from '@/lib/asistan/kayit';
import { prepareMessage, streamMessage, history, markHuman, widgetConfig, validateMessage } from '@/lib/asistan/hizmet';
import { fallbackPrices } from '@/lib/prices';
import { PRODUCTS } from '@/lib/products';
import { livePosts } from '@/lib/blog';
import { GET as adminGET } from '@/app/yonetim/asistan/route';
import { GET as apiGET, POST as apiPOST } from '@/app/api/asistan/[islem]/route';

let fails = 0, passes = 0;
function ok(cond: unknown, msg: string) { if (cond) passes++; else { fails++; console.log('  ✗ ' + msg); } }

const DIR = mkdtempSync(join(tmpdir(), 'asistan-test-'));
const env: Record<string, string> = { ASISTAN: '1', ANTHROPIC_API_KEY: 'test-anahtar', ASISTAN_KAYIT: DIR, ASISTAN_GUNLUK_LIMIT_USD: '3' };
const prices = fallbackPrices();

/** Sahte Anthropic API: sıradaki yanıtları JSON olarak döndürür, gelen istekleri kaydeder. */
function fakeApi(replies: any[]) {
  const calls: any[] = [];
  const impl = (async (_url: string, init: any) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    const r = replies.shift();
    if (r && r.status) return new Response(JSON.stringify({ error: { message: r.message || 'hata' } }), { status: r.status, headers: { 'content-type': 'application/json' } });
    return new Response(JSON.stringify(r || { content: [{ type: 'text', text: 'Tamam.' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }), { headers: { 'content-type': 'application/json' } });
  }) as unknown as typeof fetch;
  return { impl, calls };
}

async function main() {
  // ---------------------------------------------------------------- Gizleme
  ok(redactPii('Numaram 0532 123 45 67, ararsanız sevinirim') === 'Numaram [telefon], ararsanız sevinirim', 'telefon gizlenir');
  ok(redactPii('ali.veli@ornek.com adresine yazın').startsWith('[e-posta]'), 'e-posta gizlenir');
  ok(redactPii('Adım Mehmet Kaya, 3,3 m şişme botum var').includes('[ad]'), 'ad gizlenir');
  const tech = 'Spirit 1.0 Plus 1 kW 3 HP, 1.276 Wh, 48 V, ayna 38 cm, 330 cm bot, Navy 6.0 Evo, 12 V şarj, 2,5 HP benzinli';
  ok(redactPii(tech) === tech, `teknik metin değişmez: ${redactPii(tech)}`);
  ok(!redactInfo('Spirit 2 kaç km gider?').changed, 'sıradan soru gizlenmez');
  ok(redactPii('Merhaba Spirit, bot 290') === 'Merhaba Spirit, bot 290', 'model adı ad sayılmaz');

  // ---------------------------------------------------------------- Bağlantılar ve Markdown
  ok(safeHref('/urun/spirit-2')?.href === '/urun/spirit-2', 'ürün bağlantısı');
  ok(safeHref('/rehber/saft-boyu-nasil-secilir')?.external === false, 'rehber bağlantısı');
  ok(safeHref('/teklif') && safeHref('/gizlilik#asistan'), 'teklif ve gizlilik');
  ok(safeHref('//evil.com/x') === null && safeHref('javascript:alert(1)') === null && safeHref('/admin') === null, 'tehlikeli/bilinmeyen bağlantı düz metin');
  ok(safeHref('https://magaza.atalarmakina.com/x')?.external === true, 'mağaza bağlantısı her zaman izinli');
  ok(safeHref('https://kotu.example/x') === null && (safeHref as any)('https://kotu.example/x', ['kotu.example'])?.external === true, 'dış bağlantı yalnız web sonucundaki alan adına');
  const md = parseMarkdownLight('**Kalın** ve [Spirit 2](/urun/spirit-2)\n\n- bir\n- iki\n\n<script>x</script>');
  ok(md.length === 3 && md[1].t === 'ul' && blocksText(md).includes('<script>x</script>'), 'Markdown: liste, HTML düz metin');
  ok(wantsHuman('Gerçek bir kişiyle görüşmek istiyorum') && !wantsHuman('Spirit 2 kaç kilo?'), 'temsilci isteği algısı');
  ok(handoffText('E-ABC234').includes('Görüşme no: E-ABC234') && !handoffText('x').includes('Görüşme'), 'WhatsApp hazır mesajı');
  ok(validRef('E-ABC234') && !validRef('P-ABC234'), 'görüşme no biçimi');
  {
    const { clientIp } = await import('@/lib/asistan/istek');
    const h = (o: Record<string, string>) => new Headers(o);
    ok(clientIp(h({ 'x-forwarded-for': '6.6.6.6, 203.0.113.9' }), {}) === '203.0.113.9', 'IP: XFF zincirinin sağdaki (vekilin yazdığı) değeri');
    ok(clientIp(h({ 'x-forwarded-for': '1.2.3.4', 'cf-connecting-ip': '9.9.9.9' }), {}) === '1.2.3.4', 'IP: uydurma CF-Connecting-IP yok sayılır');
    ok(clientIp(h({ 'x-forwarded-for': '1.2.3.4', 'cf-connecting-ip': '9.9.9.9' }), { ASISTAN_CLOUDFLARE: '1' }) === '9.9.9.9', 'IP: Cloudflare ayarıyla CF-Connecting-IP');
    ok(clientIp(h({ 'x-forwarded-for': 'kotu-deger' }), {}) === 'yok' && clientIp(h({ 'x-forwarded-for': '1.2.3.4:5678' }), {}) === '1.2.3.4', 'IP: geçersiz değer ve port');
  }

  // ---------------------------------------------------------------- Araçlar
  const sp = runTool('get_product', { slug: 'spirit-2' }, prices) as any;
  ok(sp.name === 'ePropulsion Spirit 2' && sp.url === '/urun/spirit-2' && sp.variants.length === 3 && sp.variants.every((v: any) => v.buy_url.startsWith('https://magaza.atalarmakina.com/')), 'get_product: varyantlar ve satın alma bağlantısı');
  ok(/TL/.test(sp.variants[0].price) && /Stok/.test(sp.variants[0].stock), 'get_product: fiyat ve stok metni');
  ok((runTool('get_product', { slug: 'yok' }, prices) as any).error, 'olmayan ürün hata');
  ok(searchProducts('kano', prices).some((p) => p.slug === 'vaquita' || p.slug === 'elite'), 'arama: kano');
  ok(searchProducts('hidrojenerasyon', prices).length > 0, 'arama: hidrojenerasyon');
  ok((runTool('search_products', { query: 'x' }, prices) as any).error, 'kısa arama sözcüğü reddedilir');
  const live = livePosts();
  if (live.length) ok(!('error' in getGuide(live[0].slug)), 'yayındaki rehber okunur');
  ok(catalogLines().split('\n').length === PRODUCTS.length, 'katalogda her ürün bir satır');

  // ---------------------------------------------------------------- Sistem metni
  const sys = systemPrompt();
  ok(!/torqeedo/i.test(sys), 'sistem metninde rakip adı yok');
  ok(!/İzmir|izmir/.test(sys), 'sistem metninde İzmir yok');
  ok(/yapay zekâ asistanı/.test(sys) && /kişisel bilgi isteme/i.test(sys), 'kimlik ve kişisel veri kuralı');
  ok(!/PEKA|peşin kaça/i.test(sys + WELCOME), 'asistana isim verilmez');
  ok(sys.includes('spirit-1-plus') && sys.includes('Şişme bot'), 'katalog ve tekne tipi önerileri sistem metninde');
  ok(!/\d{1,3}\.\d{3},\d{2} TL/.test(sys), 'sistem metninde fiyat yok (fiyat araçtan gelir)');
  const req = buildRequest({ model: DEFAULT_MODEL, messages: [{ role: 'user', content: 'Merhaba' }] });
  ok(req.tools.some((t: any) => t.name === 'web_search') && req.tools.some((t: any) => t.name === 'web_fetch'), 'web araçları istekte');
  ok(req.messages[0].content[0].cache_control && (req.system[0] as any).cache_control, 'önbellek noktaları');
  ok(clientTools().every((t) => t.input_schema.type === 'object'), 'araç şemaları');

  // ---------------------------------------------------------------- Maliyet
  const c = costOf({ input_tokens: 1_000_000, output_tokens: 100_000, server_tool_use: { web_search_requests: 2 } }, { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1, search: 0.01 });
  ok(Math.abs(c.usd - 3.02) < 1e-9 && c.searches === 2, `maliyet hesabı (${c.usd})`);
  ok(budgetReached(3, 3) && !budgetReached(2.99, 3) && budgetReached(0, 0), 'bütçe kapısı');
  ok(!assistantEnabled({}) && !assistantEnabled({ ASISTAN: '1' }) && assistantEnabled({ ASISTAN: '1', ANTHROPIC_API_KEY: 'x' }), 'açma koşulu');
  ok(adminPassword({ ASISTAN_YONETIM_SIFRE: 'kisa' }) === '' && adminPassword({ ASISTAN_YONETIM_SIFRE: 'yeterince-uzun-sifre' }) !== '', 'yönetim şifresi en az 12 karakter');

  // ---------------------------------------------------------------- Konuşma döngüsü (sahte API)
  let spent = 0;
  const spend = { today: async () => spent, add: async (x: any) => { spent += x.usd; } };
  {
    const api = fakeApi([
      { content: [{ type: 'text', text: 'Bakıyorum.' }, { type: 'tool_use', id: 't1', name: 'get_product', input: { slug: 'spirit-1-plus' } }], stop_reason: 'tool_use', usage: { input_tokens: 100, output_tokens: 20 } },
      { content: [{ type: 'text', text: '3,3 m şişme bot için [Spirit 1.0 Plus](/urun/spirit-1-plus) uygun.' }], stop_reason: 'end_turn', usage: { input_tokens: 200, output_tokens: 30 } },
    ]);
    const events: string[] = [];
    const r = await runTurn({ userText: '330 şişme botuma hangi motor? Numaram 05321234567', emit: (e) => events.push(e), spend, prices, fetchImpl: api.impl, env });
    ok(r.text.includes('Spirit 1.0 Plus') && r.meta.rounds === 2, 'araç döngüsü yanıtı');
    ok(api.calls.length === 2 && !JSON.stringify(api.calls[0].messages).includes('05321234567') && JSON.stringify(api.calls[0].messages).includes('[telefon]'), 'modele kişisel bilgi gitmez');
    const tr = api.calls[1].messages[api.calls[1].messages.length - 1].content[0];
    ok(tr.type === 'tool_result' && tr.content.includes('"slug":"spirit-1-plus"'), 'araç sonucu modele döner');
    ok(events.includes('status') && events.includes('delta'), 'durum ve metin olayları');
    ok(spent > 0, 'harcama yazılır');
  }
  {
    const api = fakeApi([{ content: [{ type: 'tool_use', id: 'h1', name: 'show_human_contact', input: {} }], stop_reason: 'tool_use', usage: {} }, { content: [{ type: 'text', text: 'WhatsApp ile yazabilirsiniz.' }], stop_reason: 'end_turn', usage: {} }]);
    let handed = false;
    const r = await runTurn({ userText: 'yetkiliyle görüşeyim', spend, prices, fetchImpl: api.impl, env, onHandoff: async () => { handed = true; } });
    ok(handed && r.meta.handoff, 'temsilci aracı');
  }
  {
    const api = fakeApi([{ status: 404, message: 'model not found' }, { content: [{ type: 'text', text: 'Yanıt.' }], stop_reason: 'end_turn', usage: {} }]);
    const r = await runTurn({ userText: 'Merhaba', spend, prices, fetchImpl: api.impl, env });
    ok(r.text === 'Yanıt.' && api.calls[1].model === FALLBACK_MODEL, 'model reddedilirse yedek model');
  }
  {
    const api = fakeApi([{ status: 400, message: 'web_search tool not supported' }, { content: [{ type: 'text', text: 'Web olmadan.' }], stop_reason: 'end_turn', usage: {} }]);
    const r = await runTurn({ userText: 'Merhaba', spend, prices, fetchImpl: api.impl, env: { ...env, ASISTAN_EFFORT: 'none' } });
    ok(r.text === 'Web olmadan.' && !api.calls[1].tools.some((t: any) => t.name === 'web_search'), 'web araçları reddedilirse web olmadan devam');
  }
  {
    const api = fakeApi([]);
    const r = await runTurn({ userText: 'Merhaba', spend: { today: async () => 5, add: async () => {} }, prices, fetchImpl: api.impl, env });
    ok(r.text === BUDGET_TEXT && api.calls.length === 0, 'tavan doluysa API çağrılmaz');
  }
  {
    const api = fakeApi([{ status: 500 }]);
    let threw = false;
    try { await runTurn({ userText: 'Merhaba', spend, prices, fetchImpl: api.impl, env }); } catch { threw = true; }
    ok(threw, 'API hatası yukarı iletilir (uç hazır metni gösterir)');
  }

  // ---------------------------------------------------------------- Kayıt ve uçlar
  process.env.ASISTAN_KAYIT = DIR;
  S.resetStoreForTests();
  S.resetSpendCache();
  ok(validateMessage({ text: '' }).error && validateMessage({ text: 'a'.repeat(1001) }).error && validateMessage({ text: 'x', cid: 'kötü' }).error, 'mesaj doğrulama');
  ok((await prepareMessage({ text: 'x' }, '1.1.1.1', {})).status === 404, 'kapalıyken mesaj 404');
  ok(!widgetConfig({}).enabled && widgetConfig(env).enabled, 'pencere ayarı');
  const prep: any = await prepareMessage({ text: 'Spirit 2 kaç kilo? Mailim a@b.co', path: '/urun/spirit-2?x=1' }, '1.1.1.1', env);
  ok(prep.status === 200 && prep.token && prep.conv.path === '/urun/spirit-2', 'yeni konuşma');
  const api = fakeApi([{ content: [{ type: 'text', text: 'Spirit 2 motoru yaklaşık 11 kg.' }], stop_reason: 'end_turn', usage: { input_tokens: 50, output_tokens: 10 } }]);
  const evs: [string, any][] = [];
  await streamMessage(prep, (e, d) => evs.push([e, d]), { fetchImpl: api.impl, env, prices });
  ok(evs[0][0] === 'meta' && evs[0][1].cid === prep.token && evs.some(([e]) => e === 'redacted') && evs.some(([e]) => e === 'done'), 'akış olayları');
  const files = readdirSync(join(DIR, 'sohbet'));
  ok(files.length === 1 && !files[0].includes(prep.token), 'dosya adı belirteç değil özeti');
  const saved = readFileSync(join(DIR, 'sohbet', files[0]), 'utf8');
  ok(!saved.includes('a@b.co') && saved.includes('[e-posta]') && saved.includes('11 kg'), 'kayda gizlenmiş metin yazılır');
  ok(!saved.includes('1.1.1.1'), 'IP adresi kaydedilmez');
  const h: any = await history(prep.token, '1.1.1.1', env);
  ok(h.status === 200 && h.data.messages.length === 2 && h.data.messages[0].redacted, 'geçmiş');
  ok((await history('A'.repeat(43), '1.1.1.1', env)).status === 404, 'bilinmeyen konuşma 404');
  ok((await markHuman({ cid: prep.token }, '1.1.1.1', env)).status === 200, 'temsilci işareti');
  ok((await S.spendOn()) > 0, 'günlük harcama dosyada');
  // tavan doluysa API çağrılmaz, hazır metin
  const prep2: any = await prepareMessage({ cid: prep.token, text: 'bir soru daha' }, '1.1.1.1', env);
  const api2 = fakeApi([]);
  const evs2: string[] = [];
  await streamMessage(prep2, (e) => evs2.push(e), { fetchImpl: api2.impl, env: { ...env, ASISTAN_GUNLUK_LIMIT_USD: '0' }, prices });
  ok(api2.calls.length === 0 && evs2.includes('budget'), 'uçta bütçe kapısı');
  // API hatası: hazır metin + WhatsApp
  const prep3: any = await prepareMessage({ cid: prep.token, text: 'üçüncü soru' }, '1.1.1.1', env);
  const evs3: [string, any][] = [];
  await streamMessage(prep3, (e, d) => evs3.push([e, d]), { fetchImpl: fakeApi([{ status: 500 }]).impl, env, prices });
  ok(evs3.some(([e, d]) => e === 'error' && d.message === FALLBACK_TEXT) && evs3.some(([e, d]) => e === 'handoff' && d.wa.includes('api.whatsapp.com')), 'hata: hazır metin ve WhatsApp');
  // hız sınırı
  let limited = false;
  for (let i = 0; i < 25; i++) if ((await prepareMessage({ text: 'x' }, '9.9.9.9', env)).status === 429) limited = true;
  ok(limited, 'IP başına hız sınırı');
  // saklama süresi
  ok((await S.cleanup(Date.now() + 91 * 86400_000)) >= 1, 'süresi dolan yazışma silinir');

  // ---------------------------------------------------------------- HTTP uçları (route.ts)
  process.env.ASISTAN = '';
  const durum = await apiGET(new Request('https://epropulsionmotor.com/api/asistan/durum'), { params: Promise.resolve({ islem: 'durum' }) });
  ok(JSON.stringify(await durum.json()) === '{"enabled":false}', 'durum: kapalı');
  const offPost = await apiPOST(new Request('https://epropulsionmotor.com/api/asistan/mesaj', { method: 'POST', headers: { origin: 'https://epropulsionmotor.com', host: 'epropulsionmotor.com' }, body: '{"text":"x"}' }), { params: Promise.resolve({ islem: 'mesaj' }) });
  ok(offPost.status === 404, 'kapalıyken mesaj 404 (gövde okunmadan)');
  process.env.ASISTAN = '1';
  process.env.ANTHROPIC_API_KEY = 'test-anahtar';
  const cross = await apiPOST(new Request('https://epropulsionmotor.com/api/asistan/mesaj', { method: 'POST', headers: { origin: 'https://evil.example', host: 'epropulsionmotor.com' }, body: '{"text":"x"}' }), { params: Promise.resolve({ islem: 'mesaj' }) });
  ok(cross.status === 403, 'başka kökenden POST reddedilir');
  const big = await apiPOST(new Request('https://epropulsionmotor.com/api/asistan/mesaj', { method: 'POST', headers: { origin: 'https://epropulsionmotor.com', host: 'epropulsionmotor.com' }, body: JSON.stringify({ text: 'x'.repeat(9000) }) }), { params: Promise.resolve({ islem: 'mesaj' }) });
  ok(big.status === 400, 'büyük gövde reddedilir');
  const bigCl = await apiPOST(new Request('https://epropulsionmotor.com/api/asistan/mesaj', { method: 'POST', headers: { origin: 'https://epropulsionmotor.com', host: 'epropulsionmotor.com', 'content-length': '50000000' }, body: '{"text":"x"}' }), { params: Promise.resolve({ islem: 'mesaj' }) });
  ok(bigCl.status === 400, 'büyük Content-Length okunmadan reddedilir');
  process.env.ASISTAN = '';

  // ---------------------------------------------------------------- Yönetim sayfası
  process.env.ASISTAN_YONETIM_SIFRE = '';
  ok((await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan'))).status === 404, 'şifre tanımsızsa yönetim kapalı');
  process.env.ASISTAN_YONETIM_SIFRE = 'deneme-sifresi-uzun';
  const noAuth = await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan'));
  ok(noAuth.status === 401 && (noAuth.headers.get('www-authenticate') || '').startsWith('Basic'), 'şifresiz 401');
  const bad = await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: { authorization: `Basic ${Buffer.from('yonetim:yanlis').toString('base64')}` } }));
  ok(bad.status === 401, 'yanlış şifre 401');
  const auth = { authorization: `Basic ${Buffer.from('yonetim:deneme-sifresi-uzun').toString('base64')}` };
  // yeni bir yazışma (temizlikte silinmedi) — listeyi doldur
  S.resetStoreForTests();
  const p4: any = await prepareMessage({ text: 'Navy 3 <script>alert(1)</script> hangi teknelere?' }, '2.2.2.2', env);
  await streamMessage(p4, () => {}, { fetchImpl: fakeApi([{ content: [{ type: 'text', text: 'Yanıt' }], stop_reason: 'end_turn', usage: {} }]).impl, env, prices });
  const listRes = await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: auth }));
  const listHtml = await listRes.text();
  ok(listRes.status === 200 && listHtml.includes(p4.conv.ref) && !listHtml.includes('<script>alert') && listHtml.includes('&lt;script&gt;'), 'yönetim listesi, HTML kaçışlı');
  ok((listRes.headers.get('x-robots-tag') || '').includes('noindex') && listRes.headers.get('cache-control') === 'no-store', 'yönetim: noindex, no-store');
  const det = await adminGET(new Request(`https://epropulsionmotor.com/yonetim/asistan?id=${p4.conv.id}`, { headers: auth }));
  ok(det.status === 200 && (await det.text()).includes('Yanıt'), 'yazışma ayrıntısı');
  ok((await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan?id=../../etc', { headers: auth }))).status === 404, 'geçersiz kimlik 404');
  const wrong = { 'x-forwarded-for': '7.7.7.7', authorization: `Basic ${Buffer.from('yonetim:yanlis-sifre').toString('base64')}` };
  let blocked = false;
  for (let i = 0; i < 12; i++) if ((await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: wrong }))).status === 429) blocked = true;
  ok(blocked, 'hatalı deneme sınırı');
  const afterBlock = await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: { ...auth, 'x-forwarded-for': '7.7.7.7' } }));
  ok(afterBlock.status === 429, 'sınır dolunca doğru şifre de denetlenmez (429)');
  const spoof = await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: { ...wrong, 'x-forwarded-for': '5.5.5.5, 7.7.7.7', 'cf-connecting-ip': '4.4.4.4' } }));
  ok(spoof.status === 429, 'uydurma XFF/CF başlığıyla sınır aşılamaz');
  ok((await adminGET(new Request('https://epropulsionmotor.com/yonetim/asistan', { headers: { 'x-forwarded-for': '8.8.8.8' } }))).status === 401, 'şifresiz açılış hatalı deneme sayılmaz');

  rmSync(DIR, { recursive: true, force: true });
  console.log(`Asistan testleri: ${passes} geçti, ${fails} başarısız`);
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.log('  ✗ asistan testleri çöktü: ' + (e?.stack || e)); process.exit(1); });
