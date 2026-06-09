import { create } from "zustand";

interface User {
  name: string;
  full_name?: string;
  email?: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const guestUser: User = { name: "Guest", full_name: "Guest User" };

export const useAuthStore = create<AuthStore>((set) => ({
  user: guestUser,
  token: null,
  login: async (username: string, _password: string) => {
    const user: User = { name: username, full_name: username };
    set({ user, token: "session" });
  },
  logout: () => {
    set({ user: guestUser, token: null });
  },
  setUser: (user: User) => set({ user }),
}));
