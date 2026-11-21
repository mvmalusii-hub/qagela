// Convenience entry point for (re)seeding markets from the repo root.
// The canonical seed lives in packages/db and is also reachable via
// `pnpm db:seed` (which runs the Prisma seed hook).
import { prisma } from "@qagela/db";
import { seedMarkets } from "@qagela/db/seed";

seedMarkets(prisma)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());