// Edge protection for /dashboard only.
//
// Deliberately scoped to /dashboard (not a catch-all) so the public
// demo/marketing pages and demo APIs keep working without auth configured.
// The dashboard page itself also calls requireSession() server-side, so an
// unauthenticated request is denied independently of this redirect.
import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const secret =
  process.env.NEON_AUTH_COOKIE_SECRET ?? process.env.AUTH_SECRET ?? "";

const auth =
  baseUrl && secret.length >= 32
    ? createNeonAuth({ baseUrl, cookies: { secret } })
    : null;

export default auth
  ? auth.middleware({ loginUrl: "/sign-in" })
  : () => undefined;

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
