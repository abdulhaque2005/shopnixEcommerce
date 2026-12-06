"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ProductDetailStudio from "@/components/ProductDetailStudio";
import WardrobeRail from "@/components/WardrobeRail";
import type { CatalogProduct } from "@/lib/catalog-types";

export default function WardrobeExperience({
  products,
}: {
  products: CatalogProduct[];
}) {
  const categories = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.category)));
  }, [products]);

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMoreOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const [selectedId, setSelectedId] = useState<number>(
    filteredProducts[0]?.id ?? products[0]?.id ?? 0,
  );

  const activeProduct =
    filteredProducts.find((p) => p.id === selectedId) ??
    filteredProducts[0] ??
    products[0];

  function handleCategoryChange(category: string) {
    setActiveCategory(category);
    const nextList =
      category === "all"
        ? products
        : products.filter((p) => p.category === category);
    if (nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  }

  if (!activeProduct) {
    return (
      <div className="rounded-3xl border border-[#E5E2DC] bg-white p-10 text-center text-sm text-[#78716C]">
        No products are currently available for the wardrobe rail.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={activeCategory === "all"}
              onClick={() => handleCategoryChange("all")}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${activeCategory === "all"
                  ? "border-[#1C1917] bg-[#1C1917] text-white"
                  : "border-[#E5E2DC] bg-white text-[#57534E] hover:border-[#78716C]"
                }`}
            >
              All ({products.length})
            </button>
            {categories.slice(0, 5).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition ${activeCategory === cat
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E5E2DC] bg-white text-[#57534E] hover:border-[#78716C]"
                  }`}
              >
                {cat.replaceAll("-", " ")}
              </button>
            ))}
          </div>

          {categories.length > 5 && (
            <div ref={moreRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="listbox"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs font-semibold capitalize transition ${categories.slice(5).includes(activeCategory)
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E5E2DC] bg-white text-[#1C1917] hover:border-[#78716C]"
                  }`}
              >
                <span>
                  {categories.slice(5).includes(activeCategory)
                    ? activeCategory.replaceAll("-", " ")
                    : `More (${categories.length - 5})`}
                </span>
                <span aria-hidden="true" className="text-[10px]">
                  ▾
                </span>
              </button>

              {moreOpen && (
                <div
                  role="listbox"
                  aria-label="More wardrobe categories"
                  className="absolute right-0 top-full z-30 mt-2 max-h-64 w-52 overflow-y-auto rounded-2xl border border-[#E5E2DC] bg-white p-1.5 shadow-xl"
                >
                  {categories.slice(5).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="option"
                      aria-selected={activeCategory === cat}
                      onClick={() => {
                        handleCategoryChange(cat);
                        setMoreOpen(false);
                      }}
                      className={`flex w-full items-center rounded-xl px-3 py-2 text-left text-xs font-medium capitalize transition ${activeCategory === cat
                          ? "bg-[#F5F4F0] font-semibold text-[#1C1917]"
                          : "text-[#57534E] hover:bg-[#FAF9F6]"
                        }`}
                    >
                      {cat.replaceAll("-", " ")}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <WardrobeRail
        products={filteredProducts}
        selectedId={activeProduct.id}
        onSelect={(product) => setSelectedId(product.id)}
      />

      <div className="mx-auto mt-5 w-full max-w-5xl">
        <ProductDetailStudio
          key={activeProduct.id}
          product={activeProduct}
          layout="wardrobe"
        />
      </div>
    </div>
  );
}
