import { renderToString } from 'react-dom/server';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROUTES, appFor } from './routes';

const OUT = process.argv[2];
for (const route of ROUTES) {
  const body = renderToString(appFor(route));
  const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>test ${route}</title><link rel="stylesheet" href="/globals.css"></head><body class="tb"><div id="root">${body}</div><script>window.__ROUTE=${JSON.stringify(route)}</script><script src="/client.js"></script></body></html>`;
  const file = route === '/' ? join(OUT, 'index.html') : join(OUT, route.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
console.log(`SSR: ${ROUTES.length} sayfa render edildi`);
