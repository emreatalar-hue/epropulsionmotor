// Uç güvenlik yardımcıları: istemci IP (yalnız hız sınırı için), aynı köken denetimi, sınırlı JSON gövdesi.

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const validIp = (s: string) => {
  const m = IPV4.exec(s);
  if (m) return m.slice(1).every((x) => Number(x) <= 255);
  return /^[0-9a-f:.]{2,45}$/i.test(s) && s.includes(':');
};

/**
 * Ziyaretçi IP'si (yalnız hız sınırı anahtarı; saklanmaz). Uygulamanın önünde güvenilir vekil vardır (Easypanel'de Traefik):
 * X-Forwarded-For zincirinin SAĞDAN `TRUSTED_PROXY_HOPS`'uncu (varsayılan 1) değeri vekilin yazdığı adrestir; soldaki değerleri ve
 * CF-Connecting-IP'yi istemci uydurabilir. CF-Connecting-IP yalnız site Cloudflare arkasındaysa ve ASISTAN_CLOUDFLARE=1 ise okunur.
 */
export function clientIp(h: Headers, env: Record<string, string | undefined> = process.env as Record<string, string | undefined>) {
  if (env.ASISTAN_CLOUDFLARE === '1') {
    const cf = (h.get('cf-connecting-ip') || '').trim();
    if (validIp(cf)) return cf.toLowerCase();
  }
  const hops = Math.max(1, Math.floor(Number(env.TRUSTED_PROXY_HOPS || 1)) || 1);
  const chain = String(h.get('x-forwarded-for') || '').split(',').map((s) => s.trim()).filter(Boolean);
  let ip = chain[chain.length - hops] || (h.get('x-real-ip') || '').trim();
  // "1.2.3.4:5678" ve "[2001:db8::1]:5678" biçimlerindeki port atılır.
  ip = ip.replace(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/, '$1').replace(/^\[([^\]]+)\](?::\d+)?$/, '$1');
  return validIp(ip) ? ip.toLowerCase() : 'yok';
}

/** POST istekleri yalnız sitenin kendi sayfalarından: Origin (yoksa Referer) istek yapılan alan adıyla aynı olmalı. */
export function sameOrigin(req: Request) {
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(',')[0].trim().toLowerCase();
  const src = req.headers.get('origin') || req.headers.get('referer') || '';
  if (!host || !src) return false;
  try {
    return new URL(src).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

/**
 * Gövdeyi en çok `max` bayt okur: önce Content-Length'e bakar, sonra parça parça okur ve sınır aşılınca okumayı keser
 * (gövdenin tamamı belleğe alınmaz). Aşarsa ya da JSON nesnesi değilse hata fırlatır.
 */
export async function readJson(req: Request, max = 8000) {
  if (Number(req.headers.get('content-length') || 0) > max) throw new Error('çok büyük');
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) {
        await reader.cancel().catch(() => {});
        throw new Error('çok büyük');
      }
      chunks.push(value);
    }
  }
  const v = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('nesne değil');
  return v as Record<string, unknown>;
}
