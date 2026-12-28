// Uç güvenlik yardımcıları: istemci IP (yalnız hız sınırı için), aynı köken denetimi, sınırlı JSON gövdesi.

/** Ters vekilin (Easypanel/Traefik) eklediği ilk X-Forwarded-For adresi; yoksa X-Real-IP. */
export function clientIp(h: Headers) {
  const xff = (h.get('x-forwarded-for') || '').split(',')[0].trim();
  return (xff || h.get('x-real-ip') || 'yok').slice(0, 64);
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

/** Gövdeyi en çok `max` bayt okur; aşarsa ya da JSON değilse hata fırlatır. */
export async function readJson(req: Request, max = 8000) {
  const raw = await req.text();
  if (raw.length > max) throw new Error('çok büyük');
  const v = JSON.parse(raw);
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('nesne değil');
  return v as Record<string, unknown>;
}
