// Plain-JS mirror of @qagela/markets (CLOB + settlement + parimutuel) and
// @qagela/ledger (escrow + netSystemValue invariant). No dependencies, so it
// can be RUN directly with node to exercise the pure-CLOB design end to end.

let failures = 0;
function assert(cond, label) {
  if (cond) console.log("  \u2713 " + label);
  else { console.log("  \u2717 " + label); failures++; }
}

// --------------------------- CLOB (order book) ---------------------------
class OrderBook {
  constructor() { this.bids = []; this.asks = []; } // bids desc, asks asc on YES price
  place(o) {
    const list = o.side === "BUY" ? this.bids : this.asks;
    const cmp = o.side === "BUY" ? (a, b) => b.priceCents - a.priceCents : (a, b) => a.priceCents - b.priceCents;
    const i = list.findIndex((x) => cmp(o, x) < 0);
    if (i === -1) list.push(o); else list.splice(i, 0, o);
  }
  bestBid() { return this.bids[0]?.priceCents ?? null; }
  bestAsk() { return this.asks[0]?.priceCents ?? null; }
  match(inc) {
    const fills = []; let remaining = inc.quantity, last = null;
    while (remaining > 0) {
      const resting = inc.side === "BUY" ? this.asks : this.bids;
      const top = resting[0];
      const crossed = top && (inc.side === "BUY" ? top.priceCents <= inc.priceCents : top.priceCents >= inc.priceCents);
      if (!crossed) break;
      const q = Math.min(top.quantity, remaining);
      fills.push({ price: top.priceCents, qty: q });
      remaining -= q; top.quantity -= q; last = top.priceCents;
      if (top.quantity === 0) resting.shift();
    }
    return { fills, remaining, last };
  }
}
const buy = (id, p, q) => ({ id, side: "BUY", priceCents: p, quantity: q });
const sell = (id, p, q) => ({ id, side: "SELL", priceCents: p, quantity: q });

console.log("\n[CLOB]");
{
  const b = new OrderBook(); b.place(sell("s1", 60, 100));
  const r = b.match(buy("b1", 60, 100));
  assert(r.fills.length === 1 && r.fills[0].price === 60 && r.remaining === 0, "taker BUY 100@60 fills resting SELL 100@60 at 60");
}
{
  const b = new OrderBook(); b.place(sell("s1", 58, 40)); b.place(sell("s2", 62, 40));
  const r = b.match(buy("b1", 65, 100));
  assert(r.fills[0].price === 58 && r.fills[1].price === 62 && r.remaining === 20 && r.last === 62, "price improvement: taker BUY@65 fills 58 then 62, 20 left");
}
{
  const b = new OrderBook(); b.place(buy("b1", 55, 10)); b.place(buy("b2", 57, 10));
  const r = b.match(sell("s1", 56, 15));
  assert(r.fills.length === 1 && r.fills[0].price === 57 && r.remaining === 5, "SELL@56 crosses only the 57 bid (not 55)");
}

// --------------------------- Parimutuel ----------------------------------
function parimutuel(yes, no, winner, rakeBps = 0) {
  const gross = yes + no, rake = Math.floor(gross * rakeBps / 10000), net = gross - rake;
  const w = winner === "YES" ? yes : no;
  return { payoutPerUnit: w > 0 ? net / w : 0, rakeCents: rake };
}
console.log("\n[PARIMUTUEL]");
{
  const { payoutPerUnit, rakeCents } = parimutuel(6000, 4000, "YES", 500);
  assert(rakeCents === 500 && Math.abs(payoutPerUnit - 9500 / 6000) < 1e-9, "5% rake; YES winners take 9500c / 6000c-per-stake");
}

// ----------------------- Escrow / double-entry ----------------------------
console.log("\n[LEDGER ESCROW]");
function makeLedger() {
  const type = {}; const bal = {};
  function add(id, t) { type[id] = t; bal[id] = 0; }
  function apply(line) {
    const debitUp = type[line.account] === "ASSET";
    const raw = line.side === "DEBIT" ? line.amount : -line.amount;
    bal[line.account] += debitUp ? raw : -raw;
  }
  function post(lines) { lines.forEach(apply); }
  function netSystemValue() {
    let t = 0;
    for (const id of Object.keys(type)) t += (type[id] === "ASSET" ? 1 : -1) * bal[id];
    return t;
  }
  return { add, post, bal, netSystemValue };
}
{
  const L = makeLedger();
  L.add("bank-cash", "ASSET"); L.add("revenue", "REVENUE");
  L.add("wallet:alice", "LIABILITY"); L.add("escrow:alice", "LIABILITY");
  L.add("wallet:bob", "LIABILITY"); L.add("escrow:bob", "LIABILITY");

  L.post([{ account: "bank-cash", side: "DEBIT", amount: 6000 }, { account: "wallet:alice", side: "CREDIT", amount: 6000 }]);
  L.post([{ account: "bank-cash", side: "DEBIT", amount: 6000 }, { account: "wallet:bob", side: "CREDIT", amount: 6000 }]);
  assert(L.netSystemValue() === 0, "after deposits: netSystemValue === 0");

  // Fill at YES=60 for 100 shares: buyer locks 6000, seller locks 4000.
  L.post([
    { account: "wallet:alice", side: "DEBIT", amount: 6000 }, { account: "escrow:alice", side: "CREDIT", amount: 6000 },
    { account: "wallet:bob", side: "DEBIT", amount: 4000 }, { account: "escrow:bob", side: "CREDIT", amount: 4000 },
  ]);
  assert(L.netSystemValue() === 0, "after trade escrow: netSystemValue === 0");

  // YES wins: both escrows (10000c = 100 x R1.00) flow to alice.
  L.post([
    { account: "escrow:alice", side: "DEBIT", amount: 6000 },
    { account: "escrow:bob", side: "DEBIT", amount: 4000 },
    { account: "wallet:alice", side: "CREDIT", amount: 10000 },
  ]);
  assert(L.netSystemValue() === 0, "after settlement: netSystemValue === 0");
  assert(L.bal["wallet:alice"] === 10000 && L.bal["wallet:bob"] === 2000, "winner paid R100.00; loser keeps R20 of R60 (lost R40)");
}

console.log("\n" + (failures === 0 ? "ALL CHECKS PASSED \u2014 pure-CLOB engine + escrow invariant are consistent." : failures + " CHECK(S) FAILED"));
process.exit(failures === 0 ? 0 : 1);