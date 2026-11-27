import { useState } from "react";
import { Lightbulb } from "lucide-react";

/** Simple-English explanation with an optional Hinglish version. */
export function Explain({ en, hi, title = "In simple words" }: { en: string; hi: string; title?: string }) {
  const [hinglish, setHinglish] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-secondary p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-secondary-foreground">
          <Lightbulb className="h-4 w-4 shrink-0" /> {title}
        </span>
        <button
          onClick={() => setHinglish((v) => !v)}
          className="rounded-full border border-primary/30 bg-background px-3 py-1 text-xs font-medium text-primary hover:bg-accent"
        >
          {hinglish ? "English" : "Hinglish mein"}
        </button>
      </div>
      <p className="text-sm leading-relaxed text-foreground/80">{hinglish ? hi : en}</p>
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export function NumberField({
  label, value, onChange, min, max, step = 1, prefix, suffix,
}: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; prefix?: string; suffix?: string;
}) {
  return (
    <label className="block">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="flex items-center rounded-md border border-input bg-background px-2 py-1 text-sm">
          {prefix && <span className="text-muted-foreground">{prefix}</span>}
          <input
            type="number"
            aria-label={label}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="w-24 bg-transparent text-right outline-hidden"
          />
          {suffix && <span className="ml-1 text-muted-foreground">{suffix}</span>}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary" aria-hidden="true" tabIndex={-1}
      />
    </label>
  );
}

export function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${highlight ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
      <p className={`text-xs ${highlight ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
