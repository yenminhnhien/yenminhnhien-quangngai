import { useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { AdminProfile } from '@/lib/types';

export interface AdminAuthState {
  session: Session | null;
  profile: AdminProfile | null;
  loading: boolean;
}

export function useAdminAuth(): AdminAuthState & { refreshProfile: () => void } {
  const [state, setState] = useState<AdminAuthState>({ session: null, profile: null, loading: true });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setState((s) => ({ ...s, session: data.session }));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((s) => ({ ...s, session }));
      setRefreshKey((k) => k + 1);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const session = state.session;
      if (!session?.user) {
        setState((s) => ({ ...s, profile: null, loading: false }));
        return;
      }
      const { data, error } = await supabase
        .from('admin_profiles')
        .select('id, email, role')
        .eq('id', session.user.id)
        .maybeSingle();
      if (cancelled) return;
      setState((s) => ({ ...s, profile: error ? null : (data as AdminProfile | null), loading: false }));
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [state.session, refreshKey]);

  return { ...state, refreshProfile: () => setRefreshKey((k) => k + 1) };
}

export async function signOutAdmin() {
  await supabase.auth.signOut();
}

export function getAdminEmail(user: User | null): string {
  return user?.email ?? '';
}
