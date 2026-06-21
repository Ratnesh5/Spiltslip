export type Person = {
  id: string;
  name: string;
};

export type BillItem = {
  id: string;
  label: string;
  amount: number; // in rupees
  paidBy: string; // person id
  sharedBy: string[]; // person ids who consumed this item
};

export type Balance = {
  personId: string;
  name: string;
  paid: number;
  owes: number; // their fair share of the total
  net: number; // paid - owes. positive = should receive, negative = should pay
};

export type Transfer = {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
};

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Computes each person's net balance from a list of bill items.
 * For every item, the cost is split evenly among everyone in `sharedBy`,
 * and credited in full to whoever is in `paidBy`.
 */
export function computeBalances(people: Person[], items: BillItem[]): Balance[] {
  const paidMap = new Map<string, number>();
  const owesMap = new Map<string, number>();
  for (const p of people) {
    paidMap.set(p.id, 0);
    owesMap.set(p.id, 0);
  }

  for (const item of items) {
    if (!Number.isFinite(item.amount) || item.amount <= 0) continue;
    const participants = item.sharedBy.length > 0 ? item.sharedBy : people.map((p) => p.id);
    const share = item.amount / participants.length;

    paidMap.set(item.paidBy, round2((paidMap.get(item.paidBy) ?? 0) + item.amount));
    for (const personId of participants) {
      owesMap.set(personId, round2((owesMap.get(personId) ?? 0) + share));
    }
  }

  return people.map((p) => {
    const paid = paidMap.get(p.id) ?? 0;
    const owes = owesMap.get(p.id) ?? 0;
    return {
      personId: p.id,
      name: p.name,
      paid,
      owes,
      net: round2(paid - owes),
    };
  });
}

/**
 * Greedy settlement: repeatedly match the person owed the most against the
 * person who owes the most, producing the minimum number of transfers needed
 * to zero out every balance.
 */
export function computeTransfers(balances: Balance[]): Transfer[] {
  const creditors = balances
    .filter((b) => b.net > 0.004)
    .map((b) => ({ id: b.personId, name: b.name, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = balances
    .filter((b) => b.net < -0.004)
    .map((b) => ({ id: b.personId, name: b.name, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = round2(Math.min(debtor.amount, creditor.amount));

    if (amount > 0.004) {
      transfers.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amount,
      });
    }

    debtor.amount = round2(debtor.amount - amount);
    creditor.amount = round2(creditor.amount - amount);

    if (debtor.amount <= 0.004) i++;
    if (creditor.amount <= 0.004) j++;
  }

  return transfers;
}

export function formatINR(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}\u20B9${abs.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}