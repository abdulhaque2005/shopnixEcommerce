"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function StoreHydration() {
  const { data: session, status } = useSession();
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);
  const cartHydrated = useCartStore((state) => state.hasHydrated);
  const lastSyncedUser = useRef("");
  const syncedSnapshot = useRef("");
  const requestInFlight = useRef(false);

  useEffect(() => {
    void Promise.all([
      Promise.resolve(useCartStore.persist.rehydrate()),
      Promise.resolve(useWishlistStore.persist.rehydrate()),
    ]).catch((error: unknown) => {
      console.error("Could not restore the saved shopping state:", error);
    });
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      if (lastSyncedUser.current) {
        setItems([]);
        lastSyncedUser.current = "";
        syncedSnapshot.current = "";
      }
      return;
    }
    const userId = session?.user?.id;
    if (status !== "authenticated" || !userId || !cartHydrated) return;

    const snapshot = JSON.stringify(
      items.map(({ productId, quantity, variant, variantSku, selectedColor, selectedSize }) => ({
        productId,
        quantity,
        variant,
        variantSku,
        selectedColor,
        selectedSize,
      })),
    );
    if (requestInFlight.current || (lastSyncedUser.current === userId && snapshot === syncedSnapshot.current)) return;
    const merging = lastSyncedUser.current !== userId;
    lastSyncedUser.current = userId;
    requestInFlight.current = true;
    void fetch("/api/cart", {
      method: merging ? "PUT" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map(({ productId, quantity, variant, variantSku, selectedColor, selectedSize }) => ({
          productId,
          quantity,
          variant,
          variantSku,
          selectedColor,
          selectedSize,
        })),
      }),
    })
      .then(async (response) => {
        const result = await response.json() as { items?: typeof items; message?: string };
        if (!response.ok || !result.items) {
          throw new Error(result.message || "Could not synchronize the cart.");
        }
        setItems(result.items);
        syncedSnapshot.current = JSON.stringify(
          result.items.map(({ productId, quantity, variant, variantSku, selectedColor, selectedSize }) => ({
            productId,
            quantity,
            variant,
            variantSku,
            selectedColor,
            selectedSize,
          })),
        );
      })
      .catch((error: unknown) => {
        lastSyncedUser.current = "";
        console.error("Could not synchronize the saved cart:", error);
      })
      .finally(() => {
        requestInFlight.current = false;
      });
  }, [cartHydrated, items, session?.user?.id, setItems, status]);

  return null;
}
