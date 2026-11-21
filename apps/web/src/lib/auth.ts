// Auth stub — real authentication is intentionally NOT wired yet.
// TODO: integrate an auth provider (e.g. Auth.js / a hosted provider) and
// protect the (app) route group with middleware.
export interface SessionUser {
  id: string;
  email: string;
}

export async function getSession(): Promise<SessionUser | null> {
  // Placeholder — returns no session until auth is implemented.
  return null;
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("Not authenticated");
  }
  return session;
}