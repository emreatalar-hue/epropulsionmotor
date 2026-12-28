// Asistanın konuşma motoru: Anthropic Messages API (akışlı, SSE) + araç döngüsü (katalog araçları bizde, web araçları Anthropic'te).
// pesinkaca.com asistanının (lib/peka-chat.js) uyarlamasıdır. Anahtar yalnız sunucuda (ANTHROPIC_API_KEY). Bütçe kapısı her API
// çağrısından önce denetlenir; her çağrının maliyeti hemen günlük harcamaya yazılır. Müşteri metni modele kişisel veriler gizlenerek gider.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { buildRequest, type ApiMessage } from './istem';
import { runTool } from './araclar';
import { redactPii } from './metin';
import { LIMITS, FALLBACK_MODEL, apiUrl, costOf, addCost, budgetReached, dailyLimitUsd, assistantModel, priceTable, type Cost } from './ayar';
import type { PriceData } from '@/lib/pricing';

type Env = Record<string, string | undefined>;
type Emit = (event: string, data?: any) => void;

export const FALLBACK_TEXT = 'Üzgünüm, şu an yanıt veremiyorum. Sorunuz için WhatsApp ya da telefonla bize ulaşabilirsiniz.';
export const BUDGET_TEXT = 'Asistan şu an yeni sorulara yanıt veremiyor. Sorunuz için WhatsApp ya da telefonla bize ulaşabilirsiniz; memnuniyetle yardımcı oluruz.';
export const TURNS_TEXT = 'Bu konuşma çok uzadı. Yeni bir soru için "Yeni konuşma"yı kullanabilir ya da WhatsApp / telefonla bize ulaşabilirsiniz.';
const REFUSAL_TEXT = 'Bu konuda yardımcı olamıyorum. Tekne motorları, ePropulsion ürünleri, şarj, bakım ve satın alma konusundaki sorularınızı yanıtlayabilirim.';
const TOOL_RESULT_MAX = 12_000;
const STATUS: Record<string, string> = {
  search_products: 'Ürünlere bakıyorum…', get_product: 'Ürün bilgisine bakıyorum…', search_guides: 'Rehber yazılarına bakıyorum…',
  get_guide: 'Rehber yazısını okuyorum…', web_search: 'Webde arıyorum…', web_fetch: 'Web sayfasını okuyorum…',
};

export const redactInput = (input: any) => Object.fromEntries(Object.entries(input || {}).map(([k, v]) => [k, typeof v === 'string' ? redactPii(v) : v]));

/** Web sonuçlarında geçen adreslerin alan adları (yanıttaki dış bağlantılar yalnız bunlara izin verilir). */
export function hostsOf(content: any[]) {
  const out = new Set<string>();
  const add = (u: unknown) => {
    try {
      const x = new URL(String(u));
      if (x.protocol === 'https:') out.add(x.hostname.toLowerCase());
    } catch {
      /* geçersiz adres */
    }
  };
  for (const b of content || []) {
    if (b.type === 'server_tool_use' && b.name === 'web_fetch') add(b.input?.url);
    if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) for (const r of b.content) add(r?.url);
    if (b.type === 'web_fetch_tool_result') add(b.content?.url);
    if (b.type === 'text') for (const c of b.citations || []) add(c?.url);
  }
  return out;
}

/** SSE gövdesini olay olay okur. */
export async function readSse(body: ReadableStream<Uint8Array>, onEvent: (ev: { event: string; data: string }) => void) {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const flush = (chunk: string) => {
    let event = 'message';
    const data: string[] = [];
    for (const line of chunk.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
    }
    if (data.length) onEvent({ event, data: data.join('\n') });
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true }).replace(/\r\n?/g, '\n');
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      flush(buf.slice(0, i));
      buf = buf.slice(i + 2);
    }
  }
  buf += dec.decode();
  if (buf.trim()) flush(buf);
}

