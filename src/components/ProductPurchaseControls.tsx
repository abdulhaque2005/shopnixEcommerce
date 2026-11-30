"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog";

export default function ProductPurchaseControls({
  product,
}: {
  product: CatalogProduct;
}) {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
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

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <div className="flex h-12 items-center rounded-full border border-[#e4a3b3] bg-[#fffaf8]">
        <button
          type="button"
          aria-label={t("Decrease quantity")}
          disabled={quantity <= 1}
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          className="grid h-12 w-11 place-items-center text-[#355070] disabled:opacity-40"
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
          className="grid h-12 w-11 place-items-center text-[#355070] disabled:opacity-40"
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
      <button
        type="button"
        disabled={!isAvailable || !hasHydrated}
        onClick={addToCart}
        className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#b56576] px-7 text-sm font-semibold text-white transition hover:bg-[#8f4b5b] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
      >
        <Icon name="bag" size={18} />
        {!isAvailable ? t("Out of stock") : added ? t("Added to bag") : t("Add to bag")}
      </button>
    </div>
  );
}
