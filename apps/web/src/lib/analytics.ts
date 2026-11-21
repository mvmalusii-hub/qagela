// Analytics stub — intentional no-op until a provider is wired.
// TODO: integrate a real analytics provider (e.g. Plausible / PostHog).
export function track(event: string, properties?: Record<string, unknown>): void {
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.debug("[analytics]", event, properties);
  }
}