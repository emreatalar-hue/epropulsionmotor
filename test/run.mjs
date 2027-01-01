// Tüm siteyi test eder: birim testleri → sunucu render (SSR) → tarayıcıda hydrate → Playwright ile etkileşim testleri
// Çalıştırma: npm test   (gerekli: esbuild, react, react-dom, playwright + Chromium)
import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'test/out');
const NODE_PATHS = [join(ROOT, 'node_modules'), ...(process.env.NODE_PATH || '').split(':').filter(Boolean)];
const req = createRequire(join(ROOT, 'package.json'));
const tryReq = (m) => { for (const p of NODE_PATHS) { try { return createRequire(join(p, 'x.js'))(m); } catch { /* sonraki */ } } return req(m); };
const esbuild = tryReq('esbuild');
const { chromium } = tryReq('playwright');

const alias = {
  'next/link': join(ROOT, 'test/shims/next-link.tsx'),
  'next/image': join(ROOT, 'test/shims/next-image.tsx'),
  'next/navigation': join(ROOT, 'test/shims/next-navigation.ts'),
  'next/font/google': join(ROOT, 'test/shims/next-font-google.ts'),
  next: join(ROOT, 'test/shims/next.ts'),
};
const common = { bundle: true, jsx: 'automatic', alias, nodePaths: NODE_PATHS, tsconfig: join(ROOT, 'tsconfig.json'), logLevel: 'error' };

let failures = 0, passes = 0;
const results = [];
const check = (cond, msg) => { if (cond) passes++; else { failures++; results.push('✗ ' + msg); } };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// 1) Birim testleri
await esbuild.build({ ...common, entryPoints: [join(ROOT, 'test/unit.ts')], outfile: join(OUT, '.unit.cjs'), platform: 'node', format: 'cjs' });
try { console.log(execFileSync('node', [join(OUT, '.unit.cjs'), ROOT]).toString().trim()); }
catch (e) { console.log(e.stdout?.toString()); failures++; results.push('✗ birim testleri başarısız'); }

// 2) SSR
await esbuild.build({ ...common, entryPoints: [join(ROOT, 'test/ssr.tsx')], outfile: join(OUT, '.ssr.cjs'), platform: 'node', format: 'cjs',
  define: { 'process.env.NODE_ENV': '"production"' } });
console.log(execFileSync('node', [join(OUT, '.ssr.cjs'), OUT]).toString().trim());

// 3) Tarayıcı paketi (hydrate)
await esbuild.build({ ...common, entryPoints: [join(ROOT, 'test/client.tsx')], outfile: join(OUT, 'client.js'), platform: 'browser', format: 'iife',
  define: { 'process.env.NODE_ENV': '"development"', 'process.env.NEXT_PUBLIC_GA_ID': '""', 'process.env.NEXT_PUBLIC_PRICE_API': '""' } });

cpSync(join(ROOT, 'public'), OUT, { recursive: true });
writeFileSync(join(OUT, 'globals.css'), ':root{--font-montserrat:Montserrat}\n' + readFileSync(join(ROOT, 'app/globals.css'), 'utf8'));

// 4) Sunucu
const PORT = 4789;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: OUT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const BASE = `http://127.0.0.1:${PORT}`;

const BLOG = JSON.parse(readFileSync(join(ROOT, 'data/blog.json'), 'utf8'));
const LIVE = BLOG.filter((p) => Date.parse(`${p.date}T00:00:00+03:00`) <= Date.now());
const ROUTES = ['/', '/hakkimizda', '/iletisim', '/gizlilik', '/cerez-politikasi', '/404', '/rehber', '/teklif',
  ...JSON.parse(readFileSync(join(ROOT, 'data/products.json'), 'utf8')).map((p) => `/urun/${p.slug}`),
  ...LIVE.map((p) => `/rehber/${p.slug}`)];
const routeSet = new Set(ROUTES);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const EXTERNAL = /i\.ytimg\.com|youtube|googletagmanager|fonts\.g/;

