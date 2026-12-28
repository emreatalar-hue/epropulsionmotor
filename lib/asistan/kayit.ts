// Asistan kayıtları: yazışmalar ve günlük harcama, sunucudaki klasörde JSON dosyaları olarak (veritabanı yok).
// Klasör ASISTAN_KAYIT (varsayılan /app/kayit); Easypanel'de bu yola kalıcı bir volume bağlanır, yoksa kayıtlar her yayında silinir.
// Yazışmalara yalnız gizlenmiş metin yazılır (kişisel bilgi yer tutucularla); IP adresi saklanmaz (yalnız bellekteki hız sınırında,
// özetlenmiş hâliyle). Konuşma belirteci tarayıcıda kalır; sunucuda yalnız SHA-256 özeti dosya adı olur.
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { istanbulDate, retentionDays, storeDir, addCost, type Cost } from './ayar';
import { makeRef, redactPii } from './metin';

export interface StoredMessage { role: 'user' | 'assistant'; text: string; at: string; meta?: Record<string, unknown> }
export interface Conversation {
  id: string; ref: string; created: string; updated: string; path: string;
  handoff?: string; budget?: string; turns: number; cost: Cost; messages: StoredMessage[];
}

const SAFE_ID = /^[a-f0-9]{32}$/;
export const validToken = (t: unknown): t is string => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);
export const idOf = (token: string) => createHash('sha256').update(`asistan:${token}`).digest('hex').slice(0, 32);

let base: string | null = null;
async function dir(sub = '') {
  if (!base) {
    const want = storeDir();
    try {
      await mkdir(join(want, 'sohbet'), { recursive: true });
      // Klasör var ama yazılamıyor olabilir (ör. köke ait bind mount): küçük bir deneme dosyasıyla sınanır.
      const probe = join(want, `.yazma-denemesi-${randomBytes(4).toString('hex')}`);
      await writeFile(probe, '');
      await unlink(probe);
      base = want;
    } catch (err) {
      base = join(tmpdir(), 'asistan-kayit');
      await mkdir(join(base, 'sohbet'), { recursive: true });
      console.error(`[asistan] kayıt klasörü (${want}) yazılamadı, geçici klasör kullanılıyor (${base}); kayıtlar yeniden başlatmada silinir:`, (err as Error).message);
    }
  }
  return sub ? join(base, sub) : base;
}
/** Gerçekte kullanılan kayıt klasörü (yönetim sayfası; geçici klasöre düşüldüyse o görünür). */
export const activeDir = async () => dir();
/** Testler için: klasörü sıfırlar. */
export const resetStoreForTests = () => {
  base = null;
  cleanedAt = 0;
};

// Aynı dosyaya art arda yazımlar sıraya alınır; yazım geçici dosya + yeniden adlandırma ile atomiktir.
const queues = new Map<string, Promise<unknown>>();
function serial<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) || Promise.resolve();
  const next = prev.then(fn, fn);
  queues.set(key, next.catch(() => {}));
  return next;
}
async function writeJson(file: string, data: unknown) {
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, JSON.stringify(data), { mode: 0o600 });
  await rename(tmp, file);
}
async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch {
    return null;
  }
}

const convFile = async (id: string) => join(await dir('sohbet'), `${id}.json`);

export async function createConversation(path: string) {
  const token = randomBytes(32).toString('base64url');
  const id = idOf(token);
  const now = new Date().toISOString();
  const conv: Conversation = { id, ref: makeRef(randomBytes), created: now, updated: now, path, turns: 0, cost: addCost(null, null), messages: [] };
  await serial(id, async () => writeJson(await convFile(id), conv));
  void cleanup();
  return { conv, token };
}

export async function findConversation(token: string): Promise<Conversation | null> {
  if (!validToken(token)) return null;
  return getConversation(idOf(token));
}
export async function getConversation(id: string): Promise<Conversation | null> {
  if (!SAFE_ID.test(id)) return null;
  return readJson<Conversation>(await convFile(id));
}

/** Mesaj ekler (metin kayda gizlenerek yazılır). */
export async function addMessage(conv: Conversation, role: 'user' | 'assistant', text: string, { meta, cost }: { meta?: Record<string, unknown>; cost?: Cost } = {}) {
  return serial(conv.id, async () => {
    const file = await convFile(conv.id);
    const cur = (await readJson<Conversation>(file)) || conv;
    const now = new Date().toISOString();
    cur.messages.push({ role, text: redactPii(text).slice(0, 8000), at: now, ...(meta && Object.keys(meta).length ? { meta } : {}) });
    if (role === 'user') cur.turns += 1;
    if (cost) cur.cost = addCost(cur.cost, cost);
    cur.updated = now;
    await writeJson(file, cur);
    Object.assign(conv, cur);
  });
}

