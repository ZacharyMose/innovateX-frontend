import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '../types/domain';

interface AuthState {
  user: User | null;
  token: string | null;
  universityContext: string | null;
  setAuth: (user: User, token: string) => void;
  setUniversity: (universityId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      universityContext: null,
      setAuth: (user, token) => set({ user, token }),
      setUniversity: (universityContext) => set({ universityContext }),
      logout: () => {
        set({ user: null, token: null, universityContext: null });
        // Clear session storage explicitly on logout
        sessionStorage.removeItem('auth-storage');
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
