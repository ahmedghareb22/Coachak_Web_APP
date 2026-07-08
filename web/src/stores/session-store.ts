import { create } from 'zustand';

export type SessionStatus = 'authenticated' | 'unauthenticated' | 'unknown';

export type AuthUser = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: string;
  onboardingCompleted: boolean;
};

type SessionState = {
  status: SessionStatus;
  accessToken: string | null;
  user: AuthUser | null;
  redirectTo: string | null;
  setAuthenticated: (user: AuthUser, accessToken: string | null) => void;
  setUnauthenticated: (redirectTo?: string) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  status: 'unknown',
  accessToken: null,
  user: null,
  redirectTo: null,
  setAuthenticated: (user, accessToken) =>
    set({
      status: 'authenticated',
      user,
      accessToken,
      redirectTo: null,
    }),
  setUnauthenticated: (redirectTo = '/login') =>
    set({
      status: 'unauthenticated',
      accessToken: null,
      user: null,
      redirectTo,
    }),
  updateUser: (partial) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...partial } : state.user,
    })),
}));
