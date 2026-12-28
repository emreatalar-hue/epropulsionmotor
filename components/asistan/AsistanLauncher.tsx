'use client';
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';

// Yapay zekâ asistanının sağ alttaki düğmesi (WhatsApp düğmesinin üstünde). Asistan açık mı, sayfa yüklendikten sonra
// /api/asistan/durum ile öğrenilir (sunucuda ASISTAN=1 değilse düğme hiç görünmez). Pencere (AsistanPanel) ayrı pakettir ve
// yalnız gerektiğinde yüklenir. Konuşma belirteci localStorage'da, açık durumu sessionStorage'da.
export interface AsistanCfg { enabled: boolean; welcome?: string; maxChars?: number }
type PanelType = ComponentType<{ cfg: Required<AsistanCfg>; onClose: () => void }>;

const OPEN_KEY = 'epm_asistan_acik';
let loader: Promise<PanelType> | null = null;
const loadPanel = () => (loader ||= import('./AsistanPanel').then((m) => m.default as PanelType));
/** Üzerine gelince / dokununca önceden yükleme: hata olursa sessizce bırakılır, tıklamada yeniden denenir. */
const preload = () => {
  loadPanel().catch(() => {
    loader = null;
  });
};

export default function AsistanLauncher() {
  const [cfg, setCfg] = useState<Required<AsistanCfg> | null>(null);
  const [Panel, setPanel] = useState<PanelType | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [buyVisible, setBuyVisible] = useState(false);
  const fab = useRef<HTMLButtonElement>(null);

  const show = useCallback(async () => {
    setBusy(true);
    try {
      const P = await loadPanel();
      setPanel(() => P);
      setOpen(true);
      try { sessionStorage.setItem(OPEN_KEY, '1'); } catch { /* gizli sekme */ }
    } catch {
      loader = null;
    } finally {
      setBusy(false);
    }
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    try { sessionStorage.removeItem(OPEN_KEY); } catch { /* gizli sekme */ }
    setTimeout(() => fab.current?.focus(), 0);
  }, []);

  useEffect(() => {
    let off = false;
    const run = () => {
      fetch('/api/asistan/durum', { headers: { accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: AsistanCfg | null) => {
          if (off || !d?.enabled || !d.welcome || !d.maxChars) return;
          setCfg({ enabled: true, welcome: d.welcome, maxChars: d.maxChars });
          let wasOpen = false;
          try { wasOpen = sessionStorage.getItem(OPEN_KEY) === '1'; } catch { /* gizli sekme */ }
          // Dar ekranda pencere tüm ekranı kaplar; yeni sayfayı örtmesin diye yeniden açılmaz.
          if (wasOpen && window.matchMedia('(min-width: 768px)').matches) show();
        })
        .catch(() => {});
    };
    const idle = typeof window.requestIdleCallback === 'function';
    const id = idle ? window.requestIdleCallback(run) : window.setTimeout(run, 800);
    // Ürün sayfasında satın alma düğmeleri görünürken (dar ekran) yüzen düğme onların üstüne binmesin (WhatsApp düğmesiyle aynı kural).
    const buy = document.querySelector('.buy');
    let io: IntersectionObserver | undefined;
    if (buy && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([en]) => setBuyVisible(en.isIntersecting && window.innerWidth < 700));
      io.observe(buy);
    }
    return () => {
      off = true;
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      io?.disconnect();
    };
  }, [show]);

  if (!cfg) return null;
  return (
    <>
      {!open && (
        <button
          ref={fab}
          type="button"
          className={`as-fab${buyVisible ? ' off' : ''}`}
          aria-haspopup="dialog"
          aria-label="Asistana sor (yapay zekâ)"
          onPointerEnter={preload}
          onFocus={preload}
          onTouchStart={preload}
          onClick={show}
          disabled={busy}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
            <path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            <circle cx="8" cy="10" r="1.4" fill="#005dac" /><circle cx="12" cy="10" r="1.4" fill="#005dac" /><circle cx="16" cy="10" r="1.4" fill="#005dac" />
          </svg>
          <span className="as-fab-t">Asistana sor</span>
        </button>
      )}
      {open && Panel && <Panel cfg={cfg} onClose={hide} />}
    </>
  );
}
