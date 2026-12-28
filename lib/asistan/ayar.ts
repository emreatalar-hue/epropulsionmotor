// Yapay zekâ asistanı ayarları ve maliyet hesabı (saf modül: dosyaya ve ağa dokunmaz).
// Emre'nin isteği (2026-12-28): pesinkaca.com'daki asistanın aynısı, isim vermeden; sağ altta WhatsApp düğmesinin üstünde.
//
// Ortam değişkenleri (değerler yalnız Easypanel'de):
//   ASISTAN=1                 asistanı AÇAR (varsayılan kapalı). ANTHROPIC_API_KEY de gerekir. Kapalıyken düğme görünmez, uçlar 404 döner.
//   ANTHROPIC_API_KEY         Anthropic API anahtarı (yalnız sunucuda kalır, tarayıcıya gitmez).
//   ASISTAN_MODEL             model kimliği (varsayılan DEFAULT_MODEL; reddedilirse FALLBACK_MODEL denenir).
//   ASISTAN_GUNLUK_LIMIT_USD  günlük harcama tavanı, ABD doları (varsayılan 3). Dolunca API çağrılmaz; WhatsApp düğmesi gösterilir.
//   ASISTAN_SAKLAMA_GUN       yazışmaların saklanma süresi, gün (varsayılan 90; 1–365). Süre dolan yazışmalar kendiliğinden silinir.
//   ASISTAN_KAYIT             yazışma ve harcama kayıtlarının klasörü (varsayılan /app/kayit; Easypanel'de kalıcı "volume" bağlanır).
//   ASISTAN_YONETIM_SIFRE     /yonetim/asistan sayfasının şifresi (en az 12 karakter; tanımsızsa sayfa kapalıdır). Kullanıcı adı: yonetim
//   ASISTAN_API_URL           YALNIZ testler için sahte API adresi (üretimde tanımlanmaz).

export const DEFAULT_MODEL = 'claude-sonnet-5-6';
export const FALLBACK_MODEL = 'claude-sonnet-5-5';
export const ADMIN_USER = 'yonetim';

export const LIMITS = Object.freeze({
  messageChars: 1000, // müşteri mesajı en çok
  turns: 30, // bir konuşmada en çok müşteri mesajı
  maxTokens: 2000, // bir API çağrısında en çok çıktı token'ı
  historyMessages: 24, // modele gönderilen önceki mesaj sayısı
  toolRounds: 5, // bir müşteri mesajında en çok API çağrısı (araç döngüsü)
  callTimeoutMs: 45_000,
  turnMs: 170_000,
  webSearches: 3, // bir müşteri mesajında en çok web araması
  webFetches: 3, // bir müşteri mesajında en çok sayfa okuma
  ipMessages10m: [20, 600] as [number, number],
  ipMessagesDay: [80, 86400] as [number, number],
  ipHistory10m: [120, 600] as [number, number],
  adminFails15m: [10, 900] as [number, number],
});

// Model fiyatları (milyon token başına USD). Tabloda olmayan model için Sonnet fiyatı varsayılır. Ortamla ezilebilir.
export const PRICES: Record<string, { input: number; output: number; cacheWrite: number; cacheRead: number }> = {
  'claude-sonnet-5-5': { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  'claude-sonnet-5-6': { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 },
};
export const WEB_SEARCH_USD = 0.01;

type Env = Record<string, string | undefined>;
const ENV = (): Env => process.env as Env;

const num = (v: unknown, def: number, min = 0, max = 1e9) => {
  if (v === undefined || v === null || String(v).trim() === '') return def;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) && n >= min && n <= max ? n : def;
};

export const assistantEnabled = (env: Env = ENV()) => String(env.ASISTAN ?? '').trim() === '1' && Boolean(String(env.ANTHROPIC_API_KEY || '').trim());

