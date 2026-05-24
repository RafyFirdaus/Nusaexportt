import { create } from "zustand";

interface AppState {
  /** Sidebar collapsed state */
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  /** Mobile sidebar open state */
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;

  /** Active navigation item */
  activeNav: string;
  setActiveNav: (nav: string) => void;

  /** Global loading state */
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  /** User Auth State */
  user: { role: "msme" | "buyer"; email: string } | null;
  setUser: (user: { role: "msme" | "buyer"; email: string } | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  mobileSidebarOpen: false,
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  activeNav: "dashboard",
  setActiveNav: (nav) => set({ activeNav: nav }),

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  user: null,
  setUser: (user) => set({ user }),
}));
