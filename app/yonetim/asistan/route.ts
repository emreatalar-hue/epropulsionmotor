// Asistan yazışmaları yönetim sayfası: /yonetim/asistan (liste), /yonetim/asistan?id=… (yazışma).
// Tarayıcının kendi şifre penceresiyle (HTTP Basic) korunur: kullanıcı adı "yonetim", şifre Easypanel'deki ASISTAN_YONETIM_SIFRE
// (en az 12 karakter; tanımsızsa sayfa kapalıdır). Hatalı denemeler IP başına 15 dakikada 10 ile sınırlı. Arama motorlarına kapalı.
import { timingSafeEqual, createHash } from 'node:crypto';
import { ADMIN_USER, LIMITS, adminPassword, dailyLimitUsd, istanbulTime, retentionDays, storeDir, usdText } from '@/lib/asistan/ayar';
import { getConversation, listConversations, spendHistory, rateLimit, limitReached, activeDir } from '@/lib/asistan/kayit';
import { clientIp } from '@/lib/asistan/istek';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEAD = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' };
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
const same = (a: string, b: string) => {
  const x = createHash('sha256').update(a).digest();
  const y = createHash('sha256').update(b).digest();
  return timingSafeEqual(x, y);
};

function authorized(req: Request, pass: string) {
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return false;
  let raw = '';
  try {
    raw = Buffer.from(h.slice(6), 'base64').toString('utf8');
  } catch {
    return false;
  }
  const i = raw.indexOf(':');
  if (i < 0) return false;
  return same(raw.slice(0, i), ADMIN_USER) && same(raw.slice(i + 1), pass);
}

