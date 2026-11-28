import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/Explain';
import { useAccount } from '@/components/AccountProvider';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [{ title: 'Sign in — MoneyWise' }, { name: 'description', content: 'Sign in to save your MoneyWise expenses, lesson progress and quiz scores.' }, { property: 'og:title', content: 'Sign in — MoneyWise' }, { property: 'og:description', content: 'Your private MoneyWise account.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AuthPage,
});
function AuthPage() {
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } }) : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) { setError(result.error.message); return; }
      if (signup && !result.data.session) { setMessage('Check your email to confirm your account, then sign in.'); return; }
      await navigate({ to: '/expenses' });
    } catch { setError('Could not connect. Please try again.'); }
    finally { setBusy(false); }
  }
  if (loading) return <p role="status">Checking your account…</p>;
  if (user) return <div><PageHeader eyebrow="Account" title="You’re signed in" subtitle={user.email ?? ''} /><Button asChild><Link to="/expenses">My expenses</Link></Button></div>;
  return <div className="mx-auto max-w-md"><PageHeader eyebrow="Account" title={signup ? 'Create your account' : 'Welcome back'} subtitle="MoneyWise" />
    <div className="mb-6 flex gap-2"><Button variant={signup ? 'outline' : 'default'} onClick={() => { setSignup(false); setError(''); setMessage(''); }}>Log in</Button><Button variant={signup ? 'default' : 'outline'} onClick={() => { setSignup(true); setError(''); setMessage(''); }}>Sign up</Button></div>
    <form onSubmit={submit} className="space-y-4">
      {signup && <label className="block text-sm font-medium">Display name<input required maxLength={80} autoComplete="nickname" value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2" /></label>}
      <label className="block text-sm font-medium">Email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2" /></label>
      <label className="block text-sm font-medium">Password<input type="password" required minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2" /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{message && <p role="status" className="text-sm text-primary">{message}</p>}
      <Button disabled={busy} type="submit">{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</Button>
    </form></div>;
}