export async function markFlag(conv: Conversation, flag: 'handoff' | 'budget') {
  return serial(conv.id, async () => {
    const file = await convFile(conv.id);
    const cur = (await readJson<Conversation>(file)) || conv;
    if (!cur[flag]) cur[flag] = new Date().toISOString();
    await writeJson(file, cur);
    Object.assign(conv, cur);
  });
}

// ---------------------------------------------------------------- Günlük harcama

let spendCache: Record<string, number> | null = null;
const spendFile = async () => join(await dir(), 'harcama.json');
async function spendMap() {
  if (!spendCache) spendCache = (await readJson<Record<string, number>>(await spendFile())) || {};
  return spendCache;
}
export async function spendOn(day = istanbulDate()) {
  return Number((await spendMap())[day] || 0);
}
export async function addSpend(c: Cost) {
  if (!c?.usd) return;
  await serial('harcama', async () => {
    const m = await spendMap();
    const day = istanbulDate();
    m[day] = Math.round((Number(m[day] || 0) + c.usd) * 1e6) / 1e6;
    // Son 120 gün tutulur.
    const keep = Object.keys(m).sort().slice(-120);
    for (const k of Object.keys(m)) if (!keep.includes(k)) delete m[k];
    await writeJson(await spendFile(), m);
  });
}
export async function spendHistory(days = 14) {
  const m = await spendMap();
  return Object.keys(m).sort().slice(-days).reverse().map((d) => ({ day: d, usd: m[d] }));
}
/** Testler için. */
export const resetSpendCache = () => {
  spendCache = null;
};

// ---------------------------------------------------------------- Listeleme ve saklama süresi

export async function listConversations({ page = 1, size = 50 } = {}) {
  const d = await dir('sohbet');
  const names = (await readdir(d).catch(() => [] as string[])).filter((n) => /^[a-f0-9]{32}\.json$/.test(n));
  const rows: Conversation[] = [];
  for (const n of names) {
    const c = await readJson<Conversation>(join(d, n));
    if (c && c.messages?.length) rows.push(c);
  }
  rows.sort((a, b) => (a.updated < b.updated ? 1 : -1));
  return { total: rows.length, rows: rows.slice((page - 1) * size, page * size) };
}

let cleanedAt = 0;
/** Süresi dolan yazışmaları siler (en çok saatte bir çalışır). */
export async function cleanup(now = Date.now()) {
  if (now - cleanedAt < 3600_000) return 0;
  cleanedAt = now;
  const d = await dir('sohbet');
  const limit = now - retentionDays() * 86400_000;
  let removed = 0;
  for (const n of await readdir(d).catch(() => [] as string[])) {
    if (n.endsWith('.tmp')) {
      const st = await stat(join(d, n)).catch(() => null);
      if (st && now - st.mtimeMs > 3600_000) await unlink(join(d, n)).catch(() => {});
      continue;
    }
    if (!/^[a-f0-9]{32}\.json$/.test(n)) continue;
    const c = await readJson<Conversation>(join(d, n));
    const last = c ? Date.parse(c.updated) : 0;
    // Boş konuşma (mesajsız) 1 günde silinir.
    const empty = c && !c.messages?.length && now - Date.parse(c.created) > 86400_000;
    if (!c || last < limit || empty) {
      await unlink(join(d, n)).catch(() => {});
      removed++;
    }
  }
  return removed;
}

// ---------------------------------------------------------------- Hız sınırı (bellekte)

const buckets = new Map<string, { n: number; reset: number }>();
/** Anahtar başına pencere içinde en çok `max` istek. IP adresi özetlenerek anahtar olur. */
/** Sayacı artırmadan sınır dolmuş mu (yönetim girişinde, şifre denetiminden önce). */
export function limitReached(key: string, max: number, now = Date.now()) {
  const b = buckets.get(createHash('sha256').update(key).digest('hex').slice(0, 24));
  return Boolean(b && b.reset > now && b.n >= max);
}
export function rateLimit(key: string, max: number, windowSec: number, now = Date.now()) {
  const k = createHash('sha256').update(key).digest('hex').slice(0, 24);
  const b = buckets.get(k);
  if (!b || b.reset <= now) {
    buckets.set(k, { n: 1, reset: now + windowSec * 1000 });
    if (buckets.size > 20_000) for (const [kk, v] of buckets) if (v.reset <= now) buckets.delete(kk);
    // Bellek tavanı: süresi dolmamış kayıtlar da çok birikirse en eskiler atılır (Map ekleme sırasını korur).
    if (buckets.size > 50_000) for (const kk of [...buckets.keys()].slice(0, 10_000)) buckets.delete(kk);
    return true;
  }
  b.n += 1;
  return b.n <= max;
}
