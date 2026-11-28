import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Menu, X, Leaf } from "lucide-react";
import { navItems } from "@/data/nav";
import { useAccount } from "@/components/AccountProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAccount();
  const [signingOut, setSigningOut] = useState(false);
  const queries = useQueryClient();
  const navigate = useNavigate();
  async function logout() {
    setSigningOut(true);
    try {
      await queries.cancelQueries(); queries.clear();
      const { error } = await supabase.auth.signOut();
      if (error) { toast.error(error.message); return; }
      await navigate({ to: '/auth', replace: true });
    } catch { toast.error('Could not log out. Please try again.'); }
    finally { setSigningOut(false); }
  }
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
          <nav className="hidden items-center gap-1 xl:flex">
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
          <div className="ml-auto flex min-w-0 items-center gap-2">
            {loading ? <span className="text-xs text-muted-foreground">Checking account…</span> : user ? <><span className="hidden max-w-36 truncate text-xs text-muted-foreground sm:block" title={user.email}>Signed in: {user.email}</span><Button size="sm" variant="outline" disabled={signingOut} onClick={logout}>{signingOut ? 'Logging out…' : 'Log out'}</Button></> : <Button asChild size="sm" variant="outline"><Link to="/auth">Log in</Link></Button>}
          </div>
          <Button variant="ghost" size="icon" className="shrink-0 xl:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        {open && (
          <nav className="border-t border-border px-4 py-2 xl:hidden">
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
          MoneyWise is for learning only and is not financial advice. We never ask for bank details, OTPs or banking passwords.
        </div>
      </footer>
    </div>
  );
}
