export function TradePanel() {
  return (
    <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
      <h3 className="font-semibold text-foreground">Trade</h3>
      <p className="mt-1">Buy YES or NO shares here.</p>
      {/* TODO: wire the order form to POST /api/orders. */}
    </div>
  );
}