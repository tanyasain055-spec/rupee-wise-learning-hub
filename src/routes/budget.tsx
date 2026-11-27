import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { inr } from "@/lib/finance";
import { Explain, PageHeader, Stat } from "@/components/Explain";

export const Route = createFileRoute("/budget")({
  head: () => ({
    meta: [
      { title: "Monthly Budget Planner — MoneyWise" },
      { name: "description", content: "Plan your monthly student budget in ₹ with the 50/30/20 rule." },
      { property: "og:title", content: "Monthly Budget Planner — MoneyWise" },
      { property: "og:description", content: "Track needs, wants and savings against your monthly income." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BudgetPage,
});

type Kind = "Need" | "Want" | "Saving";
type Item = { id: number; name: string; amount: number; kind: Kind };
const target: Record<Kind, number> = { Need: 50, Want: 30, Saving: 20 };
const color: Record<Kind, string> = { Need: "bg-chart-1", Want: "bg-chart-3", Saving: "bg-chart-2" };

const sample: Item[] = [
  { id: 1, name: "PG / Hostel rent", amount: 6000, kind: "Need" },
  { id: 2, name: "Food & mess", amount: 3000, kind: "Need" },
  { id: 3, name: "Metro / auto", amount: 1000, kind: "Need" },
  { id: 4, name: "Mobile recharge", amount: 300, kind: "Need" },
  { id: 5, name: "Eating out & Swiggy", amount: 1500, kind: "Want" },
  { id: 6, name: "OTT & movies", amount: 500, kind: "Want" },
  { id: 7, name: "SIP", amount: 1000, kind: "Saving" },
];

function BudgetPage() {
  const [income, setIncome] = useState(15000);
  const [items, setItems] = useState<Item[]>(sample);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [kind, setKind] = useState<Kind>("Need");

  const spent = items.reduce((s, i) => s + i.amount, 0);
  const left = income - spent;
  const byKind = (k: Kind) => items.filter((i) => i.kind === k).reduce((s, i) => s + i.amount, 0);

  const add = () => {
    if (!name.trim() || amount <= 0) return;
    setItems((xs) => [...xs, { id: Date.now(), name: name.trim(), amount, kind }]);
    setName(""); setAmount(0);
  };

  return (
    <div>
      <PageHeader eyebrow="Planner" title="Monthly Budget Planner" subtitle="Enter your pocket money, stipend or salary and plan where it goes. Nothing is saved or shared." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-2xl border border-border p-6 shadow-card">
          <label className="block text-sm font-medium">Monthly income (₹)
            <input type="number" value={income} onChange={(e) => setIncome(Number(e.target.value) || 0)}
              className="mt-2 w-full rounded-lg border border-input px-3 py-2" />
          </label>
          <div className="mt-6 grid gap-2 sm:grid-cols-[minmax(0,1fr)_120px_110px_auto]">
            <input placeholder="Expense name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-input px-3 py-2 text-sm" />
            <input type="number" aria-label="Amount" placeholder="₹" value={amount || ""} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="rounded-lg border border-input px-3 py-2 text-sm" />
            <select aria-label="Type" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
              <option>Need</option><option>Want</option><option>Saving</option>
            </select>
            <button onClick={add} className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {items.map((i) => (
              <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color[i.kind]}`} />
                  <span className="truncate">{i.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{i.kind}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-medium">{inr(i.amount)}</span>
                  <button aria-label={`Remove ${i.name}`} onClick={() => setItems((xs) => xs.filter((x) => x.id !== i.id))} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <Stat label={left >= 0 ? "Left this month" : "Over budget by"} value={inr(Math.abs(left))} highlight />
          <div className="rounded-2xl border border-border p-5">
            <p className="mb-4 font-semibold">50 / 30 / 20 check</p>
            {(Object.keys(target) as Kind[]).map((k) => {
              const pct = income > 0 ? (byKind(k) / income) * 100 : 0;
              return (
                <div key={k} className="mb-4">
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{k}s</span>
                    <span className="text-muted-foreground">{pct.toFixed(0)}% / {target[k]}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full ${color[k]}`} style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Explain
            en="Try to keep needs under 50% and wants under 30% of your income, and save at least 20%. If you're over, cut a 'want' first."
            hi="Koshish karo ki zarooratein 50% se kam aur shauk 30% se kam rahe, aur kam se kam 20% save ho. Agar budget se bahar ho, toh pehle 'want' wala kharcha kam karo."
          />
        </div>
      </div>
    </div>
  );
}
