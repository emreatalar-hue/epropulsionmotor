// Uç güvenlik yardımcıları: istemci IP (yalnız hız sınırı için), aynı köken denetimi, sınırlı JSON gövdesi.

/** Ziyaretçi IP'si: Cloudflare arkasındaysa CF-Connecting-IP, değilse ters vekilin (Easypanel/Traefik) eklediği ilk X-Forwarded-For; yoksa X-Real-IP. */
export function clientIp(h: Headers) {
  const cf = (h.get('cf-connecting-ip') || '').trim();
  const xff = (h.get('x-forwarded-for') || '').split(',')[0].trim();
  return (cf || xff || h.get('x-real-ip') || 'yok').slice(0, 64);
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