const page = (title: string, body: string) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;color:#1d2433;margin:0;background:#f5f7fa}main{max-width:1000px;margin:0 auto;padding:20px 16px 48px}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:24px 0 8px}
a{color:#005dac}table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #dfe5ec;vertical-align:top;font-size:14px}th{background:#ecf0f5;font-weight:600}
.m{color:#596377;font-size:13px}.tag{display:inline-block;padding:1px 8px;border-radius:20px;font-size:12px;font-weight:600;background:#fde8e8;color:#9b1c1c;margin-right:4px}.tag.b{background:#fff4d6;color:#7a5300}
.log{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}.log li{background:#fff;border:1px solid #dfe5ec;border-radius:12px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere}.log li.u{background:#1d2433;color:#fff;margin-left:15%}.log li.a{margin-right:15%}.log small{display:block;font-size:12px;opacity:.75;margin-bottom:4px}
.wrap{overflow-x:auto}nav{margin:12px 0;display:flex;gap:12px;flex-wrap:wrap}</style></head><body><main>${body}</main></body></html>`;

export async function GET(req: Request) {
  const pass = adminPassword();
  if (!pass) return new Response(page('Kapalı', '<h1>Yönetim sayfası kapalı</h1><p>Easypanel\'de ASISTAN_YONETIM_SIFRE (en az 12 karakter) tanımlanınca açılır.</p>'), { status: 404, headers: HEAD });
  const ip = clientIp(req.headers);
  // Sınır dolmuşsa şifre hiç denetlenmez (doğru şifre de 15 dakika beklemek zorunda).
  const tooMany = () => new Response(page('Çok fazla deneme', '<h1>Çok fazla hatalı deneme</h1><p>15 dakika sonra tekrar deneyin.</p>'), { status: 429, headers: HEAD });
  if (limitReached(`admin:${ip}`, LIMITS.adminFails15m[0])) return tooMany();
  if (!authorized(req, pass)) {
    // Yalnız şifre denendiyse (Authorization başlığı varsa) hatalı deneme sayılır; ilk açılıştaki şifre penceresi sayılmaz.
    if (req.headers.get('authorization') && !rateLimit(`admin:${ip}`, ...LIMITS.adminFails15m)) return tooMany();
    return new Response(page('Giriş gerekli', '<h1>Giriş gerekli</h1>'), { status: 401, headers: { ...HEAD, 'www-authenticate': 'Basic realm="Asistan yonetimi", charset="UTF-8"' } });
  }
  const url = new URL(req.url);
  const id = url.searchParams.get('id') || '';
  if (id) {
    const c = await getConversation(id);
    if (!c) return new Response(page('Bulunamadı', '<p>Yazışma bulunamadı (süresi dolup silinmiş olabilir).</p><p><a href="/yonetim/asistan">← Liste</a></p>'), { status: 404, headers: HEAD });
    const msgs = c.messages.map((m) => {
      const tools = Array.isArray(m.meta?.tools) && (m.meta?.tools as string[]).length ? ` · araçlar: ${esc((m.meta?.tools as string[]).join(', '))}` : '';
      const red = m.meta?.redacted ? ' · kişisel bilgi gizlendi' : '';
      return `<li class="${m.role === 'user' ? 'u' : 'a'}"><small>${m.role === 'user' ? 'Müşteri' : 'Asistan'} · ${esc(istanbulTime(new Date(m.at)))}${tools}${red}</small>${esc(m.text)}</li>`;
    }).join('');
    const flags = `${c.handoff ? '<span class="tag">Temsilci istendi</span>' : ''}${c.budget ? '<span class="tag b">Günlük tavan doldu</span>' : ''}`;
    return new Response(page(`Yazışma ${c.ref}`, `<p><a href="/yonetim/asistan">← Liste</a></p><h1>Yazışma ${esc(c.ref)}</h1>
<p class="m">Başladı: ${esc(istanbulTime(new Date(c.created)))} · Son mesaj: ${esc(istanbulTime(new Date(c.updated)))} · Başladığı sayfa: ${esc(c.path || '-')} · Müşteri mesajı: ${c.turns} · Maliyet: ${esc(usdText(c.cost?.usd || 0))}</p><p>${flags}</p><ul class="log">${msgs}</ul>`), { headers: HEAD });
  }
  const pg = Math.max(1, Math.min(1000, Number(url.searchParams.get('sayfa')) || 1));
  const { total, rows } = await listConversations({ page: pg, size: 50 });
  const spend = await spendHistory(14);
  const list = rows.map((c) => {
    const first = c.messages.find((m) => m.role === 'user')?.text || '';
    const flags = `${c.handoff ? '<span class="tag">Temsilci</span>' : ''}${c.budget ? '<span class="tag b">Tavan</span>' : ''}`;
    return `<tr><td><a href="/yonetim/asistan?id=${esc(c.id)}">${esc(c.ref)}</a><div class="m">${esc(istanbulTime(new Date(c.updated)))}</div></td><td>${esc(first.slice(0, 160))}${first.length > 160 ? '…' : ''}<div class="m">${esc(c.path || '')}</div></td><td>${c.turns}</td><td>${flags}</td><td>${esc(usdText(c.cost?.usd || 0))}</td></tr>`;
  }).join('');
  const pages = Math.max(1, Math.ceil(total / 50));
  const nav = pages > 1 ? `<nav>${pg > 1 ? `<a href="?sayfa=${pg - 1}">← Önceki</a>` : ''}<span class="m">Sayfa ${pg}/${pages}</span>${pg < pages ? `<a href="?sayfa=${pg + 1}">Sonraki →</a>` : ''}</nav>` : '';
  const sp = spend.length ? `<div class="wrap"><table><thead><tr><th>Gün</th><th>Harcama</th></tr></thead><tbody>${spend.map((s) => `<tr><td>${esc(s.day.split('-').reverse().join('.'))}</td><td>${esc(usdText(s.usd))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="m">Henüz harcama yok.</p>';
  return new Response(page('Asistan yazışmaları', `<h1>Asistan yazışmaları</h1>
<p class="m">Toplam ${total} yazışma · Günlük tavan ${esc(usdText(dailyLimitUsd()))} · Saklama ${retentionDays()} gün · Kayıt klasörü ${esc(await activeDir())}${(await activeDir()) !== storeDir() ? ' (kalıcı klasör yazılamadı; kayıtlar yeniden başlatmada silinir)' : ''}. Yazışmalarda kişisel bilgiler yer tutucuyla gizlenmiş olarak tutulur.</p>
${nav}<div class="wrap"><table><thead><tr><th>Görüşme no</th><th>İlk mesaj</th><th>Mesaj</th><th>Durum</th><th>Maliyet</th></tr></thead><tbody>${list || '<tr><td colspan="5">Henüz yazışma yok.</td></tr>'}</tbody></table></div>${nav}
<h2>Son 14 günün harcaması</h2>${sp}`), { headers: HEAD });
}
