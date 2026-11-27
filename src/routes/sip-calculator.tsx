import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { calcSip, inr } from "@/lib/finance";
import { Explain, NumberField, PageHeader, Stat } from "@/components/Explain";

export const Route = createFileRoute("/sip-calculator")({
  head: () => ({
    meta: [
      { title: "SIP Calculator — MoneyWise" },
      { name: "description", content: "See how a monthly SIP in mutual funds can grow over time, in ₹." },
      { property: "og:title", content: "SIP Calculator — MoneyWise" },
      { property: "og:description", content: "Watch small monthly savings grow with compounding." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SipPage,
});

function SipPage() {
  const [monthly, setMonthly] = useState(2000);
  const [ret, setRet] = useState(12);
  const [years, setYears] = useState(10);
  const { invested, futureValue, gains } = calcSip(monthly, ret, years);
  const bars = Array.from({ length: Math.min(years, 30) }, (_, i) => calcSip(monthly, ret, i + 1));
  const max = bars[bars.length - 1]?.futureValue ?? 1;
  return (
    <div>
      <PageHeader eyebrow="Calculator" title="SIP Calculator" subtitle="Small amounts, invested regularly, can become something big." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-2xl border border-border p-6 shadow-card">
          <NumberField label="Monthly investment" prefix="₹" value={monthly} onChange={setMonthly} min={100} max={100000} step={100} />
          <NumberField label="Expected return (per year)" suffix="%" value={ret} onChange={setRet} min={1} max={25} step={0.5} />
          <NumberField label="Time period" suffix="yrs" value={years} onChange={setYears} min={1} max={40} />
        </div>
        <div className="space-y-4 rounded-2xl border border-border p-6 shadow-card">
          <Stat label="Estimated value" value={inr(futureValue)} highlight />
          <div className="grid grid-cols-2 gap-4">
            <Stat label="You invest" value={inr(invested)} />
            <Stat label="Estimated gains" value={inr(gains)} />
          </div>
          <div className="flex h-32 items-end gap-1" aria-label="Growth by year">
            {bars.map((b, i) => (
              <div key={i} className="flex-1 rounded-t bg-chart-2" style={{ height: `${(b.futureValue / max) * 100}%` }} title={`Year ${i + 1}: ${inr(b.futureValue)}`} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Returns are not guaranteed. Mutual funds are subject to market risk.</p>
        </div>
      </div>
      <div className="mt-6">
        <Explain
          en="A SIP (Systematic Investment Plan) invests a fixed amount in a mutual fund every month. Your gains get reinvested and earn more gains — this is compounding. Starting early matters more than investing a lot."
          hi="SIP mein har mahine ek fixed amount mutual fund mein jaata hai. Jo profit hota hai woh bhi invest hota rehta hai — isko compounding kehte hain. Jaldi shuru karna, zyada paisa daalne se bhi zyada important hai."
        />
      </div>
    </div>
  );
}
