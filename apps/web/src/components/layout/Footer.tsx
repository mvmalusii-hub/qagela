import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-muted-foreground sm:grid-cols-3">
        <div>
          <p className="font-semibold text-foreground">Qagela</p>
          <p className="mt-2 max-w-xs">
            The South African prediction market. Back the outcome of real-world
            questions, priced in rands.
          </p>
          <p className="mt-2 max-w-xs font-medium text-foreground">
            Demo mode · no real money · actively pursuing a gambling licence.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/trust" className="transition-colors hover:text-foreground">
            Trust Centre
          </Link>
          <Link href="/legal" className="transition-colors hover:text-foreground">
            Legal
          </Link>
          <Link href="/legal#privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
          <Link href="/legal#rules" className="transition-colors hover:text-foreground">
            Market rules
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/markets" className="transition-colors hover:text-foreground">
            Markets
          </Link>
          <Link href="/how-it-works" className="transition-colors hover:text-foreground">
            How it works
          </Link>
          <Link href="/waitlist" className="transition-colors hover:text-foreground">
            Waitlist
          </Link>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Qagela. Demo only — no real money, and no
          gambling licence has been granted yet; Qagela is actively pursuing a
          South African licence. For entertainment and information — not
          financial advice. 18+.
        </p>
      </div>
    </footer>
  );
}