async function openPage(route, width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !EXTERNAL.test(m.text()) && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  // sayfa yenilenirken iptal edilen (ERR_ABORTED) istekler hata sayılmaz; bağlantı hataları sayılır. Kırık görseller (404) ayrıca naturalWidth kontrolüyle yakalanır.
  page.on('requestfailed', (r) => { if (r.url().startsWith(BASE) && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) errors.push('istek başarısız: ' + r.url()); });
  const res = await page.goto(BASE + route + (route.endsWith('/') ? '' : '/'), { waitUntil: 'load' });
  await page.waitForFunction(() => window.__hydrated === true, null, { timeout: 10000 }).catch(() => errors.push('hydrate tamamlanmadı'));
  return { page, errors, status: res?.status() };
}

// 5) Her sayfa: render, hydrate, konsol hatası, taşma, iç bağlantılar, görseller
const internalLinks = new Set();
for (const route of ROUTES) {
  for (const width of [1280, 390]) {
    const { page, errors, status } = await openPage(route, width);
    check(status === 200, `${route} (${width}px) HTTP ${status}`);
    const hyd = await page.evaluate(() => window.__hydrationErrors);
    check(hyd.length === 0, `${route} (${width}px) hydration hatası: ${hyd.join(' | ').slice(0, 300)}`);
    check(errors.length === 0, `${route} (${width}px) konsol hatası: ${errors.join(' | ').slice(0, 300)}`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check(sw <= width, `${route} (${width}px) yatay taşma: ${sw}px`);
    if (width === 1280) {
      const links = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')));
      links.forEach((l) => internalLinks.add(l));
      const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => i.src.startsWith(location.origin) && i.complete && i.naturalWidth === 0).map((i) => i.src));
      check(broken.length === 0, `${route} kırık görsel: ${broken.join(', ')}`);
      const h1 = await page.$$eval('h1', (x) => x.length);
      check(h1 === 1, `${route} tek h1 (bulunan ${h1})`);
    }
    await page.close();
  }
}
for (const l of internalLinks) {
  const path = l.split('#')[0].replace(/\/$/, '') || '/';
  check(routeSet.has(path) || existsSync(join(OUT, path)), `iç bağlantı geçerli: ${l}`);
}

