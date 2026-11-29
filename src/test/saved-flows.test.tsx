import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType, ReactNode } from 'react';
import { Route as ExpensesRoute } from '@/routes/_authenticated/expenses';
import { Route as AcademyRoute } from '@/routes/academy';
import { Route as QuizRoute } from '@/routes/quiz';
import { quiz } from '@/data/content';
import type { ExpenseInput } from '@/lib/records';

const mocks = vi.hoisted(() => ({ list: vi.fn(), save: vi.fn(), remove: vi.fn(), profile: vi.fn(), updateProfile: vi.fn(), lessons: vi.fn(), complete: vi.fn(), scores: vi.fn(), score: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: <T,>(fn: T) => fn }));
vi.mock('@/components/AccountProvider', () => ({ useAccount: () => ({ user: { id: 'user-a', email: 'student@example.com' }, loading: false }) }));
vi.mock('@/lib/records.functions', () => ({ listExpenses: mocks.list, saveExpense: mocks.save, removeExpense: mocks.remove, getProfile: mocks.profile, updateProfile: mocks.updateProfile, getLessons: mocks.lessons, completeLesson: mocks.complete, getScores: mocks.scores, saveScore: mocks.score }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@tanstack/react-router', async original => ({ ...await original<typeof import('@tanstack/react-router')>(), Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a> }));
type Expense = ExpenseInput & { id: string };
let expenses: Expense[];
let completed: string[];
let scores: { id: string; score: number; total: number; completed_at: string }[];
beforeEach(() => {
  vi.clearAllMocks(); expenses = []; completed = []; scores = [];
  mocks.list.mockImplementation(async () => ({ rows: [...expenses], count: expenses.length }));
  mocks.save.mockImplementation(async ({ data }: { data: ExpenseInput }) => { const row = { ...data, id: data.id ?? '00000000-0000-4000-8000-000000000001' }; expenses = [...expenses.filter(r => r.id !== row.id), row]; return { id: row.id }; });
  mocks.remove.mockImplementation(async ({ data }: { data: { id: string } }) => { expenses = expenses.filter(r => r.id !== data.id); return { ok: true }; });
  mocks.profile.mockResolvedValue({ display_name: 'Student' }); mocks.updateProfile.mockResolvedValue({ display_name: 'Student' });
  mocks.lessons.mockImplementation(async () => [...completed]); mocks.complete.mockImplementation(async ({ data }: { data: { lessonId: string } }) => { completed.push(data.lessonId); return { ok: true }; });
  mocks.scores.mockImplementation(async () => [...scores]); mocks.score.mockImplementation(async ({ data }: { data: { id: string; answers: number[] } }) => { scores.push({ id: data.id, score: data.answers.filter((a, i) => a === quiz[i]?.answer).length, total: data.answers.length, completed_at: '2026-11-29T05:00:00Z' }); return { ok: true }; });
});
afterEach(cleanup);
function mount(Component: ComponentType | undefined) {
  if (!Component) throw new Error('Missing page');
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}><Component /></QueryClientProvider>);
}
describe('Saved page flows (mocked storage, not live Supabase)', () => {
  it('adds, retrieves, edits, and deletes a personal expense through the page', async () => {
    const first = mount(ExpensesRoute.options.component); await screen.findByText('0 expenses');
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Lunch' } });
    fireEvent.change(screen.getByLabelText('Amount (₹)'), { target: { value: '125.50' } });
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-29' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add expense' })); await screen.findByText('Lunch');
    expect(mocks.save).toHaveBeenCalledWith({ data: { description: 'Lunch', amount: 125.5, category: 'Need', date: '2026-11-29' } });
    first.unmount(); mount(ExpensesRoute.options.component); await screen.findByText('Lunch');
    fireEvent.click(screen.getByRole('button', { name: 'Edit Lunch' }));
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Dinner' } }); fireEvent.change(screen.getByLabelText('Amount (₹)'), { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' })); await screen.findByText('Dinner'); expect(expenses[0]?.amount).toBe(150);
    vi.spyOn(window, 'confirm').mockReturnValue(true); fireEvent.click(screen.getByRole('button', { name: 'Delete Dinner' })); await screen.findByText('0 expenses'); expect(expenses).toEqual([]);
  });
  it('retrieves completed lessons again after a fresh page and cache', async () => {
    const view = mount(AcademyRoute.options.component); await waitFor(() => expect(screen.getByRole('button', { name: 'Mark as complete' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Mark as complete' })); await screen.findByText('1 of 6 lessons completed'); expect(completed).toEqual(['budget']);
    view.unmount(); mount(AcademyRoute.options.component); await screen.findByText('1 of 6 lessons completed'); expect(screen.getByRole('button', { name: 'Completed ✓' })).toBeDisabled();
  });
  it('saves the completed quiz once and retrieves its score in a fresh page', async () => {
    const view = mount(QuizRoute.options.component);
    for (const [i, q] of quiz.entries()) {
      const answer = q.options[q.answer]; if (!answer) throw new Error('Missing answer');
      fireEvent.click(screen.getByRole('button', { name: answer, exact: true })); fireEvent.click(screen.getByRole('button', { name: i === quiz.length - 1 ? 'See result' : 'Next', exact: true }));
    }
    await screen.findByText('Score saved'); expect(mocks.score).toHaveBeenCalledOnce(); expect(scores[0]?.score).toBe(7);
    view.unmount(); mount(QuizRoute.options.component); await screen.findByText('7/7'); expect(mocks.score).toHaveBeenCalledOnce();
  });
  it('shows a failed save and preserves the expense for retry', async () => {
    mocks.save.mockRejectedValue(new Error('Could not save this expense. Please try again.')); mount(ExpensesRoute.options.component); await screen.findByText('0 expenses');
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Lunch' } }); fireEvent.change(screen.getByLabelText('Amount (₹)'), { target: { value: '125.50' } }); fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save this expense. Please try again.'); expect(screen.getByLabelText('Description')).toHaveValue('Lunch');
  });
});