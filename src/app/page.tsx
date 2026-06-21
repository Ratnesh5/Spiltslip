"use client";

import { useMemo, useState } from "react";
import PersonPill from "@/components/PersonPill";
import {
  type Person,
  type BillItem,
  computeBalances,
  computeTransfers,
  formatINR,
} from "@/lib/settle";

const DIGITAL_HEROES_URL = "https://digitalheroesco.com";
const CONTACT_NAME = "Ratnesh Jhavar"; // TODO: replace with your full name
const CONTACT_EMAIL = "ratjhavar05@gmail.com"; // TODO: replace with your real, reachable email

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const STARTER_PEOPLE: Person[] = [
  { id: uid(), name: "You" },
  { id: uid(), name: "Friend" },
];

export default function Home() {
  const [people, setPeople] = useState<Person[]>(STARTER_PEOPLE);
  const [items, setItems] = useState<BillItem[]>([]);

  const [newPersonName, setNewPersonName] = useState("");
  const [itemLabel, setItemLabel] = useState("");
  const [itemAmount, setItemAmount] = useState("");
  const [itemPaidBy, setItemPaidBy] = useState<string>(STARTER_PEOPLE[0].id);
  const [itemSharedBy, setItemSharedBy] = useState<string[]>(
    STARTER_PEOPLE.map((p) => p.id)
  );
  const [formError, setFormError] = useState<string | null>(null);

  const balances = useMemo(() => computeBalances(people, items), [people, items]);
  const transfers = useMemo(() => computeTransfers(balances), [balances]);
  const total = useMemo(() => items.reduce((s, i) => s + (i.amount || 0), 0), [items]);

  function addPerson() {
    const name = newPersonName.trim();
    if (!name) return;
    if (people.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      setFormError("Someone with that name is already on the bill.");
      return;
    }
    const person = { id: uid(), name };
    setPeople((prev) => [...prev, person]);
    setItemSharedBy((prev) => [...prev, person.id]);
    setNewPersonName("");
    setFormError(null);
  }

  function removePerson(id: string) {
    if (people.length <= 2) {
      setFormError("A bill needs at least two people.");
      return;
    }
    const stillUsed = items.some((i) => i.paidBy === id || i.sharedBy.includes(id));
    if (stillUsed) {
      setFormError("Remove or reassign this person's items before removing them.");
      return;
    }
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setItemSharedBy((prev) => prev.filter((pid) => pid !== id));
    if (itemPaidBy === id) {
      setItemPaidBy(people.find((p) => p.id !== id)?.id ?? "");
    }
  }

  function toggleShared(id: string) {
    setItemSharedBy((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  function addItem() {
    const label = itemLabel.trim() || "Item";
    const amount = parseFloat(itemAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter an amount greater than ₹0.");
      return;
    }
    if (!itemPaidBy) {
      setFormError("Choose who paid for this item.");
      return;
    }
    if (itemSharedBy.length === 0) {
      setFormError("Choose at least one person sharing this item.");
      return;
    }

    const item: BillItem = {
      id: uid(),
      label,
      amount,
      paidBy: itemPaidBy,
      sharedBy: itemSharedBy,
    };
    setItems((prev) => [...prev, item]);
    setItemLabel("");
    setItemAmount("");
    setFormError(null);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function resetAll() {
    setItems([]);
    setFormError(null);
  }

  return (
    <div className="flex-1 flex flex-col items-center px-4 py-10 sm:py-16">
      <header className="w-full max-w-xl mb-8 text-center">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-ink-soft mb-2">
          No. 001 · Bill Settlement
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Splitslip</h1>
        <p className="mt-2 text-ink-soft text-sm sm:text-base">
          Add what was bought, who paid, and who shared it. Get the exact
          transfers needed to settle up — no rounding fights.
        </p>
      </header>

      <main className="w-full max-w-xl flex flex-col gap-6">
        {/* People */}
        <section className="bg-paper-raised rounded-xl border border-rule p-5">
          <h2 className="font-semibold text-sm uppercase tracking-wide text-ink-soft mb-3">
            People on this bill
          </h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {people.map((p) => (
              <span
                key={p.id}
                className="group inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full bg-ink text-paper text-sm font-medium"
              >
                {p.name}
                <button
                  type="button"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => removePerson(p.id)}
                  className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-paper/20 transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPerson()}
              placeholder="Add a name"
              className="flex-1 min-w-0 rounded-lg border border-rule bg-paper px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
            />
            <button
              type="button"
              onClick={addPerson}
              className="rounded-lg bg-ink text-paper px-4 py-2 text-sm font-medium hover:opacity-85 transition-opacity"
            >
              Add
            </button>
          </div>
        </section>

        {/* Add item */}
        <section className="bg-paper-raised rounded-xl border border-rule p-5">
          <h2 className="font-semibold text-sm uppercase tracking-wide text-ink-soft mb-3">
            Add an item
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 mb-3">
            <input
              type="text"
              value={itemLabel}
              onChange={(e) => setItemLabel(e.target.value)}
              placeholder="What was it? (e.g. Dinner at Mess)"
              className="rounded-lg border border-rule bg-paper px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
            />
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft font-mono text-sm">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={itemAmount}
                onChange={(e) => setItemAmount(e.target.value)}
                placeholder="0.00"
                className="w-full sm:w-36 rounded-lg border border-rule bg-paper pl-7 pr-3 py-2 text-sm font-mono focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
              />
            </div>
          </div>

          <div className="mb-3">
            <p className="text-xs text-ink-soft mb-1.5">Paid by</p>
            <div className="flex flex-wrap gap-2">
              {people.map((p) => (
                <PersonPill
                  key={p.id}
                  label={p.name}
                  active={itemPaidBy === p.id}
                  onToggle={() => setItemPaidBy(p.id)}
                  tone="owed"
                />
              ))}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs text-ink-soft mb-1.5">Shared by</p>
            <div className="flex flex-wrap gap-2">
              {people.map((p) => (
                <PersonPill
                  key={p.id}
                  label={p.name}
                  active={itemSharedBy.includes(p.id)}
                  onToggle={() => toggleShared(p.id)}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={addItem}
            className="w-full rounded-lg bg-ink text-paper py-2.5 text-sm font-medium hover:opacity-85 transition-opacity"
          >
            Add to bill
          </button>

          {formError && (
            <p role="alert" className="mt-3 text-sm text-owes">
              {formError}
            </p>
          )}
        </section>

        {/* Receipt of items */}
        {items.length > 0 && (
          <section className="bg-paper-raised rounded-xl border border-rule torn-edge-bottom overflow-hidden">
            <div className="p-5 pb-7">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-sm uppercase tracking-wide text-ink-soft">
                  The bill
                </h2>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs text-ink-soft hover:text-owes underline underline-offset-2"
                >
                  Clear all
                </button>
              </div>
              <ul className="flex flex-col gap-3">
                {items.map((item) => {
                  const payer = people.find((p) => p.id === item.paidBy);
                  const sharers = item.sharedBy
                    .map((id) => people.find((p) => p.id === id)?.name)
                    .filter(Boolean);
                  return (
                    <li
                      key={item.id}
                      className="receipt-enter flex items-start justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.label}</p>
                        <p className="text-ink-soft text-xs mt-0.5">
                          {payer?.name} paid · split between {sharers.join(", ")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-medium">
                          {formatINR(item.amount)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${item.label}`}
                          onClick={() => removeItem(item.id)}
                          className="text-ink-soft hover:text-owes transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="dotted-rule my-4" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                  Total
                </span>
                <span className="font-mono text-lg font-semibold">
                  {formatINR(total)}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Balances + settlement */}
        {items.length > 0 && (
          <section className="bg-paper-raised rounded-xl border border-rule p-5 pt-7">
            <h2 className="font-semibold text-sm uppercase tracking-wide text-ink-soft mb-4">
              Who owes what
            </h2>
            <ul className="flex flex-col gap-2 mb-5">
              {balances.map((b) => (
                <li key={b.personId} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{b.name}</span>
                  <span
                    className={`font-mono font-medium ${
                      b.net > 0.004
                        ? "text-owed"
                        : b.net < -0.004
                        ? "text-owes"
                        : "text-ink-soft"
                    }`}
                  >
                    {b.net > 0.004
                      ? `gets back ${formatINR(b.net)}`
                      : b.net < -0.004
                      ? `owes ${formatINR(-b.net)}`
                      : "settled"}
                  </span>
                </li>
              ))}
            </ul>

            {transfers.length > 0 ? (
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-soft mb-2">
                  Settle up with {transfers.length}{" "}
                  {transfers.length === 1 ? "transfer" : "transfers"}
                </p>
                <ul className="flex flex-col gap-2">
                  {transfers.map((t, idx) => (
                    <li
                      key={idx}
                      className="receipt-enter flex items-center justify-between gap-3 rounded-lg bg-paper px-3 py-2.5 border border-rule"
                    >
                      <span className="text-sm flex items-center gap-1.5">
                        <span className="font-medium text-owes bg-owes-soft px-1.5 py-0.5 rounded">
                          {t.fromName}
                        </span>
                        <span className="text-ink-soft">→</span>
                        <span className="font-medium text-owed bg-owed-soft px-1.5 py-0.5 rounded">
                          {t.toName}
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-sm">
                        {formatINR(t.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">Everyone&rsquo;s already settled up.</p>
            )}
          </section>
        )}
      </main>

      <footer className="w-full max-w-xl mt-12 flex flex-col items-center gap-4 text-center">
        <a
          href={DIGITAL_HEROES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-sm font-medium hover:bg-ink hover:text-paper transition-colors"
        >
          Built for Digital Heroes
        </a>
        <p className="font-mono text-xs text-ink-soft">
          {CONTACT_NAME} · {CONTACT_EMAIL}
        </p>
      </footer>
    </div>
  );
}