import { create } from "zustand";

export type Role = "Owner" | "Admin" | "Member" | "Analyst" | "Auditor";

export interface AuthUser {
  userId: string;
  organizationId: string;
  email: string;
  displayName: string;
  firstName?: string | null;
  lastName?: string | null;
  status?: string;
  roles: Role[];
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  login: (token: string, user: AuthUser) => Promise<void> | void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,

  login: async (token: string, user: AuthUser) => {
    localStorage.setItem("authToken", token);
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem("authToken");
    set({ token: null, user: null });
  },

  hydrate: async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    const base = import.meta.env.VITE_API_BASE || "http://localhost:5240/api";
    const response = await fetch(base + "/auth/me", {
      headers: { Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(8000)
    }).catch(() => null);
    if (!response?.ok) {
      if (response?.status === 401) localStorage.removeItem("authToken");
      return;
    }
    const user: AuthUser = await response.json();
    set({ token, user });
  },
}));

export const userInitial = (u?: AuthUser | null) =>
  (u?.lastName?.[0] ?? (u?.displayName?.split(" ").slice(-1)[0]?.[0] ?? "")).toUpperCase();

export const firstName = (u?: AuthUser | null) =>
  u?.firstName || u?.displayName?.split(" ")[0] || u?.email || "User";