/** Anthropic akış olaylarından mesajı kurar. */
export function messageAssembler(onText: (t: string) => void = () => {}) {
  const content: any[] = [];
  const json = new Map<number, string>();
  let stop: string | null = null;
  let usage: any = {};
  let error: any = null;
  return {
    handle(ev: { event: string; data: string }) {
      let d: any;
      try {
        d = JSON.parse(ev.data);
      } catch {
        return;
      }
      const type = d.type || ev.event;
      if (type === 'message_start') usage = { ...(d.message?.usage || {}) };
      else if (type === 'content_block_start') {
        content[d.index] = { ...d.content_block };
        if (d.content_block?.type === 'tool_use' || d.content_block?.type === 'server_tool_use') json.set(d.index, '');
      } else if (type === 'content_block_delta') {
        const b = content[d.index];
        if (!b) return;
        if (d.delta?.type === 'text_delta') {
          b.text = (b.text || '') + d.delta.text;
          onText(d.delta.text);
        } else if (d.delta?.type === 'input_json_delta') json.set(d.index, (json.get(d.index) || '') + (d.delta.partial_json || ''));
        else if (d.delta?.type === 'citations_delta') (b.citations ||= []).push(d.delta.citation);
        else if (d.delta?.type === 'thinking_delta') b.thinking = (b.thinking || '') + (d.delta.thinking || '');
        else if (d.delta?.type === 'signature_delta') b.signature = (b.signature || '') + (d.delta.signature || '');
      } else if (type === 'content_block_stop') {
        if (json.has(d.index)) {
          const raw = json.get(d.index);
          try {
            content[d.index].input = raw ? JSON.parse(raw) : {};
          } catch {
            content[d.index].input = {};
          }
          json.delete(d.index);
        }
      } else if (type === 'message_delta') {
        if (d.delta?.stop_reason) stop = d.delta.stop_reason;
        if (d.usage) usage = { ...usage, ...Object.fromEntries(Object.entries(d.usage).filter(([, v]) => v !== null && v !== undefined)) };
      } else if (type === 'error') error = d.error || { message: 'API hatası' };
    },
    usage() {
      return usage;
    },
    result() {
      if (error) throw Object.assign(new Error(`API akış hatası: ${error.message || error.type || ''}`), { status: error.type === 'overloaded_error' ? 529 : 500, usage });
      return { content: content.filter(Boolean), stop_reason: stop, usage };
    },
  };
}

