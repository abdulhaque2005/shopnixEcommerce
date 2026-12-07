"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import Price from "@/components/Price";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog-types";

export default function WardrobeRail({
  products,
  selectedId,
  onSelect,
}: {
  products: CatalogProduct[];
  selectedId: number;
  onSelect: (product: CatalogProduct) => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const selectedIndex = Math.max(
    0,
    products.findIndex((p) => p.id === selectedId),
  );
  const selectedProduct = products[selectedIndex] ?? products[0];

  function selectAndCenter(product: CatalogProduct) {
    onSelect(product);
    const el = itemRefs.current[product.id];
    el?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }

  function scrollRail(direction: "left" | "right") {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  }

  function stepSelection(delta: number) {
    if (products.length === 0) return;
    const nextIndex =
      (selectedIndex + delta + products.length) % products.length;
    selectAndCenter(products[nextIndex]);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (products.length === 0) return;
        const prevIdx =
          (selectedIndex - 1 + products.length) % products.length;
        const target = products[prevIdx];
        onSelect(target);
        itemRefs.current[target.id]?.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        if (products.length === 0) return;
        const nextIdx = (selectedIndex + 1) % products.length;
        const target = products[nextIdx];
        onSelect(target);
        itemRefs.current[target.id]?.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [products, selectedIndex, onSelect]);

  if (products.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Interactive Wardrobe Rail"
      className="relative overflow-hidden rounded-[2rem] border border-[#E5E2DC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F5F4F0_55%,#ECEAE4_100%)] px-3 pb-5 pt-6 shadow-sm sm:px-6 sm:pt-7"
    >
      <button
        type="button"
        onClick={() => scrollRail("left")}
        aria-label="Scroll wardrobe rail left"
        className="absolute left-3 top-1/2 z-30 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/95 text-[#1C1917] shadow-sm transition hover:scale-105 hover:bg-white sm:grid"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ‹
        </span>
      </button>
      <button
        type="button"
        onClick={() => scrollRail("right")}
        aria-label="Scroll wardrobe rail right"
        className="absolute right-3 top-1/2 z-30 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#E5E2DC] bg-white/95 text-[#1C1917] shadow-sm transition hover:scale-105 hover:bg-white sm:grid"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ›
        </span>
      </button>

  
      <div className="relative mx-auto max-w-6xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[14px] z-10 flex items-center"
        >
          <div className="h-6 w-3 rounded-[3px] border border-[#78716C]/40 bg-gradient-to-b from-[#A8A29E] via-[#78716C] to-[#44403C] shadow-sm" />
          <div className="h-[6px] flex-1 bg-gradient-to-b from-[#E7E5E4] via-[#78716C] to-[#292524] shadow-[0_3px_8px_rgba(0,0,0,0.16)]" />
          <div className="h-6 w-3 rounded-[3px] border border-[#78716C]/40 bg-gradient-to-b from-[#A8A29E] via-[#78716C] to-[#44403C] shadow-sm" />
        </div>

        <div
          ref={scrollContainerRef}
          className="flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-4 pt-1 [perspective:1200px] [scrollbar-width:none] sm:gap-5 sm:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => {
            const isSelected = product.id === selectedProduct?.id;
            const salePrice = getSalePrice(product);

            return (
              <button
                key={product.id}
                ref={(el) => {
                  itemRefs.current[product.id] = el;
                }}
                type="button"
                onClick={() => selectAndCenter(product)}
                aria-pressed={isSelected}
                aria-label={`Inspect ${product.title}`}
                className={`group relative flex shrink-0 snap-center origin-top flex-col items-center focus:outline-none ${
                  isSelected
                    ? "z-20 w-36 sm:w-40"
                    : "z-10 w-28 hover:-rotate-2 sm:w-32"
                } transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
              >
                <div className="relative z-20 flex flex-col items-center">
                  <svg
                    width="76"
                    height="40"
                    viewBox="0 0 90 48"
                    fill="none"
                    aria-hidden="true"
                    className={`transition-transform duration-300 ${
                      isSelected
                        ? "scale-105"
                        : "scale-95 group-hover:scale-100"
                    }`}
                  >
                    <path
                      d="M45 2C41.5 2 39 4.5 39 8C39 10.4 40.9 12.1 42.9 13.4C44.4 14.4 45 15.9 45 18V22"
                      stroke="#44403C"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M45 21L8 39.5C6.2 40.4 6.9 43.2 8.9 43.2H81.1C83.1 43.2 83.8 40.4 82 39.5L45 21Z"
                      fill="#D8C3A5"
                      stroke="#B89F7D"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>

                <div
                  className={`relative -mt-1.5 w-full overflow-hidden rounded-2xl bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSelected
                      ? "aspect-[3/3.6] [transform:rotateY(0deg)_scale(1)] shadow-[0_20px_34px_-12px_rgba(28,25,23,0.28)] ring-2 ring-[#1C1917]"
                      : "aspect-[3/3.6] origin-top opacity-90 [transform:rotateY(-18deg)_scale(0.9)] shadow-[0_10px_18px_-10px_rgba(28,25,23,0.18)] group-hover:opacity-100 group-hover:[transform:rotateY(0deg)_scale(0.97)]"
                  }`}
                >
                  <Image
                    src={product.thumbnail}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 144px, 160px"
                    className="object-contain p-2 pb-8 transition-transform duration-500 group-hover:scale-105"
                  />
                  {product.model3dUrl && (
                    <span className="absolute left-2 top-2 rounded-full bg-[#1C1917]/85 px-2 py-0.5 text-[9px] font-semibold text-white">
                      3D
                    </span>
                  )}
                  {isSelected && (
                    <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-[#EC4899] ring-2 ring-white" />
                  )}
                  {isSelected && (
                    <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-[#EC4899] ring-2 ring-white" />
                  )}
                  <span
                    className={`absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-xs transition-all duration-300 ${
                      isSelected
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E5E2DC] bg-white/95 text-[#1C1917] group-hover:border-[#1C1917]"
                    }`}
                  >
                    <Price amount={salePrice} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedProduct && (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC]/80 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
            <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {selectedIndex + 1} / {products.length}
            </span>
            <span className="font-serif text-sm font-medium text-[#1C1917]">
              {selectedProduct.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#1C1917]">
              <Price amount={getSalePrice(selectedProduct)} />
            </span>
            <span className="hidden text-[11px] text-[#78716C] md:inline">
              · Use ← / → keys or click to switch
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepSelection(-1)}
              className="rounded-full border border-[#E5E2DC] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] active:scale-95"
            >
              ‹ Prev piece
            </button>
            <button
              type="button"
              onClick={() => stepSelection(1)}
              className="rounded-full border border-[#E5E2DC] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] active:scale-95"
            >
              Next piece ›
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