// 6) Ana sayfa etkileşimleri
{
  const { page, errors } = await openPage('/');
  check(await page.isVisible('.ck'), 'çerez bandı ilk ziyarette görünür');
  const ckBox = await page.$eval('.ck', (e) => e.getBoundingClientRect());
  check(ckBox.width <= 560 && ckBox.height <= 56, `çerez bandı küçük (${Math.round(ckBox.width)}×${Math.round(ckBox.height)})`);
  check(((await page.textContent('footer .copy')) || '').includes('© 2027'), 'en altta © 2027 satırı');
  await page.click('.ck-nec');
  check(!(await page.isVisible('.ck')), 'çerez bandı "Reddet" ile kapanır');
  check((await page.evaluate(() => localStorage.getItem('epm-consent'))) === 'nec', 'çerez tercihi kaydedilir');

  check(!(await page.$eval('#nav', (n) => n.classList.contains('s'))), 'menü üstte şeffaf');
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(150);
  check(await page.$eval('#nav', (n) => n.classList.contains('s')), 'menü kaydırınca beyaz');

  check((await page.textContent('#secici .rec h3')) === 'Spirit 1.0 Plus', 'seçici varsayılan öneri Spirit 1.0 Plus');
  await page.click('#secici .opt:has-text("Kano, kayak, SUP")');
  check((await page.textContent('#secici .rec h3')) === 'eLite 500 W', 'seçici: kano → eLite');
  await page.click('#secici .opt:has-text("Gezi teknesi")');
  check((await page.textContent('#secici .rec h3')) === 'X20', 'seçici: gezi → X20');
  check((await page.getAttribute('#secici .rec a.btn.p', 'href')) === '/urun/x20', 'seçici ürün linki');
  check(await page.isVisible('#secici .rec .qbtn'), 'seçici: doğrudan satın al yerine Teklif al (şaft seçimi ürün sayfasında)');
  check(((await page.textContent('#secici [role=status]')) || '').includes('X20'), 'seçici: öneri ekran okuyucuya duyurulur');
  check((await page.$$eval('#secici .opt', (x) => x.length)) === 10, 'seçicide 10 seçenek');

  const all = await page.$$eval('#urunler .card', (x) => x.length);
  check(all === 23, `ürün ızgarası 23 kart (bulunan ${all})`);
  const s2 = await page.textContent('#p-s2 .cprice');
  check(s2.includes('198.329,76 TL') && s2.includes('Stokta') && !s2.includes('Stokta yok'), 'Spirit 2 kartı stoktaki varyant fiyatıyla');
  await page.click('#urunler .f:has-text("Batarya & aksesuar")');
  const acc = await page.$$eval('#urunler .card', (x) => x.length);
  check(acc === 10, `aksesuar filtresi 10 kart (bulunan ${acc})`);
  await page.reload();
  await page.waitForFunction(() => window.__hydrated === true);
  await page.waitForTimeout(100);
  check((await page.$$eval('#urunler .card', (x) => x.length)) === 10, 'kategori filtresi yeniden yüklemede hatırlanır');
  check(!(await page.isVisible('.ck')), 'çerez bandı tekrar açılmaz');
  await page.click('#urunler .f:has-text("Tümü")');

  await page.click('#tasarruf .presets button:has-text("Navy 6.0 Evo")');
  check((await page.inputValue('#lph')) === '3.5' && (await page.inputValue('#kw')) === '4', 'tasarruf hazır karşılaştırma değerleri');
  const save1 = await page.textContent('#save');
  // 100 sa × 3,5 L × benzin + 8000; elektrik 100 × 4 × 1,1 × 3,5 = 1.540 (benzin fiyatı data/fuel.json'dan)
  const FUEL = JSON.parse(readFileSync(join(ROOT, 'data/fuel.json'), 'utf8'));
  const expSave = Math.round(100 * 3.5 * FUEL.price + 8000 - 1540);
  check(save1 === `${expSave.toLocaleString('tr-TR')} TL`, `tasarruf hesabı doğru (bulunan ${save1})`);
  await page.fill('#diff', String(expSave * 2));
  check((await page.textContent('#payback')) === '2 yıl', 'geri ödeme süresi');
  await page.fill('#hrs', '200');
  check((await page.textContent('#save')) !== save1, 'saat değişince hesap güncellenir');

  await page.click('#sss details:first-of-type summary');
  check(await page.$eval('#sss details', (d) => d.open), 'SSS açılır');
  check((await page.$$eval('#sss details', (x) => x.length)) === 20, 'SSS 20 soru');

  await page.click('footer button:has-text("Çerez ayarları")');
  check(await page.isVisible('.ck'), '"Çerez ayarları" bandı yeniden açar');
  check(errors.length === 0, 'ana sayfa etkileşim hataları: ' + errors.join(' | '));
  await page.close();
}

