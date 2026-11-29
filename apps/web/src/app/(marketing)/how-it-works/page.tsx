export const metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">How it works</h1>
      <p className="mt-2 text-muted-foreground">
        A market is a yes/no question. Prices double as the market&apos;s implied
        probability — YES@62c means the market sees a 62% chance. In this demo
        everything is simulated; Qagela is not yet licensed and accepts no real
        money.
      </p>
      <ol className="mt-6 list-decimal space-y-2 pl-6 text-muted-foreground">
        <li>Pick a market and decide if it resolves YES or NO.</li>
        <li>Back your call at the current price, quoted in cents (R0.00–R1.00).</li>
        <li>
          When the resolution source confirms the outcome, winning shares pay
          out R1.00 each.
        </li>
      </ol>
      <p className="mt-6 text-sm text-muted-foreground">
        Peer-to-peer: Qagela never takes the other side. Every YES is fully
        funded by a matching NO, and fees are 0 bps in this demo. Try it in the
        markets catalogue, then read the{" "}
        <a href="/trust#demo-guide" className="underline">
          evaluator guide
        </a>
        .
      </p>
    </section>
  );
}