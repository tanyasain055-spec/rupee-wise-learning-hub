import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Leaf } from "lucide-react";
import { navItems } from "@/data/nav";

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Leaf className="h-4 w-4" />
            </span>
            <span className="font-display text-xl font-semibold text-foreground">MoneyWise</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((n) => (
              <Link
                key={n.to} to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
                activeProps={{ className: "bg-secondary font-semibold text-primary" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <button className="rounded-md p-2 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open && (
          <nav className="border-t border-border px-4 py-2 lg:hidden">
            {navItems.map((n) => (
              <Link
                key={n.to} to={n.to} onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-foreground"
                activeProps={{ className: "bg-secondary font-semibold text-primary" }}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-12">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground">
          MoneyWise is for learning only and is not financial advice. We never ask for bank details, OTPs or passwords.
        </div>
      </footer>
    </div>
  );
}
