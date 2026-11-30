"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function StoreHydration() {
  useEffect(() => {
    void Promise.all([
      Promise.resolve(useCartStore.persist.rehydrate()),
      Promise.resolve(useWishlistStore.persist.rehydrate()),
    ]).catch((error: unknown) => {
      console.error("Could not restore the saved shopping state:", error);
    });
  }, []);

  return null;
}
