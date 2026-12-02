# Production image for the PiscoCocktail.nl webshop (Next.js 16 + Prisma + sharp).
#
# Same recipe as the Dealiteful backend: Debian-based (Prisma's engine needs the
# OpenSSL it expects; Alpine would need the musl engine), identical base in build
# and runtime so the generated engine matches, and the full node_modules carried
# into the runtime image because `prisma migrate deploy` and `tsx prisma/seed.ts`
# run inside the container at start-up.

FROM node:22-slim AS base
# openssl: Prisma's query engine. curl: Coolify runs its health check with
# curl/wget inside the container; without one every check fails.
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# --- dependencies (dev included: the build needs prisma, typescript, tsx) ---
FROM base AS deps
# package.json's postinstall runs `prisma generate`, which needs the schema.
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# --- build: prisma generate && next build ---
# NEXT_PUBLIC_* values are inlined at build time. Only NEXT_PUBLIC_MEDIA_URL is
# used in client code; leave it empty when images are served by the app itself.
FROM base AS build
ARG NEXT_PUBLIC_MEDIA_URL=""
ENV NEXT_PUBLIC_MEDIA_URL=$NEXT_PUBLIC_MEDIA_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- runtime ---
FROM base AS runtime
ENV NODE_ENV=production
# Uploaded files live here when ALLOW_LOCAL_STORAGE=true; mount a persistent
# volume on it in Coolify. With S3_BUCKET set the directory is unused.
ENV STORAGE_DIR=/app/storage
COPY --from=build /app ./
RUN mkdir -p /app/storage && chown -R node:node /app/storage
USER node
EXPOSE 3000
# Migrations + base seed run at start (both idempotent, a few seconds), then the
# server. Coolify's pre-deployment command would run in the *previous* container,
# so a first deploy would otherwise start with an empty schema.
CMD ["npm", "run", "start:prod"]
