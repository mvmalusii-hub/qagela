# syntax=docker/dockerfile:1
# Qagela web app (Next.js) — pnpm monorepo build.
# NOTE: full-image pattern for reliability (no dev-dep pruning). Slim later via
# Next.js `output: "standalone"` if image size matters.
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /app

# --- Install dependencies (cached on manifest changes) ---
FROM base AS deps
COPY package.json pnpm-workspace.yaml .npmrc ./
COPY apps/web/package.json apps/web/package.json
COPY apps/admin/package.json apps/admin/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/markets/package.json packages/markets/package.json
COPY packages/ledger/package.json packages/ledger/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY packages/config/package.json packages/config/package.json
RUN pnpm install --no-frozen-lockfile

# --- Build the web app ---
FROM deps AS builder
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Prisma client must exist before `next build` (web imports @qagela/db → @prisma/client).
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" pnpm --filter @qagela/db exec prisma generate
RUN pnpm --filter @qagela/web build

# --- Runtime ---
FROM node:20-alpine AS runner
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app ./
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["pnpm", "--filter", "@qagela/web", "start"]