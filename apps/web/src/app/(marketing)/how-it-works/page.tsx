export const metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">How it works</h1>
      <ol className="mt-6 list-decimal space-y-2 pl-6 text-muted-foreground">
        <li>Pick a market and decide if it resolves YES or NO.</li>
        <li>Back your call at the current price, quoted in cents.</li>
        <li>
          When the resolution source confirms the outcome, winning shares pay
          out R1.00 each.
        </li>
      </ol>
      {/* TODO: add the full product walkthrough, screenshots and illustrations. */}
    </section>
  );
}