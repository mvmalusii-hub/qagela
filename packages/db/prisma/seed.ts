import { prisma } from "../src";

import { seedMarkets } from "../src/seed";

seedMarkets(prisma)
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });