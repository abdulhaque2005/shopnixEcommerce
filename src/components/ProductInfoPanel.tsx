"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import WishlistButton from "@/components/WishlistButton";
import { useLocaleSettings } from "@/components/LocaleProvider";
import type { CatalogProduct } from "@/lib/catalog-types";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";

function getDefaultSizes(product: CatalogProduct): string[] {
  const category = product.category.toLowerCase();
  const title = product.title.toLowerCase();
  if (
    category.includes("shoes") ||
    /\b(shoe|shoes|sneaker|sneakers|boot|boots|heel|heels|sandal|sandals|cleat|cleats)\b/.test(
      title,
    )
  ) {
    return ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
  }
  if (
    category === "mens-shirts" ||
    category === "womens-dresses" ||
    category === "tops" ||
    /\b(shirt|t-shirt|tee|hoodie|jacket|dress|top|sweater|coat|jeans|trouser)\b/.test(
      title,
    )
  ) {
    return ["XS", "S", "M", "L", "XL", "XXL"];
  }
  if (category.includes("watches")) {
    return ["38mm", "40mm", "42mm", "44mm"];
  }
  if (category.includes("jewellery")) {
    return ["S", "M", "L"];
  }
  if (category.includes("bags") || category.includes("sunglasses")) {
    return ["One Size"];
  }
  return [];
}

