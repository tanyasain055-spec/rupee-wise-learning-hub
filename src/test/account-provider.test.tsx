import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { AccountProvider, useAccount } from '@/components/AccountProvider';

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), subscribe: vi.fn(), router: { invalidate: vi.fn() }, unsubscribe: vi.fn() }));
vi.mock('@tanstack/react-router', () => ({ useRouter: () => mocks.router }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getUser: mocks.getUser, onAuthStateChange: mocks.subscribe } } }));
let callback: (event: AuthChangeEvent, session: Session | null) => void;
function SavedState() {
  const { user, loading } = useAccount();
  const [draft, setDraft] = useState('');
  return <><p>{loading ? 'Loading' : user ? 'Signed in' : 'Signed out'}</p><input aria-label="Private draft" value={draft} onChange={e => setDraft(e.target.value)} /></>;
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.getUser.mockResolvedValue({ data: { user: null } });
  mocks.subscribe.mockImplementation((handler: typeof callback) => { callback = handler; return { data: { subscription: { unsubscribe: mocks.unsubscribe } } }; });
});
afterEach(cleanup);
function mount() { return render(<QueryClientProvider client={new QueryClient()}><AccountProvider><SavedState /></AccountProvider></QueryClientProvider>); }
describe('Account lifecycle', () => {
  it('checks existing login and unsubscribes on unmount', async () => {
    const view = mount(); await screen.findByText('Signed out'); expect(mocks.getUser).toHaveBeenCalledOnce(); view.unmount(); expect(mocks.unsubscribe).toHaveBeenCalledOnce();
  });
  it('does not let a late startup check overwrite a newer sign-out', async () => {
    let resolve: ((value: { data: { user: { id: string } } }) => void) | undefined;
    mocks.getUser.mockReturnValue(new Promise(r => { resolve = r; })); mount();
    act(() => callback('SIGNED_OUT', null));
    await screen.findByText('Signed out');
    await act(async () => { resolve?.({ data: { user: { id: 'old-user' } } }); });
    expect(screen.getByText('Signed out')).toBeInTheDocument();
  });
  it('resets private page state when the signed-in identity changes', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'first-user' } } }); mount(); await screen.findByText('Signed in');
    fireEvent.change(screen.getByLabelText('Private draft'), { target: { value: 'Previous user expense' } });
    act(() => callback('SIGNED_OUT', null)); await screen.findByText('Signed out');
    expect(screen.getByLabelText('Private draft')).toHaveValue('');
  });
  it('ignores token refreshes instead of refetching protected pages', async () => {
    mount(); await screen.findByText('Signed out'); act(() => callback('TOKEN_REFRESHED', null));
    await waitFor(() => expect(mocks.router.invalidate).not.toHaveBeenCalled());
  });
});