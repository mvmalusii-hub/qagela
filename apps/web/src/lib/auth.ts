// Neon Auth (Managed Better Auth) — server-side session lookup.
//
// Per .agents/skills/neon-auth/references/managed-auth.md, the server
// instance is created with `createNeonAuth` from `@neon/auth/next/server`.
// Neon hosts the auth server: no `betterAuth()`, no DB adapter, no migrations
// are run from this app.
//
// Env (root .env, already gitignored):
//   NEON_AUTH_BASE_URL      — branch Managed Auth URL (includes path)
//   NEON_AUTH_COOKIE_SECRET — 32+ char secret signing cached session cookies
//   NEON_AUTH_JWKS_URL      — injected for Functions; unused by this app
//   DATABASE_URL            — app DB (unused by Managed Auth itself)
//
// Demo-safe behaviour: if NEON_AUTH_BASE_URL / NEON_AUTH_COOKIE_SECRET are
// missing or the cookie secret is shorter than 32 chars (the SDK throws in
// that case), `getSession()` returns null instead of crashing, so the public
// demo/marketing pages keep working without auth configured.
import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
}

let cached: NeonAuth | null | undefined;

function getAuth(): NeonAuth | null {
  if (cached !== undefined) return cached;
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  // Prefer the dedicated cookie secret; fall back to AUTH_SECRET when it
  // meets the SDK's 32-char minimum.
  const secret =
    process.env.NEON_AUTH_COOKIE_SECRET ?? process.env.AUTH_SECRET ?? "";
  if (!baseUrl || secret.length < 32) {
    cached = null;
    return null;
  }
  try {
    cached = createNeonAuth({ baseUrl, cookies: { secret } });
  } catch {
    cached = null;
  }
  return cached;
}

export async function getSession(): Promise<SessionUser | null> {
  const auth = getAuth();
  if (!auth) return null;
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name ?? null };
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("Not authenticated");
  }
  return session;
}
