import { create } from 'zustand';
import { storage } from './storage';

const TOKEN_KEY = 'admin-token';
const EMAIL_KEY = 'admin-email';

interface AuthState {
  token: string | null;
  email: string | null;
  hydrated: boolean;
  setSession: (token: string, email: string) => void;
  clear: () => void;
  hydrate: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  email: null,
  hydrated: false,

  setSession: (token, email) => {
    set({ token, email, hydrated: true });
    void storage.set(TOKEN_KEY, token);
    void storage.set(EMAIL_KEY, email);
  },

  clear: () => {
    set({ token: null, email: null, hydrated: true });
    void storage.remove(TOKEN_KEY);
    void storage.remove(EMAIL_KEY);
  },

  hydrate: async () => {
    const [token, email] = await Promise.all([
      storage.get(TOKEN_KEY),
      storage.get(EMAIL_KEY),
    ]);
    set({ token, email, hydrated: true });
  },
}));
