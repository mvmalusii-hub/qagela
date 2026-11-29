// Server-side feature flags. Values are read from the monorepo root .env,
// which is loaded by next.config.ts (and by dotenv-cli for scripts).
//
// NOTE: `process.env` is only populated on the server. If a client component
// needs a flag, expose it as NEXT_PUBLIC_* or pass it down as a prop from a
// server component.

export type CurrencyMode = "demo" | "real";

type Env = {
  FEATURE_REAL_MONEY?: string;
  CURRENCY_MODE?: string;
};

export function getFeatureFlags(env: Env = process.env as Env) {
  const FEATURE_REAL_MONEY = env.FEATURE_REAL_MONEY === "true";
  const CURRENCY_MODE: CurrencyMode =
    env.CURRENCY_MODE === "real" ? "real" : "demo";
  const realMoneyEnabled = FEATURE_REAL_MONEY && CURRENCY_MODE === "real";

  return { FEATURE_REAL_MONEY, CURRENCY_MODE, realMoneyEnabled };
}

export const featureFlags = getFeatureFlags();
export const { FEATURE_REAL_MONEY, CURRENCY_MODE } = featureFlags;