"use client";

// Browser auth client for Neon Auth (Managed Better Auth).
// Per managed-auth.md: `createAuthClient` from `@neon/auth/next` takes no
// arguments and talks to the same-origin `/api/auth` proxy route.
import { createAuthClient } from "@neon/auth/next";

export const authClient: ReturnType<typeof createAuthClient> =
  createAuthClient();