export const assistantModel = (env: Env = ENV()) => {
  const m = String(env.ASISTAN_MODEL || '').trim();
  return /^[a-z0-9][a-z0-9.-]{2,80}$/.test(m) ? m : DEFAULT_MODEL;
};

export const dailyLimitUsd = (env: Env = ENV()) => num(env.ASISTAN_GUNLUK_LIMIT_USD, 3, 0, 10_000);
export const retentionDays = (env: Env = ENV()) => Math.round(num(env.ASISTAN_SAKLAMA_GUN, 90, 1, 365));
export const storeDir = (env: Env = ENV()) => String(env.ASISTAN_KAYIT || '').trim() || '/app/kayit';
export const adminPassword = (env: Env = ENV()) => {
  const p = String(env.ASISTAN_YONETIM_SIFRE || '');
  return p.length >= 12 ? p : '';
};

export const apiUrl = (env: Env = ENV()) => {
  const u = String(env.ASISTAN_API_URL || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/.test(u) ? u : 'https://api.anthropic.com/v1/messages';
};

export interface PriceTable { input: number; output: number; cacheWrite: number; cacheRead: number; search: number }
export function priceTable(model = assistantModel(), env: Env = ENV()): PriceTable {
  const base = PRICES[model] || PRICES[DEFAULT_MODEL];
  return {
    input: num(env.ASISTAN_FIYAT_GIRDI, base.input, 0, 1000),
    output: num(env.ASISTAN_FIYAT_CIKTI, base.output, 0, 1000),
    cacheWrite: num(env.ASISTAN_FIYAT_ONBELLEK_YAZ, base.cacheWrite, 0, 1000),
    cacheRead: num(env.ASISTAN_FIYAT_ONBELLEK_OKU, base.cacheRead, 0, 1000),
    search: num(env.ASISTAN_FIYAT_ARAMA, WEB_SEARCH_USD, 0, 10),
  };
}

export interface Cost { usd: number; input: number; output: number; cacheWrite: number; cacheRead: number; searches: number; fetches: number }
const int = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);

/** API yanıtının usage alanından maliyet (USD). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function costOf(usage: any, prices: PriceTable = priceTable()): Cost {
  const u = usage || {};
  const input = int(u.input_tokens);
  const output = int(u.output_tokens);
  const cacheWrite = int(u.cache_creation_input_tokens);
  const cacheRead = int(u.cache_read_input_tokens);
  const searches = int(u.server_tool_use?.web_search_requests);
  const fetches = int(u.server_tool_use?.web_fetch_requests);
  const usd = (input * prices.input + output * prices.output + cacheWrite * prices.cacheWrite + cacheRead * prices.cacheRead) / 1e6 + searches * prices.search;
  return { usd: Math.round(usd * 1e6) / 1e6, input, output, cacheWrite, cacheRead, searches, fetches };
}

export const addCost = (a: Partial<Cost> | null | undefined, b: Partial<Cost> | null | undefined): Cost => ({
  usd: Math.round(((a?.usd || 0) + (b?.usd || 0)) * 1e6) / 1e6,
  input: (a?.input || 0) + (b?.input || 0),
  output: (a?.output || 0) + (b?.output || 0),
  cacheWrite: (a?.cacheWrite || 0) + (b?.cacheWrite || 0),
  cacheRead: (a?.cacheRead || 0) + (b?.cacheRead || 0),
  searches: (a?.searches || 0) + (b?.searches || 0),
  fetches: (a?.fetches || 0) + (b?.fetches || 0),
});

/** Bütçe kapısı: bugünkü harcama tavana ulaştıysa true (tavan 0 ise asistan API çağırmaz). */
export const budgetReached = (spentUsd: number, limitUsd = dailyLimitUsd()) => !(Number(spentUsd || 0) < Number(limitUsd));

/** İstanbul takvim günü (YYYY-MM-DD). */
export const istanbulDate = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' });
export const istanbulTime = (d: Date) => d.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const usdText = (n: number) => `${Number(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} USD`;