export default function ProductInfoPanel({
  product,
  onModelChange,
  onAddedToCart,
  compact = false,
  showDetailsLink = false,
}: {
  product: CatalogProduct;
  onModelChange?: (modelUrl?: string) => void;
  onAddedToCart?: () => void;
  compact?: boolean;
  showDetailsLink?: boolean;
}) {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const authHydrated = authStatus !== "loading";
  const addItem = useCartStore((state) => state.addItem);
  const setPendingPurchase = useCartStore((state) => state.setPendingPurchase);
  const hasHydrated = useCartStore((state) => state.hasHydrated);

  const colors = useMemo(() => product.colors ?? [], [product.colors]);
  const sizes = useMemo(
    () => (product.sizes?.length ? product.sizes : getDefaultSizes(product)),
    [product],
  );
  const variants = useMemo(() => product.variants ?? [], [product.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    colors[0]?.name ?? "",
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    sizes.includes("M") ? "M" : sizes.includes("UK 8") ? "UK 8" : (sizes[0] ?? ""),
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const matchedVariant = useMemo(() => {
    if (variants.length === 0) return undefined;
    return variants.find(
      (v) =>
        (!selectedColor || v.color === selectedColor) &&
        (!selectedSize || v.size === selectedSize),
    );
  }, [variants, selectedColor, selectedSize]);

  useEffect(() => {
    onModelChange?.(matchedVariant?.model3dUrl || product.model3dUrl);
  }, [matchedVariant, product.model3dUrl, onModelChange]);

  const basePrice = matchedVariant?.price ?? product.price;
  const salePrice =
    product.discountPercentage > 0
      ? basePrice * (1 - product.discountPercentage / 100)
      : basePrice;
  const activeStock =
    variants.length > 0 ? (matchedVariant?.stock ?? 0) : product.stock;
  const isAvailable = activeStock > 0;
  const effectiveQuantity = isAvailable
    ? Math.min(Math.max(1, quantity), activeStock)
    : 1;

  const variantLabel = useMemo(() => {
    const sizePart = selectedSize ? `Size ${selectedSize}` : "";
    const parts = [selectedColor, sizePart].filter(Boolean);
    return parts.length > 0 ? parts.join(" / ") : undefined;
  }, [selectedColor, selectedSize]);

  function handleAddToCart() {
    if (!isAvailable) return;
    addItem(
      {
        productId: product.id,
        title: product.title,
        brand: product.brand,
        price: salePrice,
        image: product.thumbnail,
        stock: activeStock,
        variant: variantLabel,
        variantSku: matchedVariant?.sku || undefined,
        selectedColor: selectedColor || undefined,
        selectedSize: selectedSize || undefined,
      },
      effectiveQuantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    onAddedToCart?.();
  }

  function handleBuyNow() {
    if (!authHydrated || !isAvailable) return;
    setPendingPurchase({
      productId: product.id,
      title: product.title,
      brand: product.brand,
      price: salePrice,
      image: product.thumbnail,
      stock: activeStock,
      quantity: effectiveQuantity,
      variant: variantLabel,
      variantSku: matchedVariant?.sku || undefined,
      selectedColor: selectedColor || undefined,
      selectedSize: selectedSize || undefined,
    });
    const checkoutUrl = "/checkout?mode=buy-now";
    router.push(
      session?.user
        ? checkoutUrl
        : `/login?redirect=${encodeURIComponent(checkoutUrl)}`,
    );
  }

  const activeColorObj = colors.find((c) => c.name === selectedColor);

  return (
    <div
      className={`flex flex-col rounded-[1.75rem] border border-[#E5E2DC] bg-white shadow-sm ${compact
          ? "h-full justify-between p-4 sm:p-5"
          : "h-full justify-between p-5 sm:p-6"
        }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#78716C]">
            <span>{product.brand || product.category.replaceAll("-", " ")}</span>
            {product.model3dUrl && (
              <span className="rounded-full bg-[#F5F4F0] px-2 py-0.5 text-[10px] tracking-wider text-[#1C1917]">
                3D
              </span>
            )}
          </div>
          <div className="flex flex-col items-end">
            <Price
              amount={salePrice}
              className="text-lg font-semibold text-[#1C1917]"
            />
            {product.discountPercentage > 0 && (
              <div className="flex items-center gap-1.5">
                <Price
                  amount={basePrice}
                  className="text-xs text-[#A8A29E] line-through"
                />
                <span className="rounded-full bg-[#FFF1F6] px-2 py-0.5 text-[10px] font-semibold text-[#BE185D]">
                  -{Math.round(product.discountPercentage)}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h2
          className={`mt-3 font-serif font-medium tracking-tight text-[#1C1917] ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"
            }`}
        >
          {product.title}
        </h2>

        {/* Rating & Stock */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
          <span className="inline-flex items-center gap-1">
            <Icon
              name="star"
              size={14}
              filled
              className="text-[#EC4899]"
            />
            <span className="font-semibold text-[#1C1917]">
              {product.rating.toFixed(1)}
            </span>
            <span>({product.numReviews})</span>
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={`font-medium ${isAvailable ? "text-emerald-700" : "text-[#BE185D]"
              }`}
          >
            {isAvailable
              ? `${activeStock} ${t("in stock")}`
              : t("Out of stock")}
          </span>
        </div>

        {/* Description */}
        <p
          className={`text-[#57534E] ${compact ? "mt-2 line-clamp-2 text-xs leading-5" : "mt-4 text-sm leading-6"
            }`}
        >
          {product.description}
        </p>

        {/* Color Swatches */}
        {colors.length > 0 && (
          <div className={compact ? "mt-3" : "mt-5"}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                Color
              </span>
              {activeColorObj && (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1917]">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: activeColorObj.hex }}
                  />
                  {activeColorObj.name}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {colors.map((color) => {
                const isSelected = selectedColor === color.name;
                const colorOutOfStock =
                  variants.length > 0 &&
                  !variants.some(
                    (variant) =>
                      variant.color === color.name && variant.stock > 0,
                  );
                return (
                  <button
                    key={color.name}
                    type="button"
                    disabled={colorOutOfStock}
                    aria-label={`Select color ${color.name}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedColor(color.name)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${isSelected
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E5E2DC] bg-[#FAFAF9] text-[#1C1917] hover:border-[#78716C]"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selector */}
        {sizes.length > 0 && (
          <div className={compact ? "mt-3" : "mt-5"}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                Size
              </span>
              {selectedSize && (
                <span className="font-medium text-[#1C1917]">
                  {selectedSize}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {sizes.map((size) => {
                const variantForSize = variants.find(
                  (v) =>
                    v.size === size &&
                    (!selectedColor || v.color === selectedColor),
                );
                const sizeOutOfStock =
                  variants.length > 0 &&
                  (!variantForSize || variantForSize.stock <= 0);
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={sizeOutOfStock}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-11 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${isSelected
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E5E2DC] bg-white text-[#1C1917] hover:border-[#78716C]"
                      } disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Clean Spec Rows */}
        <div
          className={`divide-y divide-[#F0EDE8] border-y border-[#F0EDE8] ${compact ? "mt-4 text-[11px]" : "mt-6 text-xs"}`}
        >
          <div className={`flex items-center justify-between ${compact ? "py-1.5" : "py-2.5"}`}>
            <span className="uppercase tracking-[0.12em] text-[#78716C]">
              {t("Availability")}
            </span>
            <span className="font-medium text-[#1C1917]">
              {isAvailable ? product.availabilityStatus : t("Out of stock")}
            </span>
          </div>
          <div className={`flex items-center justify-between ${compact ? "py-1.5" : "py-2.5"}`}>
            <span className="uppercase tracking-[0.12em] text-[#78716C]">
              {t("Easy returns")}
            </span>
            <span className="font-medium text-[#1C1917]">
              {product.returnPolicy}
            </span>
          </div>
          <div className={`flex items-center justify-between ${compact ? "py-1.5" : "py-2.5"}`}>
            <span className="uppercase tracking-[0.12em] text-[#78716C]">
              {t("Delivery")}
            </span>
            <span className="font-medium text-[#1C1917]">
              {product.shippingInformation}
            </span>
          </div>
        </div>
      </div>

      {/* Purchase Actions */}
      <div className={compact ? "mt-4 space-y-2" : "mt-6 space-y-2.5"}>
        <div className="flex items-center gap-2.5">
          <div
            className={`flex items-center rounded-full border border-[#E5E2DC] bg-[#FAFAF9] px-1 ${compact ? "h-10" : "h-12"}`}
          >
            <button
              type="button"
              aria-label={t("Decrease quantity")}
              disabled={effectiveQuantity <= 1}
              onClick={() => setQuantity((v) => Math.max(1, v - 1))}
              className="grid h-9 w-9 place-items-center rounded-full text-[#1C1917] transition hover:bg-white active:scale-90 disabled:opacity-35"
            >
              <Icon name="minus" size={14} />
            </button>
            <span
              aria-live="polite"
              className="w-7 text-center text-sm font-semibold text-[#1C1917]"
            >
              {effectiveQuantity}
            </span>
            <button
              type="button"
              aria-label={t("Increase quantity")}
              disabled={effectiveQuantity >= activeStock}
              onClick={() => setQuantity((v) => Math.min(activeStock, v + 1))}
              className="grid h-9 w-9 place-items-center rounded-full text-[#1C1917] transition hover:bg-white active:scale-90 disabled:opacity-35"
            >
              <Icon name="plus" size={14} />
            </button>
          </div>

          <button
            type="button"
            disabled={!isAvailable || !hasHydrated}
            onClick={handleAddToCart}
            className={`flex flex-1 items-center justify-center gap-2.5 rounded-full px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${compact ? "h-11" : "h-12"} ${added
                ? "bg-emerald-600"
                : "bg-[#1C1917] hover:bg-[#3B1726]"
              }`}
          >
            <Icon name={added ? "check" : "bag"} size={17} />
            <span>
              {!isAvailable
                ? t("Out of stock")
                : added
                  ? t("Added to bag")
                  : t("Add to bag")}
            </span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <Price amount={salePrice * effectiveQuantity} />
          </button>

          {!compact && (
            <WishlistButton
              productId={product.id}
              className="h-12 w-12 shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95"
            />
          )}
        </div>

        <div className={`flex items-center gap-2.5 ${compact ? "mt-2" : ""}`}>
          <button
            type="button"
            disabled={!isAvailable || !authHydrated || !hasHydrated}
            onClick={handleBuyNow}
            className={`inline-flex flex-1 items-center justify-center rounded-full border border-[#3B1726]/15 bg-[#FFF1F6] px-5 text-sm font-semibold text-[#BE185D] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EC4899] hover:bg-[#EC4899] hover:text-white hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${compact ? "h-10" : "h-11"}`}
          >
            Buy now
          </button>
          {showDetailsLink && (
            <Link
              href={`/products/${product.id}`}
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#E5E2DC] px-4 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917]"
            >
              Full details
            </Link>
          )}
          {compact && (
            <WishlistButton
              productId={product.id}
              className="h-10 w-10 shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95"
            />
          )}
        </div>
      </div>
    </div>
  );
}
