import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { Route } from '@/routes/auth';
import { SiteLayout } from '@/components/SiteLayout';

const mocks = vi.hoisted(() => ({ signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), navigate: vi.fn(), account: { user: null as { id: string; email: string } | null, loading: false } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { signUp: mocks.signUp, signInWithPassword: mocks.signIn, signOut: mocks.signOut } } }));
vi.mock('@/components/AccountProvider', () => ({ useAccount: () => mocks.account }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
vi.mock('@tanstack/react-router', async original => ({ ...await original<typeof import('@tanstack/react-router')>(), useNavigate: () => mocks.navigate, Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a> }));

beforeEach(() => { vi.clearAllMocks(); mocks.account.user = null; mocks.signUp.mockResolvedValue({ data: { session: null }, error: null }); mocks.signIn.mockResolvedValue({ data: { session: { user: { id: 'user-a' } } }, error: null }); mocks.signOut.mockResolvedValue({ error: null }); });
afterEach(cleanup);
function auth() { const Auth = Route.options.component; if (!Auth) throw new Error('Missing auth page'); render(<Auth />); }
function fillLogin() { fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'student@example.com' } }); fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } }); }
describe('Email account controls (mocked service)', () => {
  it('waits for email confirmation instead of treating signup as logged in', async () => {
    auth(); fireEvent.click(screen.getByRole('button', { name: 'Sign up' })); fillLogin(); fireEvent.change(screen.getByLabelText('Display name'), { target: { value: 'Student' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await screen.findByText('Check your email to confirm your account, then sign in.');
    expect(mocks.signUp).toHaveBeenCalledWith({ email: 'student@example.com', password: 'test-password', options: { emailRedirectTo: window.location.origin, data: { display_name: 'Student' } } });
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it('navigates to expenses after successful password login', async () => {
    auth(); fillLogin(); fireEvent.submit(screen.getByLabelText('Password').closest('form') as HTMLFormElement);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: '/expenses' }));
    expect(mocks.signIn).toHaveBeenCalledWith({ email: 'student@example.com', password: 'test-password' });
  });
  it('shows login errors without navigating', async () => {
    mocks.signIn.mockResolvedValue({ data: {}, error: { message: 'Invalid login credentials' } }); auth(); fillLogin(); fireEvent.submit(screen.getByLabelText('Password').closest('form') as HTMLFormElement);
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials'); expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it('cancels queries, clears private cache, signs out, then replaces history', async () => {
    const steps: string[] = []; const client = new QueryClient();
    vi.spyOn(client, 'cancelQueries').mockImplementation(async () => { steps.push('cancel'); });
    vi.spyOn(client, 'clear').mockImplementation(() => { steps.push('clear'); });
    mocks.signOut.mockImplementation(async () => { steps.push('signout'); return { error: null }; });
    mocks.navigate.mockImplementation(async () => { steps.push('navigate'); }); mocks.account.user = { id: 'user-a', email: 'student@example.com' };
    render(<QueryClientProvider client={client}><SiteLayout>Private page</SiteLayout></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: '/auth', replace: true }));
    expect(steps).toEqual(['cancel', 'clear', 'signout', 'navigate']);
  });
  it('does not claim a successful logout when Supabase rejects it', async () => {
    mocks.signOut.mockResolvedValue({ error: { message: 'Network unavailable' } }); mocks.account.user = { id: 'user-a', email: 'student@example.com' };
    render(<QueryClientProvider client={new QueryClient()}><SiteLayout>Private page</SiteLayout></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(mocks.signOut).toHaveBeenCalled()); await waitFor(() => expect(screen.getByRole('button', { name: 'Log out' })).toBeEnabled()); expect(mocks.navigate).not.toHaveBeenCalled();
  });
});