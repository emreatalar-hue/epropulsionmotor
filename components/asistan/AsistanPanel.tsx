'use client';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { parseMarkdownLight, handoffText, PRIVACY_HINT, REDACTED_NOTICE } from '@/lib/asistan/metin';
import { HOURS, PHONE, PHONE_TEL, waLink } from '@/lib/site';

// Yapay zekâ asistanı penceresi (AsistanLauncher gerektiğinde yükler). Masaüstünde sağ altta ~380×560, dar ekranda tam ekran.
// Erişilebilirlik: role="dialog", odak pencere içinde döner, Esc kapatır, mesaj listesi aria-live; dokunma hedefleri ≥ 44 px.
// Model metni hafif Markdown olarak React öğeleriyle çizilir (HTML hiçbir zaman işlenmez; lib/asistan/metin.ts).
const CID_KEY = 'epm_asistan_cid';
const store = {
  get: () => { try { return localStorage.getItem(CID_KEY) || ''; } catch { return ''; } },
  set: (v: string) => { try { if (v) localStorage.setItem(CID_KEY, v); else localStorage.removeItem(CID_KEY); } catch { /* gizli sekme */ } },
};

interface Src { url: string; title: string }
interface Msg { role: 'user' | 'assistant'; text: string; error?: boolean; redacted?: boolean; sources?: Src[]; hosts?: string[] }
interface Contacts { wa: string; tel: string; phone: string; hours: string }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;
const parse = parseMarkdownLight as (text: string, hosts?: string[] | null) => Node[];

function Inline({ nodes }: { nodes: Node[] }) {
  return (
    <>
      {nodes.map((n: Node, i: number) => {
        if (n.t === 'text') return <span key={i}>{n.v}</span>;
        if (n.t === 'br') return <br key={i} />;
        if (n.t === 'b') return <strong key={i}><Inline nodes={n.c} /></strong>;
        if (n.t === 'a') return n.external
          ? <a key={i} href={n.href} target="_blank" rel="noopener noreferrer nofollow"><Inline nodes={n.c} /></a>
          : <a key={i} href={n.href}><Inline nodes={n.c} /></a>;
        return null;
      })}
    </>
  );
}

export function Md({ text, hosts = null }: { text: string; hosts?: string[] | null }) {
  return (
    <>
      {parse(text, hosts).map((b: Node, i: number) => {
        if (b.t === 'p') return <p key={i}><Inline nodes={b.c} /></p>;
        const items = b.items.map((c: Node, j: number) => <li key={j}><Inline nodes={c} /></li>);
        return b.t === 'ol' ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
      })}
    </>
  );
}

function sseEvents(buf: string, onEvent: (ev: string, d: Node) => void) {
  let rest = buf;
  let i;
  while ((i = rest.indexOf('\n\n')) >= 0) {
    const chunk = rest.slice(0, i);
    rest = rest.slice(i + 2);
    let event = 'message';
    let data = '';
    for (const line of chunk.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data += line.slice(5).trim();
    }
    try { onEvent(event, data ? JSON.parse(data) : {}); } catch { /* bozuk olay atlanır */ }
  }
  return rest;
}

function ContactCard({ refNo, intro }: { refNo: string; intro: string }) {
  const c: Contacts = { wa: waLink(handoffText(refNo)), tel: `tel:${PHONE_TEL}`, phone: PHONE, hours: HOURS };
  return (
    <div className="as-card">
      <p>{intro}</p>
      <div className="as-btns">
        <a className="btn as-wa" href={c.wa} target="_blank" rel="noopener noreferrer" data-ev="whatsapp_click">WhatsApp&apos;tan yaz</a>
        <a className="btn o" href={c.tel}>Ara: {c.phone}</a>
      </div>
      <p className="as-meta">{c.hours ? `Çalışma saatleri: ${c.hours}. ` : ''}{refNo ? <span className="nw">Görüşme no: <strong>{refNo}</strong></span> : null}</p>
    </div>
  );
}

