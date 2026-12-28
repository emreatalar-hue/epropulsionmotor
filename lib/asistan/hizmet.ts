// Asistan uç işlemleri (app/api/asistan/[islem]/route.ts ince bir kabuktur; testler bu modülü doğrudan çağırır).
// Sıra: doğrulama → hız sınırı → konuşma → (sınır / bütçe kapısı) → model.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { HOURS, PHONE, PHONE_TEL, waLink } from '@/lib/site';
import { getPrices } from '@/lib/prices';
import { handoffText, wantsHuman, redactInfo, REDACTED_NOTICE } from './metin';
import { LIMITS, budgetReached, dailyLimitUsd, assistantEnabled } from './ayar';
import { WELCOME } from './istem';
import { runTurn, BUDGET_TEXT, TURNS_TEXT, FALLBACK_TEXT } from './sohbet';
import * as S from './kayit';

type Env = Record<string, string | undefined>;
type Emit = (event: string, data?: any) => void;

const SLOW = 'Çok sık mesaj gönderdiniz. Lütfen biraz bekleyip tekrar deneyin; acil sorularınız için WhatsApp ya da telefonla bize ulaşabilirsiniz.';
const OFF = { status: 404, error: 'Asistan şu an kapalı.' } as const;

/** Temsilci düğmeleri: WhatsApp (görüşme numarasıyla hazır mesaj) + telefon. */
export const contacts = (ref = '') => ({ wa: waLink(handoffText(ref)), tel: `tel:${PHONE_TEL}`, phone: PHONE, hours: HOURS });

/** Tarayıcının pencere için ihtiyaç duyduğu ayarlar (kapalıyken yalnız enabled:false). */
export const widgetConfig = (env: Env = process.env as Env) => (assistantEnabled(env) ? { enabled: true, welcome: WELCOME, maxChars: LIMITS.messageChars } : { enabled: false });

const oneText = (v: unknown, max: number) =>
  String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

