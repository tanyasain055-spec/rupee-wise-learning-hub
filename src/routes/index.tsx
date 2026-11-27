import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { navItems } from "@/data/nav";
import { lessons } from "@/data/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MoneyWise — Money basics for Indian students" },
      { name: "description", content: "Learn budgeting, SIPs, EMIs and scam safety with simple tools made for Indian college students." },
      { property: "og:title", content: "MoneyWise — Money basics for Indian students" },
      { property: "og:description", content: "Simple lessons and calculators in ₹, with Hinglish explanations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const facts = [
  { v: "₹500/mo", l: "SIP for 20 years at 12% ≈ ₹5 lakh" },
  { v: "1930", l: "Cyber fraud helpline" },
  { v: "750+", l: "A healthy credit score" },
];

function Index() {
  const tools = navItems.filter((n) => n.to !== "/");
  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl bg-hero p-8 text-primary-foreground md:p-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5" /> Made for Indian students
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight md:text-5xl">
          Paisa samjho, future banao.
        </h1>
        <p className="mt-4 max-w-xl text-primary-foreground/85">
          Learn budgeting, saving, investing and staying safe from scams — in simple English, with Hinglish when you want it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/academy" className="inline-flex items-center gap-2 rounded-lg bg-background px-5 py-2.5 text-sm font-semibold text-primary">
            Start learning <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/budget" className="rounded-lg border border-primary-foreground/40 px-5 py-2.5 text-sm font-semibold">
            Plan my budget
          </Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.v} className="rounded-xl bg-primary-foreground/10 p-4">
              <p className="text-2xl font-bold">{f.v}</p>
              <p className="text-sm text-primary-foreground/80">{f.l}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-semibold">Your toolkit</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.to} to={t.to} className="group rounded-2xl border border-border bg-card p-5 shadow-card transition hover:border-primary/40">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                <t.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-semibold">{t.label === "EMI" || t.label === "SIP" ? `${t.label} Calculator` : t.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold">Popular lessons</h2>
          <Link to="/academy" className="text-sm font-medium text-primary">See all</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {lessons.slice(0, 3).map((l) => (
            <div key={l.id} className="rounded-2xl border border-border p-5">
              <p className="text-xs text-muted-foreground">{l.level} · {l.minutes} min</p>
              <p className="mt-2 font-semibold">{l.title}</p>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{l.en}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
