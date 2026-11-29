# qagela

**Qagela** ("to guess/predict" in isiZulu/isiXhosa) is a South African
prediction-market platform. This monorepo contains a public website, a trading
dashboard, an ops/admin console, and the shared packages — a pure CLOB +
parimutuel pricing engine, a double-entry ledger, and the Prisma db — that
power them.

> **Status:** pre-launch **demo**. No real money is accepted, held or paid out,
> and **no gambling licence has been granted** — Qagela is actively pursuing a
> South African provincial licence. KYC and auth are stubs behind env vars;
> nothing is wired to live providers.

## Structure

```
qagela/
├── apps/
│   ├── web/                 # public site + trading app (Next.js)
│   └── admin/               # ops console: resolve markets, review KYC, disputes
├── packages/
│   ├── db/                  # Prisma schema, seed (40 markets), client
│   ├── ledger/              # double-entry engine (pure TS, unit tested)
│   ├── markets/             # CLOB + parimutuel pricing engines + lifecycle
│   ├── ui/                  # shared design system (cn + tokens)
│   └── config/              # shared eslint, tsconfig, tailwind preset
├── docs/
│   ├── regulatory/          # 6 policy/legal briefs
│   ├── investor/            # pitch outline, one-pager, demo script
│   └── product/             # PRD + market catalogue (40 markets)
├── infra/                   # docker-compose + .env.example
├── scripts/               # seed-markets.ts + demo-clob.cjs (runnable proof)
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

### Pages (9-page site)

1. `/` — Home · 2. `/markets` — catalogue · 3. `/markets/[slug]` — market detail
4. `/how-it-works` — mechanism · 5. `/trust` — Trust Centre (six sections)
6. `/legal` — Terms / Privacy (POPIA) / Market Rules · 7. `/waitlist`
8. `/sign-in` — auth (stub) · 9. `/dashboard` — trading app entry

### APIs

- `GET/POST /api/markets` — read + create markets (Prisma)
- `POST /api/orders` — CLOB matching (`@qagela/markets`) + escrow journal (`@qagela/ledger`)
- `GET /api/wallet` — ledger balance + `netSystemValue`
- `POST /api/waitlist` — waitlist (Prisma)
- `POST /api/webhooks/{payments,kyc}` — provider stubs

## Quickstart

```bash
# 1. Start PostgreSQL
docker compose -f infra/docker-compose.yml up -d

# 2. Create local env from the template
cp infra/.env.example .env

# 3. Install dependencies
pnpm install

# 4. Push the Prisma schema to the database
pnpm db:push

# 5. Seed 40 local markets
pnpm db:seed

# 6. Run the dev servers
pnpm dev
```

Open http://localhost:3000 (web) and http://localhost:3001 (admin).

> **Windows:** replace `cp infra/.env.example .env` with
> `Copy-Item infra/.env.example .env`.

## Deployment

- **Local prod-like:** `docker compose -f docker-compose.prod.yml up --build`
- **AWS:** see [`deploy/README.md`](deploy/README.md) — ECS Fargate + RDS (or App
  Runner). CI builds & pushes images to ECR via `.github/workflows/deploy-ecr.yml`.

## Commands

| Command              | Description                          |
| -------------------- | ------------------------------------ |
| `pnpm dev`           | Run web + admin dev servers          |
| `pnpm build`         | Build all apps/packages              |
| `pnpm lint`          | Lint all packages                    |
| `pnpm test`          | Run unit tests (markets + ledger)    |
| `pnpm typecheck`     | Typecheck all packages               |
| `pnpm db:push`       | Push Prisma schema                   |
| `pnpm db:seed`       | Seed the 40 markets                  |
| `pnpm seed:markets`  | Seed via `scripts/seed-markets.ts`   |
| `pnpm seed:users`    | Seed demo login users (`User`)        |
| `pnpm db:studio`     | Open Prisma Studio                   |

## Environment variables

See `infra/.env.example`. Key variables: `DATABASE_URL`, `FEATURE_REAL_MONEY`,
`CURRENCY_MODE`, payments/KYC webhook placeholders, and `AUTH_SECRET`.

## Packages

- **@qagela/db** — Prisma client + schema + seed data. Exposes `/seed` for scripts.
- **@qagela/ledger** — double-entry accounting for wallet balances (pure TS).
- **@qagela/markets** — CLOB + parimutuel pricing engines and market lifecycle (pure TS).
- **@qagela/ui** — shared `cn` + design tokens.
- **@qagela/config** — shared tsconfig, eslint and tailwind presets (consumed by apps).

## Notes & assumptions

- **Qagela** is the product name; the repo/package prefix matches it.
- The **Trust Centre** lives at `/trust` with six sections linking to the
  `/trust/*` and `/legal/*` pages; the deeper policy texts live in
  `docs/regulatory/*.md`.
- The Prisma seed contains **40 local markets** (8 per category: politics,
  economy, sport, culture, weather) with realistic SA questions and resolution
  sources.
- Landing, market catalogue/detail, waitlist, and trust/legal are implemented;
  auth, KYC and real payments remain stubs. The CLOB + parimutuel engines and
  the double-entry ledger are implemented and unit-tested (`pnpm test`);
  `node scripts/demo-clob.cjs` is a zero-install runnable proof of the engine.