export default function AsistanPanel({ cfg, onClose }: { cfg: { welcome: string; maxChars: number }; onClose: () => void }) {
  const [cid, setCid] = useState('');
  const [refNo, setRefNo] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [live, setLive] = useState<{ text: string; status: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [budget, setBudget] = useState(false);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();

  useEffect(() => {
    const saved = store.get();
    if (!saved) { setLoading(false); return; }
    setCid(saved);
    fetch(`/api/asistan/gecmis?cid=${encodeURIComponent(saved)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        setRefNo(d.ref || '');
        setMsgs(d.messages || []);
        setHandoff(Boolean(d.handoff));
        setBudget(Boolean(d.budget));
      })
      .catch((status) => {
        if (status === 404 || status === 400) { store.set(''); setCid(''); }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { input.current?.focus(); }, []);
  // Esc, odak pencerenin dışına düşse de (ör. tıklanan düğme kaybolunca) pencereyi kapatır.
  useEffect(() => {
    const k = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  useEffect(() => {
    // Karşılama metni baştan okunsun: yalnız yeni mesaj, akış ya da iletişim kartı varken en alta kaydırılır.
    const el = list.current;
    if (el && (msgs.length || live || handoff || budget)) el.scrollTop = el.scrollHeight;
  }, [msgs, live, handoff, budget]);

  const onKey = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !box.current) return;
    const items = [...box.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }, [onClose]);

  function reset() {
    store.set('');
    setCid(''); setRefNo(''); setMsgs([]); setHandoff(false); setBudget(false); setLive(null); setText('');
    input.current?.focus();
  }

  function askHuman() {
    setHandoff(true);
    if (cid) {
      fetch('/api/asistan/temsilci', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cid }) })
        .catch(() => {});
    }
  }

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy || t.length > cfg.maxChars) return;
    setText('');
    setBusy(true);
    setMsgs((m) => [...m, { role: 'user', text: t }]);
    const userIndex = msgs.length;
    let acc = '';
    let sources: Src[] | null = null;
    let hosts: string[] | null = null;
    let failed = '';
    setLive({ text: '', status: '' });
    const onEvent = (ev: string, d: Node) => {
      if (ev === 'meta') {
        if (d.cid) { store.set(d.cid); setCid(d.cid); }
        if (d.ref) setRefNo(d.ref);
      } else if (ev === 'delta') {
        acc += d.t || '';
        setLive({ text: acc, status: '' });
      } else if (ev === 'status') setLive({ text: acc, status: d.text || '' });
      else if (ev === 'redacted') setMsgs((m) => m.map((x, k) => (k === userIndex && x.role === 'user' ? { ...x, redacted: true } : x)));
      else if (ev === 'handoff') setHandoff(true);
      else if (ev === 'budget') setBudget(true);
      else if (ev === 'sources') { sources = d.list?.length ? d.list : null; hosts = d.hosts?.length ? d.hosts : null; }
      else if (ev === 'error') failed = d.message || 'Bir sorun oluştu.';
    };
    try {
      const res = await fetch('/api/asistan/mesaj', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify({ cid: cid || undefined, text: t, path: window.location.pathname }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('text/event-stream')) {
        const r = await res.json().catch(() => ({}));
        failed = r.error || 'Mesajınız iletilemedi. Lütfen tekrar deneyin.';
      } else if (res.body?.getReader) {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf = sseEvents(buf + dec.decode(value, { stream: true }).replace(/\r\n?/g, '\n'), onEvent);
        }
        sseEvents(`${buf}\n\n`, onEvent);
      } else {
        sseEvents(`${(await res.text()).replace(/\r\n?/g, '\n')}\n\n`, onEvent);
      }
    } catch {
      failed = 'Bağlantı kurulamadı. Lütfen tekrar deneyin.';
    }
    const final = failed ? (acc.trim() ? `${acc.trim()}\n\n${failed}` : failed) : acc;
    if (final) {
      const extra: Partial<Msg> = { ...(failed ? { error: true } : {}), ...(sources ? { sources } : {}), ...(hosts ? { hosts } : {}) };
      setMsgs((m) => [...m, { role: 'assistant', text: final, ...extra }]);
    }
    setLive(null);
    setBusy(false);
    setTimeout(() => input.current?.focus(), 0);
  }

  const over = text.length > cfg.maxChars;
  return (
    <div className="as" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={box} onKeyDown={onKey}>
      <header className="as-head">
        <span className="as-avatar" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /></svg>
        </span>
        <h2 className="as-title" id={titleId}>Yapay zekâ asistanı<span className="as-sub">Tekneniz için doğru motoru bulalım</span></h2>
        <button type="button" className="as-hbtn" onClick={reset} disabled={busy} title="Yeni konuşma" aria-label="Yeni konuşma">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <span className="as-new" aria-hidden="true">Yeni</span>
        </button>
        <button type="button" className="as-hbtn" onClick={onClose} aria-label="Asistanı kapat">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
      </header>
      <div className="as-list" ref={list} role="log" aria-live="polite" aria-busy={busy}>
        <div className="as-msg bot"><Md text={cfg.welcome} /></div>
        {loading && <p className="as-meta">Konuşmanız yükleniyor…</p>}
        {msgs.map((m, i) => (
          <div key={i} className={`as-msg ${m.role === 'user' ? 'me' : 'bot'}${m.error ? ' err' : ''}`}>
            {m.role === 'user' ? <p>{m.text}</p> : <Md text={m.text} hosts={m.hosts || null} />}
            {m.role === 'user' && m.redacted && <p className="as-red">{REDACTED_NOTICE}</p>}
            {m.sources && m.sources.length > 0 && (
              <p className="as-src">Kaynaklar:{' '}
                {m.sources.map((s, j) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.title || s.url}{j < (m.sources?.length || 0) - 1 ? ', ' : ''}</a>
                ))}
              </p>
            )}
          </div>
        ))}
        {live && (
          <div className="as-msg bot">
            {live.text ? <Md text={live.text} /> : null}
            {(!live.text || live.status) && (
              <p className="as-typing"><span className="as-dots" aria-hidden="true"><i /><i /><i /></span><span>{live.status || 'Yazıyor…'}</span></p>
            )}
          </div>
        )}
        {(handoff || budget) && <ContactCard refNo={refNo} intro={budget ? 'Sorularınız için bize ulaşabilirsiniz:' : 'Bizimle doğrudan görüşmek için:'} />}
      </div>
      <p className="as-hint" id={`${titleId}-hint`}>{PRIVACY_HINT}</p>
      <form className="as-input" onSubmit={send}>
        <label className="sr" htmlFor={`${titleId}-in`}>Asistana mesajınız</label>
        <textarea
          id={`${titleId}-in`}
          ref={input}
          rows={1}
          value={text}
          placeholder={budget ? 'Asistan şu an yanıt veremiyor' : 'Sorunuzu yazın…'}
          maxLength={cfg.maxChars + 50}
          onChange={(e: { target: { value: string } }) => setText(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
          aria-invalid={over}
          aria-describedby={`${titleId}-hint`}
        />
        <button className="as-send" disabled={busy || !text.trim() || over} aria-label="Gönder">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9Z" /></svg>
        </button>
      </form>
      <p className="as-foot">
        {over ? <span className="as-errt">En fazla {cfg.maxChars} karakter ({text.length}).</span> : <>Yanıtlar hatalı olabilir. <a href="/gizlilik#asistan" target="_blank">Gizlilik</a></>}
        {!handoff && !budget && <button type="button" className="as-link" onClick={askHuman}>Bize yazın</button>}
      </p>
    </div>
  );
}
