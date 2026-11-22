#!/usr/bin/env sh
# One-shot migration + seed. Runs against DATABASE_URL provided by the
# container/task environment (no .env needed here).
set -eu

: "${DATABASE_URL:?DATABASE_URL must be set}"

echo "Pushing Prisma schema..."
pnpm --filter @qagela/db exec prisma db push

echo "Seeding 40 markets..."
pnpm --filter @qagela/db exec prisma db seed

echo "Seeding demo login users..."
pnpm exec tsx scripts/seed-users.ts

echo "Migration + seed complete."