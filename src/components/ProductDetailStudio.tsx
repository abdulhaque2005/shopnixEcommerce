"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import ProductInfoPanel from "@/components/ProductInfoPanel";
import ProductStage from "@/components/ProductStage";
import type { CatalogProduct } from "@/lib/catalog-types";

export default function ProductDetailStudio({
  product,
  layout = "default",
  onAddedToCart,
}: {
  product: CatalogProduct;
  layout?: "default" | "wardrobe";
  onAddedToCart?: () => void;
}) {
  const [activeModelUrl, setActiveModelUrl] = useState<string | undefined>(
    product.model3dUrl,
  );
  const [bagAnimationId, setBagAnimationId] = useState(0);

  useEffect(() => {
    if (bagAnimationId === 0) return;

    const timer = window.setTimeout(() => setBagAnimationId(0), 1800);
    return () => window.clearTimeout(timer);
  }, [bagAnimationId]);

  function handleAddedToCart() {
    setBagAnimationId((id) => id + 1);
    onAddedToCart?.();
  }

  return (
    <div className="relative">
      <div
        className={`grid gap-5 md:gap-6 lg:gap-8 ${
          layout === "wardrobe"
            ? "md:grid-cols-[minmax(16rem,0.78fr)_minmax(0,1.22fr)] md:items-stretch"
            : "md:grid-cols-[0.95fr_1.15fr] md:items-stretch"
        }`}
      >
        <div className="order-2 flex h-full w-full flex-col md:order-1">
          <ProductInfoPanel
            product={product}
            onModelChange={setActiveModelUrl}
            onAddedToCart={handleAddedToCart}
            compact={layout === "wardrobe"}
          />
        </div>
        <div className="order-1 flex h-full w-full flex-col md:order-2">
          <ProductStage product={product} activeModelUrl={activeModelUrl} />
        </div>
      </div>

      {bagAnimationId > 0 && (
        <div
          key={bagAnimationId}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-[120] w-[min(22rem,calc(100vw-2.5rem))]"
        >
          <div className="animate-bag-toast flex items-center gap-4 rounded-2xl border border-[#F2DDE6] bg-white/95 p-4 shadow-[0_16px_44px_-18px_rgba(59,23,38,0.45)] backdrop-blur-md">
            <span className="sr-only">
              Added {product.title} to your shopping bag
            </span>
            <div
              aria-hidden="true"
              className="relative grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#FFF1F6]"
            >
              <svg
                viewBox="0 0 72 76"
                fill="none"
                className="animate-bag-target-pulse absolute inset-1 z-10 h-12 w-12"
              >
                <path
                  d="M25 29v-8a11 11 0 0 1 22 0v8"
                  stroke="#3B1726"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M14 29h44l-5 41H19l-5-41Z"
                  fill="#3B1726"
                  stroke="#3B1726"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M28 42v11m16-11v11"
                  stroke="#FBCFE8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="animate-bag-product-drop absolute left-1/2 top-0 z-20 h-7 w-6 overflow-hidden rounded border border-[#E5E2DC] bg-white shadow-sm">
                <Image
                  src={product.thumbnail}
                  alt=""
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#3B1726]">
                Added to your bag
              </p>
              <p className="mt-0.5 truncate text-xs text-[#7C5A67]">
                {product.title}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
