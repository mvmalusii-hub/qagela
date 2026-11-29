const items = [
  {
    q: "What is a prediction market?",
    a: "A market where you back whether a real-world question resolves YES or NO. Prices reflect the crowd's implied probability.",
  },
  {
    q: "How are prices set?",
    a: "Each market trades between R0.00 and R1.00. If a YES share costs 62c, the market implies a 62% chance of YES.",
  },
  {
    q: "Is Qagela legal in South Africa?",
    a: "Qagela is a pre-launch demo and is not yet licensed. We are actively pursuing a South African provincial gambling licence; until it is granted the platform is demo-only and no real money is accepted. See the Trust Centre for licensing and responsible-gambling detail.",
  },
];

export function Faq() {
  return (
    <section className="pb-20">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight">
        Frequently asked questions
      </h2>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.q} className="rounded-lg border p-4">
            <h3 className="font-medium">{item.q}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}