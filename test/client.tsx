import { hydrateRoot } from 'react-dom/client';
import { appFor } from './routes';

declare global { interface Window { __ROUTE: string; __hydrationErrors: string[]; __hydrated: boolean } }
window.__hydrationErrors = [];
hydrateRoot(document.getElementById('root')!, appFor(window.__ROUTE), {
  onRecoverableError: (e: unknown) => { window.__hydrationErrors.push(String((e as Error)?.message || e)); },
});
requestAnimationFrame(() => { window.__hydrated = true; });
