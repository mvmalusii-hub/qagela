// A minimal double-entry accounting engine. All amounts are integer cents.
// The core invariant: every journal entry must balance (debits === credits).

export type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
}

export type Side = "DEBIT" | "CREDIT";

export interface JournalLine {
  accountId: string;
  side: Side;
  amountCents: number;
}

export interface JournalEntry {
  id: string;
  memo?: string;
  lines: JournalLine[];
  createdAt: Date;
}

let entryCounter = 0;

export class Ledger {
  private accounts = new Map<string, Account>();
  private entries: JournalEntry[] = [];

  addAccount(account: Account): void {
    if (this.accounts.has(account.id)) {
      throw new Error(`Account "${account.id}" already exists`);
    }
    this.accounts.set(account.id, account);
  }

  getAccount(id: string): Account | undefined {
    return this.accounts.get(id);
  }

  post(lines: JournalLine[], opts: { memo?: string; at?: Date } = {}): JournalEntry {
    if (lines.length === 0) {
      throw new Error("A journal entry must have at least one line");
    }

    const debits = lines
      .filter((l) => l.side === "DEBIT")
      .reduce((sum, l) => sum + l.amountCents, 0);
    const credits = lines
      .filter((l) => l.side === "CREDIT")
      .reduce((sum, l) => sum + l.amountCents, 0);

    if (debits !== credits) {
      throw new Error(`Unbalanced journal entry: debits ${debits}, credits ${credits}`);
    }

    for (const line of lines) {
      if (line.amountCents <= 0) {
        throw new Error("Amounts must be positive and expressed in cents");
      }
      if (!this.accounts.has(line.accountId)) {
        throw new Error(`Unknown account "${line.accountId}"`);
      }
    }

    const entry: JournalEntry = {
      id: `entry_${++entryCounter}`,
      memo: opts.memo,
      lines: [...lines],
      createdAt: opts.at ?? new Date(),
    };

    this.entries.push(entry);
    return entry;
  }

  entriesList(): JournalEntry[] {
    return [...this.entries];
  }

  accountsList(): Account[] {
    return [...this.accounts.values()];
  }

  // Signed balance in cents, following each account's normal-balance side:
  // assets/expenses increase with debits, everything else increases with credits.
  balance(accountId: string): number {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error(`Unknown account "${accountId}"`);
    }

    const increasesWithDebit = account.type === "ASSET" || account.type === "EXPENSE";
    let total = 0;

    for (const entry of this.entries) {
      for (const line of entry.lines) {
        if (line.accountId !== accountId) continue;
        const raw = line.side === "DEBIT" ? line.amountCents : -line.amountCents;
        total += increasesWithDebit ? raw : -raw;
      }
    }

    return total;
  }
}

// --- Escrow & settlement journal helpers ---------------------------------
// Account conventions make the "no excess value" invariant checkable:
//   bank-cash    ASSET     — actual money held (deposits land here)
//   revenue      REVENUE   — fees collected (0 while withdrawal-fee-only)
//   wallet:<id>  LIABILITY — user's claimable balance
//   escrow:<id>  LIABILITY — user cash locked against open orders
//
// Every helper returns balanced JournalLine[]; post them via ledger.post().

export const accountIds = {
  bankCash: "bank-cash",
  revenue: "revenue",
};

export function userWalletId(userId: string): string {
  return `wallet:${userId}`;
}

export function userEscrowId(userId: string): string {
  return `escrow:${userId}`;
}

/** Seed the standard chart of accounts for the given users. */
export function setupStandardAccounts(
  ledger: Ledger,
  userIds: string[]
): void {
  ledger.addAccount({ id: accountIds.bankCash, name: "Bank cash", type: "ASSET" });
  ledger.addAccount({ id: accountIds.revenue, name: "Revenue", type: "REVENUE" });
  for (const id of userIds) {
    ledger.addAccount({ id: userWalletId(id), name: `Wallet ${id}`, type: "LIABILITY" });
    ledger.addAccount({ id: userEscrowId(id), name: `Escrow ${id}`, type: "LIABILITY" });
  }
}

