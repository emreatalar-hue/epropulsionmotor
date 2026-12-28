// Yapay zekâ asistanı uçları (lib/asistan/hizmet.ts):
//   GET  /api/asistan/durum          → { enabled, welcome?, maxChars? } (pencere düğmesi bununla görünür)
//   GET  /api/asistan/gecmis?cid=…   → konuşma geçmişi (belirteç tarayıcıda; sunucuda yalnız özeti)
//   POST /api/asistan/mesaj          { cid?, text, path? } → text/event-stream (SSE); hata akış açılmadan JSON döner
//   POST /api/asistan/temsilci       { cid } → konuşma "temsilci istendi" olarak işaretlenir
// POST'larda köken denetimi, gövde sınırı, IP başına hız sınırı. Kapalıyken (ASISTAN≠1) tüm uçlar 404 döner (durum hariç).
import { clientIp, sameOrigin, readJson } from '@/lib/asistan/istek';
import { prepareMessage, streamMessage, history, markHuman, widgetConfig } from '@/lib/asistan/hizmet';
import { assistantEnabled } from '@/lib/asistan/ayar';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 180;

const NO_STORE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status, headers: NO_STORE });

export async function GET(request: Request, { params }: { params: Promise<{ islem: string }> }) {
  const { islem } = await params;
  if (islem === 'durum') return Response.json(widgetConfig(), { headers: NO_STORE });
  if (islem !== 'gecmis') return fail(404, 'Bulunamadı.');
  try {
    const r = await history(new URL(request.url).searchParams.get('cid') || '', clientIp(request.headers));
    return 'error' in r ? fail(r.status, r.error || 'Hata.') : Response.json({ ok: true, ...r.data }, { headers: NO_STORE });
  } catch (err) {
    console.error('[asistan gecmis]', (err as Error).message);
    return fail(500, 'Konuşma şu an yüklenemedi.');
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ islem: string }> }) {
  const { islem } = await params;
  if (!['mesaj', 'temsilci'].includes(islem)) return fail(404, 'Bulunamadı.');
  // Asistan kapalıyken gövde hiç okunmaz.
  if (!assistantEnabled()) return fail(404, 'Asistan şu an kapalı.');
  if (!sameOrigin(request)) return fail(403, 'Geçersiz istek kaynağı.');
  let body: Record<string, unknown>;
  try {
    body = await readJson(request, 8_000);
  } catch {
    return fail(400, 'Geçersiz istek.');
  }
  const ip = clientIp(request.headers);
  if (islem === 'temsilci') {
    try {
      const r = await markHuman(body, ip);
      return 'error' in r ? fail(r.status, r.error || 'Hata.') : Response.json(r.data, { headers: NO_STORE });
    } catch (err) {
      console.error('[asistan temsilci]', (err as Error).message);
      return fail(500, 'İşlem şu an yapılamadı.');
    }
  }
  let prep: Awaited<ReturnType<typeof prepareMessage>>;
  try {
    prep = await prepareMessage(body, ip);
  } catch (err) {
    console.error('[asistan mesaj]', (err as Error).message);
    return fail(500, 'Mesajınız şu an iletilemedi. Lütfen biraz sonra tekrar deneyin.');
  }
  if ('error' in prep) return fail(prep.status, prep.error || 'Hata.');
  const ready = prep;
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let open = true;
      const emit = (event: string, data?: unknown) => {
        if (!open) return;
        try {
          controller.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data ?? {})}\n\n`));
        } catch {
          open = false; // tarayıcı bağlantıyı kapattı; yanıt yine de tamamlanıp kaydedilir
        }
      };
      try {
        await streamMessage(ready, emit);
      } catch (err) {
        console.error('[asistan akış]', (err as Error).message);
        emit('error', { message: 'Bir sorun oluştu. Lütfen tekrar deneyin.' });
      } finally {
        if (open) controller.close();
      }
    },
  });
  return new Response(stream, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } });
}
