export function OrderBook() {
  return (
    <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
      <h3 className="font-semibold text-foreground">Order book</h3>
      <p className="mt-1">Best bids and asks will appear here.</p>
      {/* TODO: render live bids/asks for this market. */}
    </div>
  );
}