import { create } from 'zustand';
import { Session, User, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/src/services/supabase';
import { Profile } from '@/src/types';

// Demo user for when Supabase is not configured
const DEMO_USER: User = {
  id: 'demo-user-id',
  email: 'demo@example.com',
  app_metadata: {},
  user_metadata: { display_name: 'デモユーザー' },
  aud: 'authenticated',
  created_at: new Date().toISOString(),
};

const DEMO_PROFILE: Profile = {
  id: 'demo-profile-id',
  user_id: 'demo-user-id',
  display_name: 'デモユーザー',
  total_points: 150,
  current_streak: 7,
  longest_streak: 14,
  is_premium: false,
  premium_expires_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isInitialized: boolean;
  isDemoMode: boolean;
  error: string | null;
}

interface AuthActions {
  initialize: () => Promise<void>;
  signInAnonymously: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  enableDemoMode: () => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

const handleAuthError = (error: AuthError | Error): string => {
  if ('code' in error) {
    switch (error.code) {
      case 'invalid_credentials':
        return 'メールアドレスまたはパスワードが正しくありません';
      case 'email_not_confirmed':
        return 'メールアドレスの確認が完了していません';
      case 'user_already_exists':
        return 'このメールアドレスは既に登録されています';
      default:
        return error.message;
    }
  }
  return error.message;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  isLoading: false,
  isInitialized: false,
  isDemoMode: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true });

      // If Supabase is not configured, enable demo mode automatically
      if (!isSupabaseConfigured) {
        console.log('Supabase not configured, enabling demo mode');
        set({
          user: DEMO_USER,
          profile: DEMO_PROFILE,
          isDemoMode: true,
          isLoading: false,
          isInitialized: true,
        });
        return;
      }

      // Check for existing session
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        set({ user: session.user, session });
        await get().fetchProfile();
      } else {
        // No session - sign in anonymously
        await get().signInAnonymously();
      }

      // Listen for auth state changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        set({ user: session?.user ?? null, session });

        if (event === 'SIGNED_IN' && session) {
          await get().fetchProfile();
        } else if (event === 'SIGNED_OUT') {
          set({ profile: null });
        }
      });
    } catch (error) {
      console.log('Auth init error, enabling demo mode:', error);
      // On error, enable demo mode
      set({
        user: DEMO_USER,
        profile: DEMO_PROFILE,
        isDemoMode: true,
      });
    } finally {
      set({ isLoading: false, isInitialized: true });
    }
  },

  signInAnonymously: async () => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) throw error;

      if (data.session) {
        set({ user: data.session.user, session: data.session });
        await get().fetchProfile();
      }
    } catch (error) {
      console.error('Anonymous sign-in failed:', error);
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  enableDemoMode: () => {
    set({
      user: DEMO_USER,
      profile: DEMO_PROFILE,
      isDemoMode: true,
      isInitialized: true,
      isLoading: false,
    });
  },

  signInWithEmail: async (email: string, password: string) => {
    if (get().isDemoMode) {
      set({ user: DEMO_USER, profile: DEMO_PROFILE });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
    } catch (error) {
      set({ error: handleAuthError(error as AuthError) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signUpWithEmail: async (email: string, password: string, displayName?: string) => {
    if (get().isDemoMode) {
      set({ user: DEMO_USER, profile: DEMO_PROFILE });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (error) throw error;
    } catch (error) {
      set({ error: handleAuthError(error as AuthError) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithApple: async () => {
    if (get().isDemoMode) {
      set({ user: DEMO_USER, profile: DEMO_PROFILE });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
      });

      if (error) throw error;
    } catch (error) {
      set({ error: handleAuthError(error as AuthError) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithGoogle: async () => {
    if (get().isDemoMode) {
      set({ user: DEMO_USER, profile: DEMO_PROFILE });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });

      if (error) throw error;
    } catch (error) {
      set({ error: handleAuthError(error as AuthError) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    if (get().isDemoMode) {
      set({ user: null, session: null, profile: null, isDemoMode: false });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      set({ user: null, session: null, profile: null });
    } catch (error) {
      set({ error: handleAuthError(error as AuthError) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchProfile: async () => {
    if (get().isDemoMode) {
      set({ profile: DEMO_PROFILE });
      return;
    }

    const { user } = get();
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      set({ profile: data as Profile });
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  },

  updateProfile: async (updates: Partial<Profile>) => {
    if (get().isDemoMode) {
      set({ profile: { ...DEMO_PROFILE, ...updates } });
      return;
    }

    const { user } = get();
    if (!user) return;

    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('profiles')
        .update(updates as any)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      set({ profile: data as Profile });
    } catch (error) {
      set({ error: handleAuthError(error as Error) });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
