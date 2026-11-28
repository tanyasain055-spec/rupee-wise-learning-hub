import { createFileRoute } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/Explain';
import { useAccount } from '@/components/AccountProvider';
import { listExpenses, saveExpense, removeExpense, getProfile, updateProfile } from '@/lib/records.functions';
import { expenseSchema, type ExpenseInput } from '@/lib/records';
import { inr } from '@/lib/finance';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/expenses')({
  head: () => ({ meta: [{ title: 'My Expenses — MoneyWise' }, { name: 'description', content: 'Manage your private expenses and MoneyWise profile.' }, { property: 'og:title', content: 'My Expenses — MoneyWise' }, { property: 'og:description', content: 'Your personal expense tracker.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: ExpensesPage,
});
function ExpensesPage() {
  const { user } = useAccount(); const client = useQueryClient();
  const fetchExpenses = useServerFn(listExpenses); const save = useServerFn(saveExpense); const remove = useServerFn(removeExpense);
  const fetchProfile = useServerFn(getProfile); const changeProfile = useServerFn(updateProfile);
  const [page, setPage] = useState(0); const [id, setId] = useState<string>();
  const [description, setDescription] = useState(''); const [amount, setAmount] = useState(''); const [category, setCategory] = useState<ExpenseInput['category']>('Need'); const [date, setDate] = useState('');
  const [error, setError] = useState(''); const [displayName, setDisplayName] = useState('');
  useEffect(() => { setDate(new Date().toLocaleDateString('en-CA')); }, []);
  const rows = useQuery({ queryKey: ['expenses', user?.id, page], queryFn: () => fetchExpenses({ data: { page } }), enabled: !!user });
  const profile = useQuery({ queryKey: ['profile', user?.id], queryFn: () => fetchProfile(), enabled: !!user });
  useEffect(() => { if (profile.data) setDisplayName(profile.data.display_name); }, [profile.data]);
  const reset = () => { setId(undefined); setDescription(''); setAmount(''); setError(''); };
  const mutation = useMutation({ mutationFn: (values: ExpenseInput) => save({ data: values }), onSuccess: async () => { reset(); await client.invalidateQueries({ queryKey: ['expenses'] }); toast.success('Expense saved'); }, onError: e => setError(e.message) });
  const deletion = useMutation({ mutationFn: (expenseId: string) => remove({ data: { id: expenseId } }), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['expenses'] }); toast.success('Expense deleted'); }, onError: e => toast.error(e.message) });
  const nameMutation = useMutation({ mutationFn: () => changeProfile({ data: { display_name: displayName } }), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['profile'] }); toast.success('Profile saved'); }, onError: e => toast.error(e.message) });
  function submit(e: FormEvent) { e.preventDefault(); const result = expenseSchema.safeParse({ ...(id ? { id } : {}), description, amount: Number(amount), category, date }); if (!result.success) { setError(result.error.issues[0]?.message ?? 'Check your expense details'); return; } setError(''); mutation.mutate(result.data); }
  const field = 'mt-2 w-full rounded-lg border border-input bg-background px-3 py-2';
  return <div><PageHeader eyebrow="Account" title="My Expenses" subtitle={user?.email ?? ''} />
    <form onSubmit={e => { e.preventDefault(); nameMutation.mutate(); }} className="mb-8 flex flex-wrap items-end gap-3">
      <label className="text-sm font-medium">Display name<input required maxLength={80} value={displayName} onChange={e => setDisplayName(e.target.value)} className={field} /></label><Button variant="outline" disabled={nameMutation.isPending || profile.isPending}>Save profile</Button>
      {profile.isError && <p role="alert" className="text-sm text-destructive">{profile.error.message}</p>}
    </form>
    <form onSubmit={submit} className="grid gap-4 rounded-lg border border-border p-6 sm:grid-cols-2">
      <label className="text-sm font-medium">Description<input required maxLength={200} value={description} onChange={e => setDescription(e.target.value)} className={field} /></label>
      <label className="text-sm font-medium">Amount (₹)<input required type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className={field} /></label>
      <label className="text-sm font-medium">Category<select value={category} onChange={e => { const parsed = expenseSchema.shape.category.safeParse(e.target.value); if (parsed.success) setCategory(parsed.data); }} className={field}><option>Need</option><option>Want</option><option>Saving</option></select></label>
      <label className="text-sm font-medium">Date<input required type="date" value={date} onChange={e => setDate(e.target.value)} className={field} /></label>
      <div className="flex gap-2"><Button disabled={mutation.isPending} type="submit"><Plus />{mutation.isPending ? 'Saving…' : id ? 'Save changes' : 'Add expense'}</Button>{id && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </form>
    <section className="mt-8"><h2 className="font-display text-2xl font-semibold">Your expenses</h2>
      {rows.isPending && <p role="status" className="mt-4">Loading expenses…</p>}
      {rows.isError && <div role="alert" className="mt-4 text-destructive">{rows.error.message} <Button variant="outline" onClick={() => void rows.refetch()}>Retry</Button></div>}
      {rows.data && <><p className="mt-2 text-sm text-muted-foreground">{rows.data.count} expenses</p>{!rows.data.rows.length && <p className="mt-4">No expenses on this page.</p>}
        <ul className="mt-4 divide-y divide-border">{rows.data.rows.map(r => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="break-words font-medium">{r.description}</p><p className="text-xs text-muted-foreground">{r.category} · {r.date}</p></div><div className="flex shrink-0 items-center gap-2"><span className="font-semibold">{inr(r.amount)}</span><Button variant="ghost" size="icon" aria-label={`Edit ${r.description}`} title="Edit expense" onClick={() => { setId(r.id); setDescription(r.description); setAmount(String(r.amount)); const c = expenseSchema.shape.category.safeParse(r.category); if (c.success) setCategory(c.data); setDate(r.date); setError(''); }}><Pencil /></Button><Button variant="ghost" size="icon" disabled={deletion.isPending} aria-label={`Delete ${r.description}`} title="Delete expense" onClick={() => { if (window.confirm(`Delete ${r.description}?`)) deletion.mutate(r.id); }}><Trash2 /></Button></div></li>)}</ul>
        <div className="mt-4 flex items-center gap-3"><Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button><span className="text-sm">Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * 50 >= rows.data.count} onClick={() => setPage(p => p + 1)}>Next</Button></div></>}
    </section></div>;
}