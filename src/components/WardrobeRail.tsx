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
      left: direction === "left" ? -320 : 320,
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
      className="relative overflow-hidden rounded-[2rem] border border-[#E5DFD5] bg-[radial-gradient(ellipse_at_top,#FFFFFF_0%,#F6F3ED_55%,#EAE4DA_100%)] px-3 pb-5 pt-7 shadow-[0_24px_60px_-28px_rgba(28,25,23,0.18)] sm:px-6 sm:pt-8"
    >
      {/* Subtle Studio Overhead Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-32 w-2/3 -translate-x-1/2 rounded-full bg-white/70 blur-3xl"
      />

      {/* Left / Right Rail Scroll Controls */}
      <button
        type="button"
        onClick={() => scrollRail("left")}
        aria-label="Scroll wardrobe rail left"
        className="absolute left-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[#E5DFD5] bg-white/95 text-[#1C1917] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white focus:outline-none sm:grid"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ‹
        </span>
      </button>
      <button
        type="button"
        onClick={() => scrollRail("right")}
        aria-label="Scroll wardrobe rail right"
        className="absolute right-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[#E5DFD5] bg-white/95 text-[#1C1917] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white focus:outline-none sm:grid"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          ›
        </span>
      </button>

      {/* Architectural Matte-Black & Brushed-Metal Rail */}
      <div className="relative mx-auto max-w-6xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[14px] z-10 flex items-center"
        >
          <div className="h-7 w-3.5 rounded-[4px] border border-[#292524] bg-gradient-to-b from-[#57534E] to-[#1C1917] shadow-md" />
          <div className="h-[7px] flex-1 bg-gradient-to-b from-[#78716C] via-[#292524] to-[#0C0A09] shadow-[0_4px_10px_rgba(0,0,0,0.22)]" />
          <div className="h-7 w-3.5 rounded-[4px] border border-[#292524] bg-gradient-to-b from-[#57534E] to-[#1C1917] shadow-md" />
        </div>

        {/* Scrollable Hangers Track */}
        <div
          ref={scrollContainerRef}
          className="flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-6 pb-5 pt-1 [perspective:1200px] [scrollbar-width:none] sm:gap-5 sm:px-12 [&::-webkit-scrollbar]:hidden"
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
                className={`group relative flex shrink-0 snap-center origin-top flex-col items-center outline-none focus:outline-none focus-visible:outline-none ${
                  isSelected
                    ? "z-20 w-40 sm:w-44"
                    : "z-10 w-28 hover:-rotate-2 sm:w-32"
                } transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
              >
                {/* Metal Hook Wrapping Over Rail + Wooden Hanger */}
                <div className="relative z-20 flex flex-col items-center">
                  <svg
                    width="82"
                    height="42"
                    viewBox="0 0 90 48"
                    fill="none"
                    aria-hidden="true"
                    className={`transition-transform duration-500 ${
                      isSelected
                        ? "scale-105"
                        : "scale-95 group-hover:scale-100"
                    }`}
                  >
                    <path
                      d="M45 2C41.5 2 39 4.5 39 8C39 10.4 40.9 12.1 42.9 13.4C44.4 14.4 45 15.9 45 18V22"
                      stroke="#1C1917"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M45 21L8 39.5C6.2 40.4 6.9 43.2 8.9 43.2H81.1C83.1 43.2 83.8 40.4 82 39.5L45 21Z"
                      fill="#D6BC96"
                      stroke="#A98C62"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>

                {/* Seamless Boutique Garment Card */}
                <div
                  className={`relative -mt-1.5 w-full overflow-hidden rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSelected
                      ? "aspect-[3/3.65] bg-white [transform:rotateY(0deg)_scale(1)] shadow-[0_24px_42px_-14px_rgba(28,25,23,0.32)] ring-1 ring-[#1C1917]/10"
                      : "aspect-[3/3.65] origin-top bg-white/85 opacity-80 [transform:rotateY(-18deg)_scale(0.9)] shadow-[0_12px_20px_-12px_rgba(28,25,23,0.18)] group-hover:bg-white group-hover:opacity-100 group-hover:[transform:rotateY(0deg)_scale(0.97)]"
                  }`}
                >
                  <Image
                    src={product.thumbnail}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 160px, 176px"
                    className="object-contain p-2.5 pb-9 transition-transform duration-500 group-hover:scale-105"
                  />

                  {product.model3dUrl && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#1C1917] px-2 py-0.5 text-[9px] font-semibold text-white">
                      3D
                    </span>
                  )}

                  {isSelected && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 animate-pulse rounded-full bg-[#EC4899] ring-2 ring-white" />
                  )}

                  {/* Editorial Bottom Price Pill */}
                  <div className="absolute inset-x-2 bottom-2 flex items-center justify-center">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold tracking-tight transition-all duration-300 ${
                        isSelected
                          ? "bg-gradient-to-r from-[#1C1917] to-[#3B1726] text-white shadow-sm"
                          : "border border-[#E5DFD5] bg-white/95 text-[#1C1917] group-hover:border-[#1C1917]"
                      }`}
                    >
                      <Price amount={salePrice} />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Rail Footer Bar: Prev / Active Item / Next */}
      {selectedProduct && (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD5] pt-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#57534E]">
            <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {selectedIndex + 1} / {products.length}
            </span>
            <span className="font-serif text-sm font-medium text-[#1C1917]">
              {selectedProduct.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#BE185D]">
              <Price amount={getSalePrice(selectedProduct)} />
            </span>
            <span className="hidden text-[11px] text-[#78716C] md:inline">
              · Use ← / → keys or click any piece
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepSelection(-1)}
              className="rounded-full border border-[#E5DFD5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] active:scale-95"
            >
              ‹ Prev piece
            </button>
            <button
              type="button"
              onClick={() => stepSelection(1)}
              className="rounded-full border border-[#E5DFD5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] active:scale-95"
            >
              Next piece ›
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