/** Customer deposit: bank-cash up, wallet up. */
export function deposit(userId: string, amountCents: number): JournalLine[] {
  return [
    { accountId: accountIds.bankCash, side: "DEBIT", amountCents },
    { accountId: userWalletId(userId), side: "CREDIT", amountCents },
  ];
}

/** Lock user cash into escrow: wallet down, escrow up (both liabilities). */
export function lockToEscrow(userId: string, amountCents: number): JournalLine[] {
  return [
    { accountId: userWalletId(userId), side: "DEBIT", amountCents },
    { accountId: userEscrowId(userId), side: "CREDIT", amountCents },
  ];
}

/** Release escrow back to the user (e.g. a cancelled order refund). */
export function releaseFromEscrow(userId: string, amountCents: number): JournalLine[] {
  return [
    { accountId: userEscrowId(userId), side: "DEBIT", amountCents },
    { accountId: userWalletId(userId), side: "CREDIT", amountCents },
  ];
}

/**
 * A binary fill at YES price p for q shares locks both sides' max loss:
 *   buyer  locks p * q         (they lose at most their stake if NO wins)
 *   seller locks (100 - p) * q (seller is short YES; loses the rest if YES wins)
 *   total locked = 100 * q     (exactly the R1.00/share payout)
 * This is the core "no excess value" invariant.
 */
export function tradeEscrow(
  buyerId: string,
  sellerId: string,
  priceCents: number,
  quantity: number
): JournalLine[] {
  const buyerLock = priceCents * quantity;
  const sellerLock = (100 - priceCents) * quantity;
  return [
    { accountId: userWalletId(buyerId), side: "DEBIT", amountCents: buyerLock },
    { accountId: userEscrowId(buyerId), side: "CREDIT", amountCents: buyerLock },
    { accountId: userWalletId(sellerId), side: "DEBIT", amountCents: sellerLock },
    { accountId: userEscrowId(sellerId), side: "CREDIT", amountCents: sellerLock },
  ];
}

/**
 * On resolution, both sides' escrow flows to the winner's wallet.
 */
export function settleToWinner(
  winnerId: string,
  winnerEscrowCents: number,
  loserId: string,
  loserEscrowCents: number
): JournalLine[] {
  const total = winnerEscrowCents + loserEscrowCents;
  return [
    { accountId: userEscrowId(winnerId), side: "DEBIT", amountCents: winnerEscrowCents },
    { accountId: userEscrowId(loserId), side: "DEBIT", amountCents: loserEscrowCents },
    { accountId: userWalletId(winnerId), side: "CREDIT", amountCents: total },
  ];
}

/** Withdrawal: wallet down, bank-cash down. */
export function withdraw(userId: string, amountCents: number): JournalLine[] {
  return [
    { accountId: userWalletId(userId), side: "DEBIT", amountCents },
    { accountId: accountIds.bankCash, side: "CREDIT", amountCents },
  ];
}

/** Charge a fee from a user's wallet into revenue (used only if fees > 0). */
export function chargeFee(userId: string, amountCents: number): JournalLine[] {
  return [
    { accountId: userWalletId(userId), side: "DEBIT", amountCents },
    { accountId: accountIds.revenue, side: "CREDIT", amountCents },
  ];
}

/**
 * The invariant: assets must equal liabilities + revenue at all times.
 * Returns 0 for a balanced system — every rand is in a wallet, in escrow, or in
 * a position (never "floating"/unaccounted).
 */
export function netSystemValue(ledger: Ledger): number {
  let total = 0;
  for (const account of ledger.accountsList()) {
    const sign = account.type === "ASSET" ? 1 : -1;
    total += sign * ledger.balance(account.id);
  }
  return total;
}