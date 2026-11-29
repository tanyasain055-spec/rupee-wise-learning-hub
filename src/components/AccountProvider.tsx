import { Fragment, createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

const AccountContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });
export const useAccount = () => useContext(AccountContext);
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const queries = useQueryClient();
  useEffect(() => {
    let active = true;
    let revision = 0;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) return;
      revision++;
      if (event === 'SIGNED_OUT') {
        void queries.cancelQueries();
        queries.clear();
      }
      setUser(session?.user ?? null); setLoading(false);
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queries.invalidateQueries();
    });
    const currentRevision = revision;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && currentRevision === revision) { setUser(data.user); setLoading(false); }
    }).catch(() => { if (active) setLoading(false); });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queries]);
  return <AccountContext.Provider value={{ user, loading }}><Fragment key={user?.id ?? 'signed-out'}>{children}</Fragment></AccountContext.Provider>;
}