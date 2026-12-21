import { create } from 'zustand';

/** App-wide UI flags that are not tied to any server data. */
export const useUiStore = create((set) => ({
  isCartDrawerOpen: false,

  openCartDrawer: () => set({ isCartDrawerOpen: true }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),
}));
