"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog-types";
import { translate, type Locale } from "@/lib/i18n";

export default function HomeFeaturedCarousel({
  products,
  locale,
}: {
  products: CatalogProduct[];
  locale: Locale;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const t = (text: string) => translate(locale, text);

  if (products.length === 0) return null;

  const product = products[activeIndex];
  const category = product.category.replaceAll("-", " ");
  const showProduct = (index: number) => {
    setActiveIndex((index + products.length) % products.length);
  };

  return (
    <section
      aria-label={t("Featured products")}
      aria-roledescription="carousel"
      className="relative mx-auto w-full max-w-[500px]"
    >
      <div className="group relative aspect-[4/4.2] overflow-hidden rounded-[1.6rem] bg-[#FFF1F6] shadow-lg shadow-[#3B1726]/10">
        <div key={product.id} className="hero-product-enter absolute inset-0">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            loading="eager"
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#35121F]/85 via-[#4A1D30]/10 to-transparent" />

        <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
          <span className="rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#BE185D] shadow-sm backdrop-blur">
            {t("A featured find")}
          </span>
          {product.discountPercentage > 0 && (
            <span className="rounded-full bg-[#BE185D] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              {Math.round(product.discountPercentage)}% {t("off")}
            </span>
          )}
        </div>

        <div className="absolute right-5 top-[4.5rem] inline-flex items-center gap-1 rounded-full border border-white/50 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#3B1726] shadow-sm backdrop-blur sm:right-6 sm:top-[4.75rem]">
          {product.numReviews > 0 ? (
            <>
              <Icon name="star" size={14} filled className="text-[#EC4899]" />
              {product.rating.toFixed(1)}
              <span className="font-normal text-[#7C5A67]">({product.numReviews})</span>
            </>
          ) : (
            t("New find")
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
            {category}
          </p>
          <div className="mt-1 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2
                key={`${product.id}-title`}
                aria-live="polite"
                className="hero-product-title max-w-xs text-xl font-semibold leading-tight sm:text-2xl"
              >
                {product.title}
              </h2>
              <p className="mt-1 truncate text-sm text-white/80">
                {product.brand || t("Shop our favorites")}
              </p>
              <Price
                amount={getSalePrice(product)}
                className="mt-2 inline-block text-sm font-bold text-white"
              />
            </div>
            <Link
              href={`/products/${product.id}`}
              aria-label={`${t("View")} ${product.title}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#3B1726] shadow-lg transition duration-200 hover:scale-105 hover:bg-[#FFF1F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#3B1726] motion-reduce:transition-none"
            >
              <Icon name="arrow-right" size={19} />
            </Link>
          </div>
        </div>
      </div>

      {products.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <div
            role="group"
            aria-label={t("Choose a featured product")}
            className="flex items-center gap-1.5"
          >
            {products.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`${t("Show featured product")} ${index + 1}: ${item.title}`}
                aria-pressed={index === activeIndex}
                onClick={() => showProduct(index)}
                className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] focus-visible:ring-offset-2 motion-reduce:transition-none ${
                  index === activeIndex
                    ? "w-7 bg-[#BE185D]"
                    : "w-2.5 bg-[#E8C8D4] hover:bg-[#EC4899]"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              aria-atomic="true"
              className="mr-1 text-xs font-medium tabular-nums text-[#7C5A67]"
            >
              {activeIndex + 1} / {products.length}
            </span>
            <button
              type="button"
              aria-label={t("Previous featured product")}
              onClick={() => showProduct(activeIndex - 1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-[#FBCFE8] bg-white text-[#3B1726] shadow-sm transition hover:border-[#EC4899] hover:bg-[#FFF1F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] motion-reduce:transition-none"
            >
              <Icon name="arrow-right" size={17} className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label={t("Next featured product")}
              onClick={() => showProduct(activeIndex + 1)}
              className="grid h-10 w-10 place-items-center rounded-full border border-[#FBCFE8] bg-white text-[#3B1726] shadow-sm transition hover:border-[#EC4899] hover:bg-[#FFF1F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] motion-reduce:transition-none"
            >
              <Icon name="arrow-right" size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
