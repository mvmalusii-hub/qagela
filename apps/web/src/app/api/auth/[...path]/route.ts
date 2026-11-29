// Neon Auth (Managed Better Auth) catch-all proxy.
// Per managed-auth.md: the SDK exposes `auth.handler()` returning
// GET/POST/PUT/DELETE/PATCH, which proxy to the branch Managed Auth server.
// Requires NEON_AUTH_BASE_URL + NEON_AUTH_COOKIE_SECRET (see lib/auth.ts).
import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const secret =
  process.env.NEON_AUTH_COOKIE_SECRET ?? process.env.AUTH_SECRET ?? "";

const auth =
  baseUrl && secret.length >= 32
    ? createNeonAuth({ baseUrl, cookies: { secret } })
    : null;

export const dynamic = "force-dynamic";

function unavailable() {
  return Response.json(
    { error: "Auth not configured (NEON_AUTH_BASE_URL / cookie secret)" },
    { status: 503 }
  );
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return auth ? auth.handler().GET(req, ctx) : unavailable();
}

export async function POST(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return auth ? auth.handler().POST(req, ctx) : unavailable();
}

export async function PUT(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return auth ? auth.handler().PUT(req, ctx) : unavailable();
}

export async function DELETE(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return auth ? auth.handler().DELETE(req, ctx) : unavailable();
}

export async function PATCH(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return auth ? auth.handler().PATCH(req, ctx) : unavailable();
}
