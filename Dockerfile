# Build the front end
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci && npm rebuild esbuild

COPY index.html vite.config.ts tsconfig.json tailwind.config.js postcss.config.js ./
COPY src ./src
COPY public ./public

RUN npx vite build

# Runtime: Express serves the API and the built SPA on one origin
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm rebuild esbuild && npm cache clean --force

COPY tsconfig.json ./
COPY api ./api
COPY src/core ./src/core
COPY --from=build /app/dist ./dist

USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8787/api/health > /dev/null || exit 1

CMD ["npx", "tsx", "api/server.ts"]
