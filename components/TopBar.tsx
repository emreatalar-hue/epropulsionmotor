import { HOURS, IG_HANDLE, IG_URL, KARGO, WA_GENERAL, WHATSAPP } from '@/lib/site';

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="wrap">
        <span>
          WhatsApp:{' '}
          <a href={WA_GENERAL} target="_blank" rel="noopener" data-ev="whatsapp_click">
            {WHATSAPP}
          </a>{' '}
          <span className="hrs"> · {HOURS}</span>
        </span>
        <span className="hide-m">
          {KARGO} ·{' '}
          <a href={IG_URL} target="_blank" rel="noopener" data-ev="instagram_click">
            Instagram {IG_HANDLE}
          </a>
        </span>
      </div>
    </div>
  );
}