// 7) Ürün sayfası etkileşimleri
{
  const { page, errors } = await openPage('/urun/spirit-2');
  check((await page.textContent('.price .cur')) === '198.329,76 TL', 'Spirit 2 fiyat');
  check((await page.textContent('.var button[aria-pressed="true"]')) === 'Uzun şaft', 'Spirit 2 stoktaki uzun şaft seçili gelir');
  check((await page.textContent('.price .stk')) === 'Stokta', 'Spirit 2 uzun şaft stokta');
  check((await page.textContent('#buy')) === 'Satın al', 'stoktaysa "Satın al"');
  check(((await page.getAttribute('#buy', 'href')) || '').endsWith('pmu1221'), 'satın al linki uzun şaft');
  await page.click('.var button:has-text("Kısa şaft")');
  check((await page.textContent('.price .stk')).startsWith('Stokta yok'), 'kısa şaft stokta yok');
  check((await page.textContent('#buy')) === 'Mağazada incele', 'stok yoksa "Mağazada incele"');
  check(((await page.getAttribute('#buy', 'href')) || '').endsWith('pmu1219'), 'link kısa şafta döner');
  check((await page.$$eval('.gthumbs button', (x) => x.length)) === 4, 'Spirit 2 galerisinde 4 görsel');
  const src0 = await page.getAttribute('.pic img', 'src');
  await page.click('.pic .garr.r');
  const src1 = await page.getAttribute('.pic img', 'src');
  check(src0 !== src1 && (src1 || '').includes('spirit-2-2'), 'galeri sonraki ok ile değişir');
  check((await page.textContent('.gcnt')) === '2 / 4', 'galeri sayacı 2 / 4');
  await page.click('.gthumbs button:nth-child(4)');
  check(((await page.getAttribute('.pic img', 'src')) || '').includes('spirit-2-4') && (await page.getAttribute('.gthumbs button:nth-child(4)', 'aria-current')) === 'true', 'küçük resim tıklanınca seçilir');
  await page.click('.pic .garr.r');
  check(((await page.getAttribute('.pic img', 'src')) || '').includes('spirit-2-1'), 'galeri sonda başa döner');
  await page.click('.pic .gzoom');
  check(await page.isVisible('.glb'), 'görsele tıklayınca tam ekran açılır');
  await page.keyboard.press('ArrowRight');
  check((await page.textContent('.glb .gcnt')) === '2 / 4', 'tam ekranda klavye oku çalışır');
  await page.keyboard.press('Escape');
  check(!(await page.isVisible('.glb')), 'Esc tam ekranı kapatır');
  check((await page.$$eval('.pfaq details', (x) => x.length)) === 3, 'görsel altında 3 soru');
  await page.click('.pfaq details:nth-of-type(2) summary');
  check(await page.$eval('.pfaq details:nth-of-type(2)', (d) => d.open), 'ürün sorusu açılır');
  check((await page.$$eval('.yt', (x) => x.length)) === 2, 'Spirit 2 iki video');
  await page.click('.yt button >> nth=0');
  check(((await page.getAttribute('.yt iframe', 'src')) || '').includes('youtube-nocookie.com/embed/ZIYfsSSXXcE'), 'video tıklayınca youtube-nocookie yüklenir');
  check((await page.$$eval('.st tr', (x) => x.length)) >= 10, 'teknik özellik tablosu');
  check((await page.$$eval('.rel .card', (x) => x.length)) === 3, '3 ilgili ürün');
  check((await page.textContent('.cc')).includes('info@atalarmakina.com'), 'destek kartında e-posta');
  check(await page.$eval('#nav', (n) => n.classList.contains('s')), 'ürün sayfasında menü beyaz');
  check(errors.length === 0, 'ürün sayfası etkileşim hataları: ' + errors.join(' | '));
  await page.close();
}
{
  const { page } = await openPage('/urun/pod-drive-1-evo');
  check((await page.textContent('.price .cur')) === '211.356,35 TL' && !(await page.$('.price .old:not(:empty)')), 'Pod Drive: indirimli fiyat, hatalı eski fiyat gizli');
  await page.close();
}
{
  const { page } = await openPage('/urun/spirit-1-evo');
  check((await page.textContent('.pv .pick')) === 'Model', 'Spirit 1.0 Evo varyant etiketi "Model"');
  check((await page.$$eval('.var button', (x) => x.length)) === 4, 'Spirit 1.0 Evo 4 varyant');
  await page.close();
}
{
  // her genişlikte: logo görünür ve örtülmez, onay bandı küçük, yatay taşma yok
  for (const w of [320, 360, 390, 430, 768, 1024, 1440]) {
    const { page } = await openPage('/', w);
    const r = await page.evaluate(() => {
      const l = document.querySelector('nav .logo').getBoundingClientRect();
      const hit = document.elementFromPoint(l.left + Math.min(20, l.width / 2), l.top + l.height / 2);
      const ck = document.querySelector('.ck').getBoundingClientRect();
      const h1 = document.querySelector('.hero h1').getBoundingClientRect();
      const nb = document.querySelector('nav').getBoundingClientRect();
      const tb = document.querySelector('.topbar');
      const tbOver = tb ? Math.max(...[...tb.querySelectorAll('span')].filter((x) => x.offsetParent).map((x) => x.scrollWidth - x.clientWidth)) : 0;
      return { gap: h1.top - nb.bottom, tbOver, top: l.top, h: l.height, w: l.width, onLogo: !!hit && !!hit.closest('nav .logo'), ckH: ck.height, ckW: ck.width, sw: document.documentElement.scrollWidth };
    });
    check(r.top >= 0 && r.w > 60 && r.h > 10 && r.onLogo, `${w}px: logo tam görünür ve üstünde bir şey yok`);
    check(r.ckH <= (w <= 420 ? 92 : w < 600 ? 64 : 56) && r.ckW <= 560, `${w}px: onay bandı küçük (${Math.round(r.ckW)}×${Math.round(r.ckH)})`);
    check(r.sw <= w, `${w}px: ana sayfada yatay taşma yok (${r.sw})`);
    check(r.gap >= 12, `${w}px: başlık menünün altında kalmıyor (${Math.round(r.gap)})`);
    check(r.tbOver <= 0, `${w}px: üst bilgi çubuğu kesilmiyor`);
    await page.close();
  }
  // tüm sayfalarda görsel ve ikonlar (mobil ve masaüstü)
  for (const w of [360, 1280]) {
    for (const route of ROUTES.filter((r) => r !== '/404')) {
      const { page } = await openPage(route, w);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
        for (let k = 0; k < 2; k++) {
          await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
          await new Promise((r) => setTimeout(r, 250));
        }
      });
      const bad = await page.evaluate(() => {
        const out = [];
        for (const i of document.images) if (!i.closest('.glb') && !i.closest('[hidden]') && (!i.complete || i.naturalWidth === 0)) out.push('img ' + i.getAttribute('src'));
        for (const s of document.querySelectorAll('svg')) { const b = s.getBoundingClientRect(); const st = getComputedStyle(s); if (st.display !== 'none' && s.closest('[hidden]') == null && s.offsetParent !== null && (b.width === 0 || b.height === 0)) out.push('svg ' + (s.parentElement?.className || '')); }
        if (document.documentElement.scrollWidth > window.innerWidth) out.push('yatay taşma ' + document.documentElement.scrollWidth);
        return out;
      });
      check(bad.length === 0, `${route} ${w}px: tüm görseller, ikonlar yüklü, taşma yok ${bad.slice(0, 3).join(', ')}`);
      if (w === 360) {
        // sunucudaki yazı tipleri daha geniş olabilir: geniş bir yazı tipiyle de taşma ve kutudan taşan uzun metin aranır
        await page.addStyleTag({ content: '*{font-family:"DejaVu Sans",sans-serif!important}' });
        await page.waitForTimeout(50);
        const wide = await page.evaluate(() => {
          const out = [];
          if (document.documentElement.scrollWidth > window.innerWidth) out.push('sayfa ' + document.documentElement.scrollWidth);
          for (const e of document.querySelectorAll('main div, main p, main li, main dd, main td, footer div, footer p')) {
            const st = getComputedStyle(e);
            if (st.overflowX !== 'visible' || !e.offsetParent || e.closest('.scroll,.gthumbs,.yrs')) continue;
            if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) out.push((e.className || e.tagName) + ': ' + (e.textContent || '').trim().slice(0, 40));
          }
          return out;
        });
        check(wide.length === 0, `${route} 360px geniş yazı tipi: taşma yok ${wide.slice(0, 3).join(' | ')}`);
      }
      await page.close();
    }
  }
}
{
  // rakip karşılaştırması: yalnızca eşdeğeri olan ürünlerde, rakip adı geçmeden
  const { page } = await openPage('/urun/navy-3');
  check(await page.isVisible('#karsilastirma table.cmp'), 'Navy 3.0 rakip karşılaştırma tablosu');
  const html = (await page.content()).toLowerCase();
  check(!html.includes('torqeedo') && !/daha iyi|üstün/.test(await page.textContent('#karsilastirma')), 'karşılaştırmada rakip adı ve üstünlük sıfatı yok');
  const olc = await page.evaluate(() => {
    const w = document.querySelector('#karsilastirma .wrap'), n = document.querySelector('#karsilastirma .note'), s = document.querySelector('#karsilastirma .scroll');
    return { wrap: w.clientWidth, note: n.getBoundingClientRect().width, sw: s.scrollWidth, cw: s.clientWidth };
  });
  check(olc.note >= olc.wrap - 2, `karşılaştırma açıklaması sayfa genişliğinde (${Math.round(olc.note)}/${olc.wrap})`);
  check(olc.sw <= olc.cw + 1, `karşılaştırma tablosu yana taşmıyor (${olc.sw}/${olc.cw})`);
  await page.close();
  const { page: p3 } = await openPage('/urun/elite');
  check(((await p3.textContent('#karsilastirma')) || '').includes('karşılaştırma hazırlanmadı') && !/rakibi yok/i.test(await p3.textContent('#karsilastirma')) && !(await p3.$('#karsilastirma table')), 'eLite: karşılaştırma yok notu, üstünlük iddiası yok');
  await p3.close();
  const { page: p2 } = await openPage('/urun/vaquita');
  check(!(await p2.$('#karsilastirma')), 'eşdeğeri olmayan üründe karşılaştırma yok');
  await p2.close();
}
{
  // rehber listesi
  const { page } = await openPage('/rehber');
  const n = await page.$$eval('.bcard', (x) => x.length);
  check(n === LIVE.length && n >= 10, `rehber listesinde yayındaki ${LIVE.length} yazı (bulunan ${n})`);
  const future = BLOG.filter((p) => !LIVE.includes(p));
  const listed = await page.$$eval('.bcard h2 a', (as) => as.map((a) => a.getAttribute('href')));
  check(future.every((p) => !listed.includes(`/rehber/${p.slug}`)), 'gelecek tarihli yazılar listede yok');
  const dates = await page.$$eval('.bcard time', (t) => t.map((x) => x.getAttribute('datetime')));
  check(dates.every((d, i) => i === 0 || d <= dates[i - 1]), 'rehberler yeniden eskiye sıralı');
  await page.click('.filters .f:has-text("Maliyet ve çevre")');
  const cats = await page.$$eval('.bcard .k', (x) => x.map((e) => e.textContent));
  check(cats.length > 0 && cats.every((c) => c === 'Maliyet ve çevre'), 'rehber kategori filtresi');
  await page.close();
}
{
  // yazı sayfası: yayında olmayan yazıya bağlantı verilmez
  const p = LIVE.find((x) => x.slug === 'spirit-1-0-plus-spirit-1-spirit-2-karsilastirma') || LIVE[0];
  const { page } = await openPage(`/rehber/${p.slug}`);
  check((await page.textContent('h1')) === p.title, 'yazı başlığı');
  const hrefs = await page.$$eval('.pbody a', (as) => as.map((a) => a.getAttribute('href')));
  const liveSet = new Set(LIVE.map((x) => `/rehber/${x.slug}`));
  check(hrefs.filter((h) => h.startsWith('/rehber/')).every((h) => liveSet.has(h)), 'yazıda yalnızca yayındaki rehberlere bağlantı');
  check((await page.textContent('.pbody > .btip:first-child'))?.startsWith('Kısa cevap:'), 'yazının başında Kısa cevap kutusu');
  check((await page.$$eval('#kaynaklar ~ ul a', (as) => as.filter((a) => a.href.startsWith('https://')).length)) === p.sources.length, 'yazının sonunda kaynak bağlantıları');
  check((await page.$$eval('.post .bmeta time', (x) => x.length)) === (p.updated ? 2 : 1), 'yayın ve güncelleme tarihi görünür');
  check((await page.$$eval('.bpc', (x) => x.length)) === p.products.length, 'yazıda geçen ürün kartları');
  check(await page.isVisible('.bcta .qbtn'), 'yazı sonunda teklif butonu');
  await page.close();
}
{
  // teklif formu: ürün sayfasından açılır, doğrular, WhatsApp'a düşer
  const { page } = await openPage('/urun/navy-3');
  await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
  await page.click('.buy .qbtn');
  check(await page.isVisible('.qmodal'), 'Teklif al penceresi açılır');
  check((await page.$eval('#qm-model', (e) => e.value)) === 'Navy 3.0', 'teklif formunda ürün seçili gelir');
  await page.click('.qmodal button[type=submit]');
  check(((await page.textContent('.qerr')) || '').includes('adınızı'), 'boş formda ad uyarısı');
  check((await page.evaluate(() => document.activeElement?.id)) === 'qm-ad' && (await page.getAttribute('#qm-ad', 'aria-invalid')) === 'true', 'hatalı alana odak ve aria-invalid');
  check(!(await page.$('.qmodal input[name=kvkk]')), 'zorunlu onay kutusu yok (KVKK: aydınlatma ile rıza ayrı)');
  check(((await page.textContent('.qmodal .qnote')) || '').includes('Aydınlatma Metni'), 'formda aydınlatma bilgisi');
  // odak pencereden dışarı çıkmaz
  for (let k = 0; k < 25; k++) await page.keyboard.press('Tab');
  check(await page.evaluate(() => !!document.activeElement?.closest('.qbox')), 'Tab ile odak teklif penceresinde kalır');
  await page.fill('#qm-ad', 'Deneme Kişi');
  await page.fill('#qm-tel', '0532 000 00 00');
  await page.selectOption('#qm-tekne', 'Yelkenli');
  await page.fill('#qm-boy', '6,5');
  await page.click('.qmodal button[type=submit]');
  const opened = await page.evaluate(() => window.__opened);
  const txt = decodeURIComponent((opened[0] || '').split('text=')[1] || '');
  check(opened.length === 1 && opened[0].includes('905321714864') && txt.includes('Navy 3.0') && txt.includes('Yelkenli, 6,5 m'), 'form WhatsApp mesajını doldurur');
  check(await page.isVisible('.qdone') && ((await page.textContent('.qdone')) || '').includes('+90 532 171 48 64'), 'gönderim sonrası onay mesajı ve numara');
  check(opened[0].startsWith('https://api.whatsapp.com/send?phone=905321714864'), 'teklif WhatsApp hattına gider');
  await page.keyboard.press('Escape');
  check(!(await page.isVisible('.qmodal')), 'Esc teklif penceresini kapatır');
  await page.close();
}
{
  const { page } = await openPage('/teklif', 390);
  check(await page.isVisible('#qp-ad') && (await page.$eval('#qp-model', (e) => e.value)) === '', 'teklif sayfası formu');
  await page.close();
}
{
  const { page } = await openPage('/');
  check((await page.getAttribute('nav .nq', 'href')) === '/teklif', 'menüde Teklif al butonu');
  check(await page.$$eval('nav .links a', (as) => as.some((a) => a.getAttribute('href') === '/rehber')), 'menüde Rehber bağlantısı');
  await page.close();
}
{
  // açık menü: başlık üst şeridin altında kalmaz, menü ekrana sığar ya da kayar, hiçbir öğenin üstü örtülmez
  for (const [w, h] of [[320, 568], [360, 740], [390, 844], [568, 320], [667, 375], [740, 360], [844, 390]]) {
    for (const route of ['/', '/urun/spirit-2', '/rehber']) {
      const { page } = await openPage(route, w);
      await page.setViewportSize({ width: w, height: h });
      await page.click('.mbtn');
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const hit = (e) => { const b = e.getBoundingClientRect(); const x = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!x && (e.contains(x) || x.contains(e)); };
        const m = document.querySelector('.mmenu');
        const bad = [...document.querySelectorAll('#nav .logo, .mbtn')].filter((e) => !hit(e)).map((e) => e.className);
        const bottom = m.getBoundingClientRect().bottom;
        for (const a of m.querySelectorAll('a')) { a.scrollIntoView({ block: 'nearest' }); if (!hit(a)) bad.push(a.textContent); }
        return { bad, bottom, wa: getComputedStyle(document.querySelector('.wa')).visibility };
      });
      check(r.bad.length === 0 && r.bottom <= h + 1, `${route} ${w}×${h}: menü açıkken her öğe erişilir (${r.bad.join(', ')}; alt ${Math.round(r.bottom)})`);
      check(r.wa === 'hidden', `${route} ${w}×${h}: menü açıkken WhatsApp balonu gizli`);
      await page.close();
    }
  }
}
{
  // dar ekranda özet kutusu ve iletişim bilgilerinde sözcük ortadan bölünmez
  for (const w of [320, 390, 768]) {
    for (const route of ['/', '/iletisim', ...ROUTES.filter((r) => r.startsWith('/urun/'))]) {
      const { page } = await openPage(route, w);
      const cut = await page.evaluate(() => {
        const out = [];
        for (const e of document.querySelectorAll('.keys strong, .keys span, .box dd, .cc dd, .cards3 div')) {
          const it = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
          for (let n = it.nextNode(); n; n = it.nextNode()) for (const m of n.data.matchAll(/[\p{L}\p{N}.]+/gu)) {
            const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
            if (new Set([...g.getClientRects()].map((b) => Math.round(b.top))).size > 1) out.push(m[0]);
          }
        }
        return out;
      });
      check(cut.length === 0, `${route} ${w}px: bölünen sözcük yok (${cut.join(', ')})`);
      await page.close();
    }
  }
}
{
  const { page } = await openPage('/urun/spirit-1-plus');
  check((await page.$$eval('.gthumbs button', (x) => x.length)) === 6, 'Spirit 1.0 Plus galerisinde 6 görsel');
  check((await page.$$eval('.gthumbs button.ph', (x) => x.length)) === 4, 'Spirit 1.0 Plus galerisinde 4 kullanım fotoğrafı');
  await page.click('.gthumbs button:nth-child(5)');
  check(await page.$eval('.pd .pic', (e) => e.classList.contains('ph')), 'fotoğraf seçilince kutuyu doldurur');
  await page.close();
}
{
  const { page } = await openPage('/');
  const fam = await page.$$eval('.fam a', (x) => x.map((a) => a.getAttribute('href')));
  check(fam.length === 6 && fam.some((h) => (h || '').includes('/urun/spirit-1-plus')), 'Modeller şeridinde Spirit 1.0 Plus var');
  await page.close();
}
{
  const { page } = await openPage('/urun/spirit-2', 390);
  const order = await page.evaluate(() => ['.pgal', '.pd h1', '.pfaq'].map((s) => document.querySelector(s).getBoundingClientRect().top));
  check(order[0] < order[1] && order[1] < order[2], 'telefonda sıra: görsel → başlık/fiyat → sorular');
  await page.close();
}

await browser.close();
server.kill();

console.log(`\nTarayıcı testleri: ${passes} geçti, ${failures} başarısız`);
results.forEach((r) => console.log(r));
writeFileSync(join(OUT, 'report.txt'), `${passes} geçti, ${failures} başarısız\n` + results.join('\n'));
process.exit(failures ? 1 : 0);
