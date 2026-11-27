import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Phone, ShieldCheck } from "lucide-react";
import { scams } from "@/data/content";
import { Explain, PageHeader } from "@/components/Explain";

export const Route = createFileRoute("/scams")({
  head: () => ({
    meta: [
      { title: "Financial Scam Awareness — MoneyWise" },
      { name: "description", content: "Learn to spot UPI frauds, fake job offers, loan app traps and digital arrest scams." },
      { property: "og:title", content: "Financial Scam Awareness — MoneyWise" },
      { property: "og:description", content: "Common scams targeting Indian students and how to stay safe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScamsPage,
});

const rules = ["Never share OTP, UPI PIN, CVV or passwords", "No genuine job asks you to pay", "Guaranteed high returns = red flag", "Pause before you click links under pressure"];

function ScamsPage() {
  return (
    <div>
      <PageHeader eyebrow="Stay safe" title="Financial Scam Awareness" subtitle="Scammers target students the most. Here's how to spot them early." />
      <div className="mb-8 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl bg-hero p-5 text-primary-foreground sm:flex">
        <Phone className="h-8 w-8 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">Lost money to a fraud? Call 1930 immediately.</p>
          <p className="text-sm text-primary-foreground/80">Or report at cybercrime.gov.in. Acting within hours improves the chance of recovery.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {scams.map((s) => (
          <div key={s.title} className="rounded-2xl border border-border p-5 shadow-card">
            <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 shrink-0 text-destructive" /> {s.title}</p>
            <p className="mt-3 text-sm"><span className="font-medium text-destructive">Red flag: </span><span className="text-muted-foreground">{s.sign}</span></p>
            <p className="mt-2 text-sm"><span className="font-medium text-primary">What to do: </span><span className="text-muted-foreground">{s.action}</span></p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border p-5">
          <p className="mb-3 font-semibold">Golden rules</p>
          <ul className="space-y-2">
            {rules.map((r) => <li key={r} className="flex gap-2 text-sm"><ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> {r}</li>)}
          </ul>
        </div>
        <Explain
          en="Scammers create urgency or greed so you act without thinking. If a message rushes you or promises easy money, stop, verify through the official app or number, and never share codes."
          hi="Scammer jaldi-baazi ya laalach dikhaate hain taaki aap bina soche kaam karo. Agar koi message pressure daale ya easy paise ka vaada kare, ruko, official app se check karo, aur OTP kabhi share mat karo."
        />
      </div>
    </div>
  );
}
