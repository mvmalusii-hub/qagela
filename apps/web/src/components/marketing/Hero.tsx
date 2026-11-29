import Link from "next/link";

import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="py-20 text-center">
      <p className="text-sm font-medium text-emerald-700">
        South Africa&apos;s prediction market
      </p>
      <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
        Predict what happens next in Mzansi
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
        Trade on the outcome of questions about South African politics, the
        economy, sport, culture and weather — priced in rands.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Button asChild size="lg">
          <Link href="/waitlist">Join the waitlist</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/how-it-works">How it works</Link>
        </Button>
      </div>
      <p className="mx-auto mt-6 max-w-xl text-xs text-muted-foreground">
        Demo preview — all prices and trades are simulated, no real money changes
        hands. Qagela is actively pursuing a South African gambling licence.
      </p>
    </section>
  );
}