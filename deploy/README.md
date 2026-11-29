# Deployment

> **Status:** pre-launch **demo**. No real money, no licence. Set
> `FEATURE_REAL_MONEY=false` / `CURRENCY_MODE=demo` everywhere until a
> licence application is granted.

## 0. Fastest path to a public link — Vercel + Neon (no AWS, no Docker)

### Step 1 — Free Postgres (Neon)

- [ ] Go to **https://neon.tech/signup** — sign up (email or GitHub)
- [ ] **Create Project** → name it `qagela`, region pick **EU (Frankfurt)** or
      **US East** (closest to SA that Neon offers on the free tier) → Create
- [ ] On the project dashboard, copy the **Connection string** — it looks like:
      `postgresql://qagela_owner:<password>@<host>/qagela?sslmode=require`
- [ ] Save it somewhere safe. This is your `DATABASE_URL`.

### Step 2 — Prepare the database (once)

From a clone of this repo (your machine or a terminal in your cloud provider):

```bash
git clone https://github.com/mvmalusii-hub/qagela.git && cd qagela

# .env at repo root with the Neon connection string:
cp infra/.env.example .env
# edit .env → replace DATABASE_URL with the Neon string

pnpm install
pnpm db:push      # create tables
pnpm db:seed      # 40 markets
pnpm seed:users   # demo users (demo@/maker@/taker@qagela.co.za)
```

Verify: open the Neon console → **Tables** → `Market` shows 40 rows.

### Step 3 — Import into Vercel

- [ ] Go to **https://vercel.com/signup** — sign up with GitHub
- [ ] **Add New → Project** → **Import** `mvmalusii-hub/qagela`
- [ ] In the **Configure Project** screen:
  - **Root Directory:** `apps/web`
  - **Framework Preset:** Next.js (auto-detected)
  - **Build Command:**
    `pnpm --filter @qagela/db exec prisma generate && pnpm --filter @qagela/web build`
  - **Install Command:** `pnpm install --frozen-lockfile`
  - **Output Directory:** `.next`
- [ ] Expand **Environment Variables** and add:

  | Key | Value |
  |---|---|
  | `DATABASE_URL` | your Neon connection string |
  | `FEATURE_REAL_MONEY` | `false` |
  | `CURRENCY_MODE` | `demo` |
  | `AUTH_SECRET` | any long random string (auth is still a stub) |

- [ ] **Deploy** → wait ~2 min for the build log
- [ ] You get a public URL like **`https://qagela-*.vercel.app`**.

### Step 4 — Verify

- [ ] Open it: the **Demo banner** ("actively pursuing a South African gambling
      licence and is not yet licensed") shows at the top of every page
- [ ] `/markets` lists 40 seeded markets
- [ ] `/waitlist` → submit an email → check it appears in Neon's `WaitlistEntry` table

> A `vercel.json` is committed at the repo root with the same build config and
> 60s / 1GB API function limits, so if you import with the default settings you
> mostly get this for free. Only `DATABASE_URL` + the flags still need setting.

## 1. Local production-shaped run (Docker)

```bash
docker compose -f docker-compose.prod.yml up --build
```

This builds both `Dockerfile`s, runs the one-shot `migrate` job, then starts web
(:3000) and admin (:3001) against a Postgres container.

## 2. AWS ECS Fargate + RDS (managed, recommended "real" AWS path)

> Needed only when you want a persistent hosted deployment rather than the
> Vercel preview above. The GitHub workflow `.github/workflows/deploy-ecr.yml`
> builds and pushes both images to ECR on every `main` push.

1. **ECR repos** — create `qagela-web` and `qagela-admin`.
2. **Database** — RDS PostgreSQL 16; put its connection string in `DATABASE_URL`.
   (Both tasks must be in the same VPC / security-group as RDS.)
3. **IAM** — an execution role (pulls images + logs) and a task role (RDS access).
4. **Replace placeholders** in `deploy/ecs/*.json` (`<AWS_ACCOUNT_ID>`,
   `<AWS_REGION>`, `<ECS_EXECUTION_ROLE_ARN>`, `<ECS_TASK_ROLE_ARN>`,
   `<DATABASE_URL>`).
5. **Register + run**:
   ```bash
   aws ecs register-task-definition --cli-input-json file://deploy/ecs/migrate-task-definition.json
   aws ecs run-task --task-definition qagela-migrate --cluster <cluster>  # one-shot migrate/seed

   aws ecs register-task-definition --cli-input-json file://deploy/ecs/web-task-definition.json
   aws ecs register-task-definition --cli-input-json file://deploy/ecs/admin-task-definition.json
   ```
6. **Expose** — create ECS services + an Application Load Balancer (web → 3000,
   admin → 3001, admin kept private or IP-restricted).

## 3. AWS App Runner (simpler than full ECS)

Per service, point App Runner at the ECR image (`qagela-web`, `qagela-admin`),
set port + env vars, and App Runner gives you a URL + TLS. Run the migrate task
once via ECS/Fargate or the local `migrate.sh`.

## CI (GitHub Actions)

`.github/workflows/deploy-ecr.yml` builds and pushes both images on `main` push.
Required GitHub **secrets**:

| Secret | Purpose |
|---|---|
| `AWS_ACCOUNT_ID` | 12-digit account id |
| `AWS_REGION` | e.g. `af-south-1` (Cape Town) or `eu-west-1` |
| `AWS_ROLE_ARN` | IAM role (OIDC) with ECR push perms — *or* `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` |

The ECR push permissions needed: `ecr:GetAuthorizationToken`,
`ecr:BatchCheckLayerAvailability`, `ecr:PutImage`, `ecr:InitiateLayerUpload`,
`ecr:UploadLayerPart`, `ecr:CompleteLayerUpload`.

## Runtime environment variables

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Postgres connection string (RDS/Neon/etc.) |
| `FEATURE_REAL_MONEY` | `false` until licensed |
| `CURRENCY_MODE` | `demo` / `real` |
| `AUTH_SECRET` | set when auth is wired |
| `PAYMENTS_WEBHOOK_SECRET`, `KYC_WEBHOOK_SECRET` | stubs |