import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { supabase } from '@/lib/supabase';

import { isTemporary } from '../services/auth-errors';

type Status = 'loading' | 'signedOut' | 'signedIn' | 'error';
type AuthContextValue = {
  status: Status;
  session: Session | null;
  /** Mengulang pemeriksaan sesi setelah koneksi gagal. */
  retry: () => void;
  /** Email yang menunggu verifikasi. Disimpan di memori, bukan di URL, karena data pribadi. */
  pendingEmail: string | null;
  setPendingEmail: (email: string | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const SESSION_TIMEOUT_MS = 10_000;

function withTimeout<T>(promise: Promise<T>) {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), SESSION_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<{ status: Status; session: Session | null }>({ status: 'loading', session: null });
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    try {
      // Sesi kedaluwarsa otomatis diperbarui di sini. Gagal koneksi menghasilkan error, bukan logout.
      const { data, error } = await withTimeout(supabase.auth.getSession());
      if (isTemporary(error)) throw error;
      // Error lain (mis. token dicabut) berarti sesi tidak berlaku lagi: data.session bernilai null.
      setState({ status: data.session ? 'signedIn' : 'signedOut', session: data.session });
    } catch {
      setState({ status: 'error', session: null });
    }
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return; // ditangani checkSession agar error koneksi terbaca
      setState({ status: session ? 'signedIn' : 'signedOut', session });
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state diisi setelah pemeriksaan asinkron
    void checkSession();
    return () => data.subscription.unsubscribe();
  }, [checkSession]);

  const retry = useCallback(() => {
    setState({ status: 'loading', session: null });
    void checkSession();
  }, [checkSession]);

  const value = useMemo(() => ({ ...state, retry, pendingEmail, setPendingEmail }), [state, retry, pendingEmail]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  return value;
}
