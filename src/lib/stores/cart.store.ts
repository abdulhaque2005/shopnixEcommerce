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
  variant?: string;
  variantSku?: string;
  selectedColor?: string;
  selectedSize?: string;
};

type CartStore = {
  items: CartItem[];
  pendingPurchase: CartItem | null;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setPendingPurchase: (item: CartItem | null) => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setItems: (items: CartItem[]) => void;
  setQuantity: (productId: number, quantity: number, variant?: string) => void;
  removeItem: (productId: number, variant?: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      pendingPurchase: null,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setPendingPurchase: (item) => set({ pendingPurchase: item }),
      setItems: (items) => set({ items }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const targetVariant = item.variant ?? "";
          const currentItem = state.items.find(
            (entry) =>
              entry.productId === item.productId &&
              (entry.variant ?? "") === targetVariant,
          );
          if (currentItem) {
            return {
              items: state.items.map((entry) =>
                entry.productId === item.productId &&
                  (entry.variant ?? "") === targetVariant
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
              {
                ...item,
                variant: targetVariant || undefined,
                quantity: Math.min(Math.max(quantity, 1), item.stock),
              },
            ],
          };
        }),
      setQuantity: (productId, quantity, variant) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId &&
              (variant === undefined || (item.variant ?? "") === variant)
              ? { ...item, quantity: Math.min(Math.max(1, quantity), item.stock) }
              : item,
          ),
        })),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.productId === productId &&
                (variant === undefined || (item.variant ?? "") === variant)
              ),
          ),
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
