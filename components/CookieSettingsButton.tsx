'use client';
import type { ReactNode } from 'react';

export const OPEN_CONSENT_EVENT = 'epm-open-consent';

export default function CookieSettingsButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {children}
    </button>
  );
}