export function validateMessage(b: any) {
  const text = oneText(b?.text, LIMITS.messageChars + 1);
  if (!text) return { error: 'Mesajınızı yazın.' };
  if (text.length > LIMITS.messageChars) return { error: `Mesajınız en fazla ${LIMITS.messageChars} karakter olabilir.` };
  if (b?.cid !== undefined && b?.cid !== null && b?.cid !== '' && !S.validToken(b.cid)) return { error: 'Konuşma bulunamadı. "Yeni konuşma" ile yeniden başlayın.' };
  const p = String(b?.path ?? '').split(/[?#]/)[0];
  const path = /^\/[A-Za-z0-9/_.-]{0,200}$/.test(p) && !p.startsWith('//') ? p : '';
  return { value: { text, cid: (b?.cid as string) || null, path } };
}

const spendApi = { today: () => S.spendOn(), add: (c: any) => S.addSpend(c) };

export async function prepareMessage(body: any, ip: string, env: Env = process.env as Env) {
  if (!assistantEnabled(env)) return OFF;
  const v = validateMessage(body);
  if ('error' in v) return { status: 400, error: v.error };
  if (!S.rateLimit(`msg10:${ip}`, ...LIMITS.ipMessages10m) || !S.rateLimit(`msgday:${ip}`, ...LIMITS.ipMessagesDay)) return { status: 429, error: SLOW };
  let conv = v.value.cid ? await S.findConversation(v.value.cid) : null;
  let token: string | null = null;
  if (!conv) ({ conv, token } = await S.createConversation(v.value.path));
  return { status: 200, value: v.value, conv, token };
}

export async function streamMessage(
  { value, conv, token }: { value: { text: string; path: string }; conv: S.Conversation; token: string | null },
  emit: Emit,
  { fetchImpl = fetch, env = process.env as Env, prices }: { fetchImpl?: typeof fetch; env?: Env; prices?: Awaited<ReturnType<typeof getPrices>> } = {},
) {
  emit('meta', { ...(token ? { cid: token } : {}), ref: conv.ref });
  const c = contacts(conv.ref);
  const handoff = async () => {
    await S.markFlag(conv, 'handoff');
    emit('handoff', c);
  };
  if (conv.turns >= LIMITS.turns) {
    emit('handoff', c);
    emit('delta', { t: TURNS_TEXT });
    emit('done', { limit: 'turns' });
    return;
  }
  const history = conv.messages.filter((m) => !m.meta?.canned).slice(-LIMITS.historyMessages).map((m) => ({ role: m.role, text: m.text }));
  const red = redactInfo(value.text);
  if (red.changed) emit('redacted', { notice: REDACTED_NOTICE });
  await S.addMessage(conv, 'user', value.text, { meta: { ...(value.path ? { path: value.path } : {}), ...(red.changed ? { redacted: red.kinds } : {}) } });
  if (wantsHuman(value.text)) await handoff();
  if (budgetReached(await S.spendOn(), dailyLimitUsd(env))) {
    await S.markFlag(conv, 'budget');
    emit('budget', c);
    emit('delta', { t: BUDGET_TEXT });
    await S.addMessage(conv, 'assistant', BUDGET_TEXT, { meta: { canned: true, budget: true } });
    emit('done', { budget: true });
    return;
  }
  try {
    const priceData = prices || (await getPrices());
    const r = await runTurn({ history, userText: value.text, emit: (e, d) => (e === 'budget' ? emit('budget', c) : emit(e, d)), spend: spendApi, prices: priceData, onHandoff: handoff, fetchImpl, env });
    await S.addMessage(conv, 'assistant', r.text, { meta: { ...r.meta, ...(r.meta.budget || r.meta.fallback ? { canned: true } : {}) }, cost: r.cost });
    if (r.meta.budget) await S.markFlag(conv, 'budget');
    emit('done', {});
  } catch (err: any) {
    console.error('[asistan] yanıt üretilemedi:', err.message);
    const partial = String(err.partial || '').trim();
    const text = partial ? `${partial}\n\n${FALLBACK_TEXT}` : FALLBACK_TEXT;
    await S.addMessage(conv, 'assistant', text, { meta: { canned: true, error: String(err.status || 'ag') } }).catch(() => {});
    emit('handoff', c);
    emit('error', { message: FALLBACK_TEXT });
  }
}

/** Konuşma geçmişi (sayfa değişince pencere kaldığı yerden sürer). */
export async function history(cid: string, ip: string, env: Env = process.env as Env) {
  if (!assistantEnabled(env)) return OFF;
  if (!S.validToken(cid)) return { status: 400, error: 'Konuşma bulunamadı.' };
  if (!S.rateLimit(`hist:${ip}`, ...LIMITS.ipHistory10m)) return { status: 429, error: SLOW };
  const conv = await S.findConversation(cid);
  if (!conv) return { status: 404, error: 'Konuşma bulunamadı.' };
  const budget = budgetReached(await S.spendOn(), dailyLimitUsd(env));
  return {
    status: 200,
    data: {
      ref: conv.ref,
      messages: conv.messages.slice(-100).map((m) => ({
        role: m.role, text: m.text,
        ...(m.meta?.redacted ? { redacted: true } : {}), ...(m.meta?.sources ? { sources: m.meta.sources } : {}), ...(m.meta?.hosts ? { hosts: m.meta.hosts } : {}),
      })),
      handoff: Boolean(conv.handoff) || budget,
      budget,
      contacts: contacts(conv.ref),
    },
  };
}

/** Penceredeki "Bize yazın" düğmesi: konuşma "temsilci istendi" olarak işaretlenir (yönetim listesi için). */
export async function markHuman(body: any, ip: string, env: Env = process.env as Env) {
  if (!assistantEnabled(env)) return OFF;
  if (!S.validToken(body?.cid)) return { status: 400, error: 'Konuşma bulunamadı.' };
  if (!S.rateLimit(`hist:${ip}`, ...LIMITS.ipHistory10m)) return { status: 429, error: SLOW };
  const conv = await S.findConversation(body.cid);
  if (!conv) return { status: 404, error: 'Konuşma bulunamadı.' };
  await S.markFlag(conv, 'handoff');
  return { status: 200, data: { ok: true, contacts: contacts(conv.ref) } };
}
