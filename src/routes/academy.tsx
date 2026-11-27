import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { lessons } from "@/data/content";
import { Explain, PageHeader } from "@/components/Explain";

export const Route = createFileRoute("/academy")({
  head: () => ({
    meta: [
      { title: "Finance Academy — MoneyWise" },
      { name: "description", content: "Bite-sized lessons on budgeting, credit, SIPs, tax and UPI safety for Indian students." },
      { property: "og:title", content: "Finance Academy — MoneyWise" },
      { property: "og:description", content: "Bite-sized money lessons in English and Hinglish." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Academy,
});

function Academy() {
  const [activeId, setActiveId] = useState(lessons[0]?.id ?? "");
  const [done, setDone] = useState<string[]>([]);
  const active = lessons.find((l) => l.id === activeId) ?? lessons[0];
  return (
    <div>
      <PageHeader eyebrow="Finance Academy" title="Learn money, one lesson at a time" subtitle="Short lessons you can finish between lectures." />
      <p className="mb-4 text-sm text-muted-foreground">{done.length} of {lessons.length} lessons completed</p>
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-2">
          {lessons.map((l) => (
            <button
              key={l.id} onClick={() => setActiveId(l.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${l.id === activeId ? "border-primary bg-secondary" : "border-border hover:bg-muted"}`}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{l.title}</span>
                <span className="text-xs text-muted-foreground">{l.level} · {l.minutes} min</span>
              </span>
              {done.includes(l.id) && <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />}
            </button>
          ))}
        </div>
        {active && (
          <article className="rounded-2xl border border-border p-6 shadow-card">
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {active.minutes} min read</span>
            <h2 className="mt-2 font-display text-2xl font-semibold">{active.title}</h2>
            <div className="mt-4"><Explain key={active.id} en={active.en} hi={active.hi} /></div>
            <div className="mt-4 rounded-xl border-l-4 border-primary bg-muted p-4 text-sm"><b>Pro tip:</b> {active.tip}</div>
            <button
              onClick={() => setDone((d) => (d.includes(active.id) ? d : [...d, active.id]))}
              className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              {done.includes(active.id) ? "Completed ✓" : "Mark as complete"}
            </button>
          </article>
        )}
      </div>
    </div>
  );
}
