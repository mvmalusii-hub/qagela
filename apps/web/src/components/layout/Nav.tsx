import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { featureFlags } from "@/lib/feature-flags";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight">Qagela</span>
          <Badge variant="outline">Demo</Badge>
        </Link>

        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link
            href="/markets"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Markets
          </Link>
          <Link
            href="/how-it-works"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="/trust"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Trust
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {featureFlags.realMoneyEnabled
              ? "Real money"
              : "Demo · not licensed"}
          </span>
          <Button asChild size="sm" variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/waitlist">Join waitlist</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}