import Link from "next/link";

/**
 * Persistent site-wide notice. Qagela is a pre-launch demo: no real money can be
 * deposited, wagered or withdrawn, and the gambling licence application is still
 * in progress. This banner must stay visible until both are no longer true.
 */
export function DemoBanner() {
  return (
    <div className="border-b border-amber-300/60 bg-amber-50 text-amber-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 text-center text-xs font-medium sm:text-sm">
        <span className="rounded-full bg-amber-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-50">
          Demo
        </span>
        <span>
          No real money — all trading is simulated. Qagela is actively pursuing a
          South African gambling licence and is not yet licensed.
        </span>
        <Link href="/trust#licensing" className="underline underline-offset-2">
          Licensing status
        </Link>
      </div>
    </div>
  );
}
