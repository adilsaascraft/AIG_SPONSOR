"use client";
import { create } from "zustand";

type User = {
  id: string;
  email: string;
  role: "sponsor" | "exhibitor";
  name?: string;
  sponsorName?: string;
  exhibitorName?: string;
};

type AuthState = {
  user: User | null;
  setUser: (user: User | null) => void;
  hydrateUser: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,

  // Save logged-in user info
  setUser: (user) => {
    set({ user });
  },

  /**
   * Hydrate user on page load (SSR-safe)
   * Called inside layout.tsx or root provider
   */
  hydrateUser: async () => {
    try {
      // We don't know the role yet → try both
      const base = process.env.NEXT_PUBLIC_API_URL;

      const fetchSponsor = fetch(`${base}/api/sponsors/me`, {
        credentials: "include",
      });

      const fetchExhibitor = fetch(`${base}/api/exhibitors/me`, {
        credentials: "include",
      });

      const [sponsorRes, exhibitorRes] = await Promise.all([
        fetchSponsor,
        fetchExhibitor,
      ]);

      if (sponsorRes.ok) {
        const json = await sponsorRes.json();
        set({ user: { ...json.data, role: "sponsor" } });
        return;
      }

      if (exhibitorRes.ok) {
        const json = await exhibitorRes.json();
        set({ user: { ...json.data, role: "exhibitor" } });
        return;
      }

      // If both fail → no user logged in
      set({ user: null });
    } catch (err) {
      console.error("hydrateUser failed:", err);
      set({ user: null });
    }
  },

  /**
   * Logout user → clears store + backend cookies
   */
  logout: async () => {
    try {
      const { user } = get();
      const base = process.env.NEXT_PUBLIC_API_URL;

      if (user?.role === "sponsor") {
        await fetch(`${base}/api/sponsors/logout`, {
          method: "POST",
          credentials: "include",
        });
      } else if (user?.role === "exhibitor") {
        await fetch(`${base}/api/exhibitors/logout`, {
          method: "POST",
          credentials: "include",
        });
      }
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      set({ user: null });
    }
  },
}));
