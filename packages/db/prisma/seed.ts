import { PrismaClient } from "@prisma/client";

import { seedMarkets } from "../src/seed";

const prisma = new PrismaClient();

seedMarkets(prisma)
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });