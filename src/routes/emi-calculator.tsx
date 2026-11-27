import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { calcEmi, inr } from "@/lib/finance";
import { Explain, NumberField, PageHeader, Stat } from "@/components/Explain";

export const Route = createFileRoute("/emi-calculator")({
  head: () => ({
    meta: [
      { title: "EMI Calculator — MoneyWise" },
      { name: "description", content: "Calculate monthly EMI and total interest for education, bike or phone loans in ₹." },
      { property: "og:title", content: "EMI Calculator — MoneyWise" },
      { property: "og:description", content: "Know the real cost of a loan before you take it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmiPage,
});

function EmiPage() {
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(5);
  const { emi, totalInterest, totalPayment } = calcEmi(amount, rate, years * 12);
  const interestPct = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;
  return (
    <div>
      <PageHeader eyebrow="Calculator" title="EMI Calculator" subtitle="See exactly how much a loan costs each month — and in total." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-2xl border border-border p-6 shadow-card">
          <NumberField label="Loan amount" prefix="₹" value={amount} onChange={setAmount} min={10000} max={5000000} step={10000} />
          <NumberField label="Interest rate (per year)" suffix="%" value={rate} onChange={setRate} min={1} max={30} step={0.1} />
          <NumberField label="Loan tenure" suffix="yrs" value={years} onChange={setYears} min={1} max={30} />
        </div>
        <div className="space-y-4 rounded-2xl border border-border p-6 shadow-card">
          <Stat label="Monthly EMI" value={inr(emi)} highlight />
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Total interest" value={inr(totalInterest)} />
            <Stat label="Total payment" value={inr(totalPayment)} />
          </div>
          <div>
            <div className="flex h-3 overflow-hidden rounded-full bg-chart-2">
              <div className="bg-chart-5" style={{ width: `${interestPct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>Principal {(100 - interestPct).toFixed(0)}%</span><span>Interest {interestPct.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <Explain
          en="EMI (Equated Monthly Instalment) is the fixed amount you pay every month to repay a loan. A longer tenure lowers the EMI but increases the total interest you pay."
          hi="EMI woh fixed amount hai jo aap har mahine loan chukaane ke liye dete ho. Tenure lamba karoge toh EMI kam hogi, lekin total interest zyada dena padega."
        />
      </div>
    </div>
  );
}
