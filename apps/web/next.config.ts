import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "node:path";

// Load the monorepo root .env (Next.js only auto-loads apps/web/.env*).
config({ path: resolve(process.cwd(), "../../.env") });

const nextConfig: NextConfig = {
  transpilePackages: ["@qagela/db", "@qagela/markets", "@qagela/ledger", "@qagela/ui"],
};

export default nextConfig;