export const metadata = { title: "Legal" };

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Legal</h1>
      <p className="mt-2 text-muted-foreground">
        Terms, privacy and the market rules.
      </p>

      <section id="terms" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Terms of Use</h2>
        {/* TODO: add the full Terms of Use. */}
      </section>

      <section id="privacy" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">
          Privacy &amp; Data Protection (POPIA)
        </h2>
        {/* TODO: add the POPIA privacy notice (see docs/regulatory/06-popia-data-protection.md). */}
      </section>

      <section id="rules" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Market Rules</h2>
        {/* TODO: add the trading and settlement rules (see docs/regulatory/05-market-resolution-policy.md). */}
      </section>
    </div>
  );
}