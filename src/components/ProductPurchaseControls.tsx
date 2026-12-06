"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog-types";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function ProductPurchaseControls({
  product,
}: {
  product: CatalogProduct;
}) {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const authHydrated = authStatus !== "loading";
  const addItem = useCartStore((state) => state.addItem);
  const setPendingPurchase = useCartStore((state) => state.setPendingPurchase);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const isAvailable = product.stock > 0;

  function addToCart() {
    addItem(
      {
        productId: product.id,
        title: product.title,
        brand: product.brand,
        price: getSalePrice(product),
        image: product.thumbnail,
        stock: product.stock,
      },
      quantity,
    );
    setAdded(true);
  }

  function buyNow() {
    if (!authHydrated || !hasHydrated || !isAvailable) return;
    setPendingPurchase({
      productId: product.id,
      title: product.title,
      brand: product.brand,
      price: getSalePrice(product),
      image: product.thumbnail,
      stock: product.stock,
      quantity,
    });
    const checkoutUrl = "/checkout?mode=buy-now";
    router.push(
      session?.user
        ? checkoutUrl
        : `/login?redirect=${encodeURIComponent(checkoutUrl)}`,
    );
  }

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <div className="flex h-12 items-center rounded-full border border-[#FBCFE8] bg-[#FFFFFF]">
        <button
          type="button"
          aria-label={t("Decrease quantity")}
          disabled={quantity <= 1}
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          className="grid h-12 w-11 place-items-center text-[#3B1726] disabled:opacity-40"
        >
          <Icon name="minus" size={16} />
        </button>
        <span aria-live="polite" className="w-7 text-center text-sm font-medium">
          {quantity}
        </span>
        <button
          type="button"
          aria-label={t("Increase quantity")}
          disabled={quantity >= product.stock}
          onClick={() =>
            setQuantity((value) => Math.min(product.stock, value + 1))
          }
          className="grid h-12 w-11 place-items-center text-[#3B1726] disabled:opacity-40"
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
      <button
        type="button"
        disabled={!isAvailable || !hasHydrated}
        onClick={addToCart}
        className="inline-flex h-12 min-w-40 flex-1 items-center justify-center gap-2 rounded-full bg-[#3B1726] px-6 text-sm font-semibold text-white shadow-md shadow-[#3B1726]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#6B2742] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1726] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:flex-none"
      >
        <Icon name={added ? "check" : "bag"} size={18} />
        {!isAvailable ? t("Out of stock") : added ? t("Added to bag") : t("Add to bag")}
      </button>
      <button
        type="button"
        disabled={!isAvailable || !authHydrated || !hasHydrated}
        onClick={buyNow}
        className="inline-flex h-12 min-w-36 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#BE185D] to-[#EC4899] px-6 text-sm font-semibold text-white shadow-md shadow-[#EC4899]/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#EC4899]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:flex-none"
      >
        Buy now
      </button>
    </div>
  );
}
