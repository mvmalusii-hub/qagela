// Thin, typed fetch wrapper for internal API routes.
// TODO: append auth headers / CSRF and add retries once auth is wired.

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      (body as { error?: string }).error ?? `Request failed (${response.status})`
    );
  }

  return (await response.json()) as T;
}