/** Tek API çağrısı (akışlı; yanıt JSON gelirse de çalışır). */
export async function callApi(body: any, { fetchImpl = fetch, env = process.env as Env, onText, timeoutMs = LIMITS.callTimeoutMs }: { fetchImpl?: typeof fetch; env?: Env; onText?: (t: string) => void; timeoutMs?: number } = {}) {
  const res = await fetchImpl(apiUrl(env), {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY || '', 'anthropic-version': env.ANTHROPIC_VERSION || '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const b = await res.json().catch(() => null);
    throw Object.assign(new Error(`API ${res.status}: ${b?.error?.message || ''}`), { status: res.status, type: b?.error?.type });
  }
  const ct = String(res.headers.get('content-type') || '');
  if (ct.includes('application/json')) {
    const m = await res.json();
    for (const b of m.content || []) if (b.type === 'text' && b.text) onText?.(b.text);
    return { content: m.content || [], stop_reason: m.stop_reason, usage: m.usage || {} };
  }
  const asm = messageAssembler(onText);
  try {
    await readSse(res.body as ReadableStream<Uint8Array>, (ev) => asm.handle(ev));
  } catch (err: any) {
    err.usage = asm.usage();
    throw err;
  }
  return asm.result();
}

/** Metin bloklarındaki web alıntıları → [{ url, title }] (tekil, en çok 6, yalnız https). */
export function sourcesOf(content: any[]) {
  const out = new Map<string, { url: string; title: string }>();
  for (const b of content || []) {
    if (b.type !== 'text') continue;
    for (const c of b.citations || []) {
      const url = String(c?.url || '');
      if (!/^https:\/\/[^\s"'<>]+$/.test(url) || out.has(url) || out.size >= 6) continue;
      out.set(url, { url, title: String(c.title || '').slice(0, 120) || new URL(url).hostname });
    }
  }
  return [...out.values()];
}

export interface Spend { today(): Promise<number>; add(c: Cost): Promise<void> }

/**
 * Bir müşteri mesajını yanıtlar. history: [{ role, text }] (önceki mesajlar, eskiden yeniye; kayıtta zaten gizlenmiş metin).
 * emit: tarayıcıya olay (delta, status, handoff, sources, budget). Dönüş: { text, cost, meta }.
 */
export async function runTurn({ history = [], userText, emit = () => {}, spend, prices, onHandoff = async () => {}, fetchImpl = fetch, env = process.env as Env }: {
  history?: { role: 'user' | 'assistant'; text: string }[]; userText: string; emit?: Emit; spend: Spend; prices: PriceData; onHandoff?: () => Promise<void>; fetchImpl?: typeof fetch; env?: Env;
}) {
  let model = assistantModel(env);
  const prices$ = priceTable(model, env);
  const limit = dailyLimitUsd(env);
  const messages = history.slice(-LIMITS.historyMessages).filter((m) => m.text).map((m) => ({ role: m.role, content: redactPii(m.text) as any }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const merged: ApiMessage[] = [];
  for (const m of messages) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ ...m });
  }
  if (merged.length && merged[merged.length - 1].role === 'user') merged[merged.length - 1].content += `\n\n${redactPii(userText)}`;
  else merged.push({ role: 'user', content: redactPii(userText) });

  let total = costOf({}, prices$);
  let text = '';
  let roundText = false;
  const tools: string[] = [];
  const sources = new Map<string, { url: string; title: string }>();
  const meta: Record<string, any> = { rounds: 0, tools, handoff: false };
  const used = { searches: 0, fetches: 0 };
  const hosts = new Set<string>();
  let web = true;
  const ef = String(env.ASISTAN_EFFORT ?? 'low').trim();
  let effort: string | null = ef && ef !== 'none' ? ef : null;
  let modelRetried = false;
  const started = Date.now();
  const onText = (t: string) => {
    if (!roundText && text && !/\n$/.test(text)) {
      text += '\n\n';
      emit('delta', { t: '\n\n' });
    }
    roundText = true;
    text += t;
    emit('delta', { t });
  };
  const charge = async (usage: any) => {
    const c = costOf(usage, prices$);
    total = addCost(total, c);
    used.searches += c.searches;
    used.fetches += c.fetches;
    await spend.add(c);
  };

  for (let round = 0; round < LIMITS.toolRounds; round++) {
    if (Date.now() - started > LIMITS.turnMs) break;
    if (budgetReached(await spend.today(), limit)) {
      meta.budget = true;
      if (!text) {
        emit('budget', {});
        text = BUDGET_TEXT;
        emit('delta', { t: text });
      }
      break;
    }
    roundText = false;
    const final = round === LIMITS.toolRounds - 1 || Date.now() - started > LIMITS.turnMs - LIMITS.callTimeoutMs;
    const body = buildRequest({ model, messages: merged, web, effort, final });
    let res: { content: any[]; stop_reason: string | null; usage: any };
    try {
      res = await callApi(body, { fetchImpl, env, onText });
    } catch (err: any) {
      if (err.usage) await charge(err.usage);
      // Model kimliği tanınmazsa (yeni model adı henüz yoksa) bir kez yedek modelle denenir.
      if ((err.status === 404 || (err.status === 400 && /model/i.test(err.message || ''))) && !modelRetried && model !== FALLBACK_MODEL && !env.ASISTAN_MODEL) {
        console.error('[asistan] model reddedildi, yedek modelle deneniyor:', err.message);
        model = FALLBACK_MODEL;
        modelRetried = true;
        round--;
        continue;
      }
      if (err.status === 400 && effort && /effort|output_config/i.test(err.message || '')) {
        console.error('[asistan] effort ayarı reddedildi, ayarsız deneniyor:', err.message);
        effort = null;
        round--;
        continue;
      }
      if (err.status === 400 && web) {
        console.error('[asistan] web araçlarıyla istek reddedildi, web araçları kapatılarak deneniyor:', err.message);
        web = false;
        round--;
        continue;
      }
      err.partial = text;
      throw err;
    }
    meta.rounds++;
    await charge(res.usage);
    for (const h of hostsOf(res.content)) hosts.add(h);
    for (const s of sourcesOf(res.content)) if (!sources.has(s.url)) sources.set(s.url, s);
    for (const b of res.content) if (b.type === 'server_tool_use' && !tools.includes(b.name)) tools.push(b.name);
    const overLimit = used.searches > LIMITS.webSearches || used.fetches > LIMITS.webFetches;
    const atLimit = used.searches >= LIMITS.webSearches || used.fetches >= LIMITS.webFetches;

    if (res.stop_reason === 'pause_turn') {
      if (overLimit) break;
      merged.push({ role: 'assistant', content: res.content });
      continue;
    }
    if (res.stop_reason === 'tool_use') {
      if (overLimit) break;
      merged.push({ role: 'assistant', content: res.content });
      const results: any[] = [];
      for (const b of res.content.filter((x) => x.type === 'tool_use')) {
        if (!tools.includes(b.name)) tools.push(b.name);
        let out: any;
        try {
          if (b.name === 'show_human_contact') {
            meta.handoff = true;
            await onHandoff();
            out = { shown: true, note: 'WhatsApp ve telefon düğmeleri müşteriye gösterildi. Kısa bir cümleyle bildir; numara yazma.' };
          } else {
            if (STATUS[b.name]) emit('status', { text: STATUS[b.name] });
            out = runTool(b.name, redactInput(b.input || {}), prices);
          }
        } catch (err: any) {
          console.error(`[asistan] araç ${b.name}:`, err.message);
          out = { error: 'Araç şu an çalışmadı.' };
        }
        if (atLimit && out && typeof out === 'object' && !Array.isArray(out)) out = { ...out, web_limit: 'Bu yanıt için web arama / sayfa okuma hakkın doldu; yeniden web aracı kullanma.' };
        const s = JSON.stringify(out);
        results.push({ type: 'tool_result', tool_use_id: b.id, content: s.length > TOOL_RESULT_MAX ? `${s.slice(0, TOOL_RESULT_MAX)}…` : s, ...(out?.error ? { is_error: true } : {}) });
      }
      merged.push({ role: 'user', content: results });
      continue;
    }
    if (res.stop_reason === 'refusal' && !text) {
      text = REFUSAL_TEXT;
      emit('delta', { t: text });
    }
    break;
  }
  if (!text.trim()) {
    text = FALLBACK_TEXT;
    emit('delta', { t: text });
    meta.fallback = true;
  }
  const src = [...sources.values()];
  if (hosts.size) meta.hosts = [...hosts].slice(0, 20);
  if (src.length) meta.sources = src;
  if (src.length || hosts.size) emit('sources', { list: src, hosts: meta.hosts || [] });
  meta.model = model;
  return { text, cost: total, meta };
}
