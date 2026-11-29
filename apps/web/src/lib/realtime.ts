import { createRealtime, rawSql } from "@neon/realtime/server";

/**
 * Server-only Neon Realtime wiring (beta).
 *
 * This module is the ONLY place NEON_REALTIME_SECRET is read. It seals a
 * live SQL query over the Prisma "Market" table; the sealed query is a
 * short-lived bearer capability handed to the browser by
 * /api/realtime/markets. Never import this module from a client component.
 *
 * Driver note: the app's server driver is Prisma + @prisma/adapter-neon
 * (not drizzle). Per references/queries.md ("Using raw SQL"), rawSql needs
 * NO adapter — sealing is local Web Crypto and the query itself runs inside
 * Postgres, so the app's driver choice is irrelevant here. Installing
 * @neon/realtime-drizzle would be wrong for this codebase.
 */

export interface LiveMarketRow {
  id: string;
  question: string;
  yesPriceCents: number;
  noPriceCents: number;
  volumeCents: number;
  status: string;
}

const secret = process.env.NEON_REALTIME_SECRET;

export const realtime = createRealtime({
  secret: secret ?? "",
  // `db` is the dbname in the Postgres connection string (see /workspace/.env).
  db: "neondb",
  // Surface full Postgres errors in dev only; never in production.
  debugMode: process.env.NODE_ENV === "development",
});

// The live query: open market prices, in the same bucket order the static
// /api/markets route uses (closesAt ascending). Identifiers are quoted
// because PostgreSQL folds unquoted identifiers to lowercase, while Prisma
// creates camelCase columns (yesPriceCents, noPriceCents, volumeCents).
// A single SELECT with no trailing semicolon is required by Realtime.
export const marketsLiveQuery = rawSql<LiveMarketRow>(
  `SELECT id, question, "yesPriceCents", "noPriceCents", "volumeCents", status FROM "Market" ORDER BY "closesAt" ASC`
);

/** Seal the markets live query for the browser (cheap: local Web Crypto). */
export async function sealMarketsQuery() {
  return realtime.seal({ query: marketsLiveQuery });
}
