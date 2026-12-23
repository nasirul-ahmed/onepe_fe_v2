import { create } from "zustand";

interface AuthState {
  // Only session state (not server data). Credentials themselves live in lib/auth/session.
  isAuthenticated: boolean;
  /** True once the startup session restore has finished (signed in or not). */
  isInitialized: boolean;

  setAuthenticated: (authenticated: boolean) => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isInitialized: false,

  setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
  setInitialized: (initialized) => set({ isInitialized: initialized }),
}));
