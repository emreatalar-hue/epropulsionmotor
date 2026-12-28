# epropulsionmotor.com — Easypanel (Docker) için yayın görüntüsü
# Derleme: bağımlılıklar → next build → yalnızca çalışma için gerekenler. Uygulama yetkisiz "node" kullanıcısıyla çalışır.
# Sitenin kalıcı verisi yoktur (form WhatsApp'a gider); Volume gerekmez.
# Bellek: servis Easypanel'de 1024 MB ile sınırlıdır. Node yığını derlemede 768 MB, çalışırken 512 MB ile
# sınırlanır; kalan pay görsel işleme (sharp) ve Node'un kendi ihtiyacı içindir. CI aynı görüntüyü 1024 MB'ta dener.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi

FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=768
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Google Analytics kimliği derlemede okunur (Easypanel → Build args / Environment: NEXT_PUBLIC_GA_ID)
ARG NEXT_PUBLIC_GA_ID=""
ENV NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID}
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 NODE_OPTIONS=--max-old-space-size=512
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/package.json /app/next.config.ts ./
# Yapay zekâ asistanının yazışma ve harcama kayıtları (Easypanel'de bu yola kalıcı volume bağlanır: /app/kayit)
RUN mkdir -p /app/kayit && chown node:node /app/kayit
ENV ASISTAN_KAYIT=/app/kayit
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/saglik').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000", "-H", "0.0.0.0"]
