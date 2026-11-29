import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const policies = [
  {
    id: "licensing",
    title: "Licensing & Regulation",
    body: "Qagela is NOT yet licensed. We are actively pursuing a South African provincial gambling licence, and until that licence is granted the platform runs in demo mode only: no real money can be deposited, wagered or withdrawn and all balances are simulated. See /legal for the full demo notice.",
  },
  {
    id: "resolution",
    title: "Market Resolution",
    body: "Every market resolves YES or NO from a pre-declared public source (IEC, SARB, Stats SA, World Rugby, SAWS and others), confirmed by the close date shown on the market page. Disputes freeze settlement until reviewed.",
  },
  {
    id: "responsible-gambling",
    title: "Responsible Gambling (18+)",
    body: "Qagela is 18+ only. In this demo no real money changes hands, so deposit/wager limits, reality checks, take-a-break and self-exclusion are not yet live in the product — they will be provided before any real-money launch. If gambling stops being fun: National Responsible Gambling Programme helpline 0860 006 008.",
  },
  {
    id: "demo-guide",
    title: "How to evaluate this demo",
    body: "Browse /markets and filter by category, search a term, or sort by closing soon / volume / price. Open any market to see its rules, resolution source, absolute close date, mechanism and fees. Place a demo order in TradePanel (in-memory, resets on restart). Submit the waitlist form to see a persistent database write. Sign up / sign in to see the protected dashboard. Nothing here accepts real money.",
  },
];

const legalDocs = [
  { title: "Terms of Use", href: "/legal#terms", description: "The agreement between you and Qagela." },
  { title: "Privacy & POPIA", href: "/legal#privacy", description: "How we handle your personal data under POPIA." },
  { title: "Market Rules", href: "/legal#rules", description: "The rules that govern trading and payouts." },
];

export const metadata = { title: "Trust Centre" };

export default function TrustPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Trust Centre</h1>
      <p className="mt-2 text-muted-foreground">
        Transparency, fairness and player protection are the foundation of Qagela.
      </p>

      <div className="mt-10 space-y-10">
        {policies.map((p) => (
          <section key={p.id} id={p.id} className="scroll-mt-24">
            <h2 className="text-xl font-semibold tracking-tight">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
          </section>
        ))}

        <section id="legal-docs" className="scroll-mt-24">
          <h2 className="text-xl font-semibold tracking-tight">Legal documents</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {legalDocs.map((doc) => (
              <Link key={doc.href} href={doc.href} className="block h-full">
                <Card className="h-full transition-colors hover:border-emerald-700/40">
                  <CardHeader className="gap-1">
                    <CardTitle className="text-base">{doc.title}</CardTitle>
                    <CardDescription>{doc.description}</CardDescription>
                    <span className="text-sm font-medium text-emerald-700">Read more →</span>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}