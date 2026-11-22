# Deployment

How to take Qagela from local to a hosted environment. There are three levels;
pick based on how much AWS you want to manage.

## 0. Recommended simplest start (no AWS)

- **Next.js** → Vercel (import the repo, set the `apps/web` root dir).
- **Postgres** → Neon / Supabase / Render (paste the connection string into `DATABASE_URL`).
- Run the migrate job once: `pnpm db:push && pnpm db:seed && pnpm seed:users`.

## 1. Local production-shaped run (Docker)

```bash
docker compose -f docker-compose.prod.yml up --build
```

This builds both `Dockerfile`s, runs the one-shot `migrate` job, then starts web
(:3000) and admin (:3001) against a Postgres container.

## 2. AWS ECS Fargate + RDS (managed, recommended "real" AWS path)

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