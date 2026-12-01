"use client";

import Icon from "@/components/Icon";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistButton({
  productId,
  className = "",
}: {
  productId: number;
  className?: string;
}) {
  const isSaved = useWishlistStore((state) =>
    state.productIds.includes(productId),
  );
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  return (
    <button
      type="button"
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isSaved}
      disabled={!hasHydrated}
      onClick={() => toggleItem(productId)}
      className={`grid h-10 w-10 place-items-center rounded-full border border-[#FBCFE8]/70 bg-[#FFFFFF] text-[#BE185D] shadow-sm transition hover:border-[#EC4899] hover:bg-[#FFF1F6] disabled:cursor-not-allowed ${className}`}
    >
      <Icon name="heart" size={18} filled={isSaved} />
    </button>
  );
}
