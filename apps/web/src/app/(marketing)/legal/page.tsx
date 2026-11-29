export const metadata = { title: "Legal" };

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Legal</h1>
      <p className="mt-2 text-muted-foreground">
        Terms, privacy and the market rules.
      </p>

      <div className="mt-6 rounded-lg border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Demo platform — not yet licensed</p>
        <p className="mt-1">
          Qagela is actively pursuing a South African provincial gambling licence
          and has not been granted one. Until it is, the platform operates in demo
          mode only: no real money is accepted, held or paid out. The documents
          below are being finalised with our legal advisers ahead of licensing and
          will be published in full before any real-money launch.
        </p>
      </div>

      <section id="terms" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Terms of Use</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Full Terms of Use are in preparation. In the meantime: Qagela is a demo
          product provided for information and entertainment only, no real money
          is accepted, and nothing here is financial advice. You must be 18 or
          older to use Qagela.
        </p>
      </section>

      <section id="privacy" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">
          Privacy &amp; Data Protection (POPIA)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The full POPIA privacy notice is in preparation (see
          docs/regulatory/06-popia-data-protection.md). We collect only the email
          address you provide for the waitlist, use it solely to contact you about
          Qagela&apos;s launch, and do not sell it. You can request deletion at any
          time.
        </p>
      </section>

      <section id="rules" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold tracking-tight">Market Rules</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The full trading and settlement rules are in preparation (see
          docs/regulatory/05-market-resolution-policy.md). Markets resolve YES or
          NO from a pre-declared public source, and in this demo all trades are
          simulated at R0.00–R1.00 per share.
        </p>
      </section>
    </div>
  );
}