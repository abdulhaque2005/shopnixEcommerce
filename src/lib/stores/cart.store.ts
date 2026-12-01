"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  productId: number;
  title: string;
  brand: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setItems: (items: CartItem[]) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setItems: (items) => set({ items }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const currentItem = state.items.find(
            (entry) => entry.productId === item.productId,
          );
          if (currentItem) {
            return {
              items: state.items.map((entry) =>
                entry.productId === item.productId
                  ? {
                      ...entry,
                      quantity: Math.min(entry.quantity + quantity, entry.stock),
                    }
                  : entry,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(Math.max(quantity, 1), item.stock) },
            ],
          };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(Math.max(1, quantity), item.stock) }
              : item,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopnix-cart",
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Could not restore the saved cart:", error);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
