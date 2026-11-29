"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Side = "BUY" | "SELL";

interface OrderResponse {
  fills: { makerOrderId: string; takerOrderId: string; priceCents: number; quantity: number }[];
  remainingQuantity: number;
  lastPriceCents: number | null;
  escrowJournal: { accountId: string; side: string; amountCents: number }[];
  message: string;
}

export function TradePanel({
  marketId,
  yesPrice,
}: {
  marketId: string;
  yesPrice: number;
}) {
  const [side, setSide] = useState<Side>("BUY");
  const [priceCents, setPriceCents] = useState(String(yesPrice || 50));
  const [quantity, setQuantity] = useState("1");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [result, setResult] = useState<OrderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marketId,
          side,
          priceCents: Number(priceCents),
          quantity: Number(quantity),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Order failed.");
        return;
      }

      setStatus("success");
      setResult(data as OrderResponse);
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="rounded-xl border p-6">
      <h3 className="font-semibold text-foreground">Trade</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Demo order book (in-memory) — simulated only, no real money. Either fill
        against the book or rest your order.
      </p>
      <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground" aria-live="polite">
        Estimated cost: R{((Number(priceCents) || 0) * (Number(quantity) || 0)) / 100} ·
        You would receive R{(Number(quantity) || 0)} if YES wins.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={side === "BUY" ? "default" : "outline"}
            onClick={() => setSide("BUY")}
          >
            Buy YES
          </Button>
          <Button
            type="button"
            variant={side === "SELL" ? "default" : "outline"}
            onClick={() => setSide("SELL")}
          >
            Sell YES
          </Button>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Price (cents)</label>
          <Input
            type="number"
            min={1}
            max={99}
            value={priceCents}
            onChange={(e) => setPriceCents(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Quantity</label>
          <Input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={status === "loading"}>
          {status === "loading" ? "Submitting…" : "Place order"}
        </Button>
      </form>

      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

      {result ? (
        <div className="mt-4 space-y-1 rounded-lg bg-muted p-3 text-sm">
          <p className="font-medium">{result.message}</p>
          <p className="text-xs text-muted-foreground">
            Fills:{" "}
            {result.fills.length
              ? result.fills.map((f) => `${f.quantity} @ ${f.priceCents}c`).join(", ")
              : "none"}
          </p>
          {result.lastPriceCents !== null && (
            <p className="text-xs text-muted-foreground">Last price: {result.lastPriceCents}c</p>
          )}
          {result.remainingQuantity > 0 && (
            <p className="text-xs text-muted-foreground">
              Resting (unfilled) remainder: {result.remainingQuantity}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Escrow locked for both sides ({result.escrowJournal.length} balanced entries).
          </p>
        </div>
      ) : null}
    </div>
  );
}