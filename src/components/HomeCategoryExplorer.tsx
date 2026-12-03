"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog-types";
import { translate, type Locale } from "@/lib/i18n";

type HomeCategoryExplorerProps = {
  products: CatalogProduct[];
  categories: CatalogCategory[];
  locale: Locale;
  loadError: boolean;
};

function categoryLabel(category: CatalogCategory) {
  const titleCase = (value: string) =>
    value
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  if (category.slug.startsWith("mens-")) {
    return `Men's ${titleCase(category.slug.slice(5))}`;
  }
  if (category.slug.startsWith("womens-")) {
    return `Women's ${titleCase(category.slug.slice(7))}`;
  }
  return category.name;
}

function interleaveByCategory(
  products: CatalogProduct[],
  categorySlugs: string[],
) {
  const groups = categorySlugs
    .map((slug) => products.filter((product) => product.category === slug))
    .filter((group) => group.length > 0);
  const mixed: CatalogProduct[] = [];

  for (let index = 0; ; index += 1) {
    let addedProduct = false;
    for (const group of groups) {
      if (group[index]) {
        mixed.push(group[index]);
        addedProduct = true;
      }
    }
    if (!addedProduct) return mixed;
  }
}

export default function HomeCategoryExplorer({
  products,
  categories,
  locale,
  loadError,
}: HomeCategoryExplorerProps) {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating" | "discount">("featured");
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const [moreOpen, setMoreOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const sortRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);
  const t = (text: string) => translate(locale, text);

  const categoryCount = (slugs: string[]) =>
    products.filter((product) => slugs.includes(product.category)).length;
  const mensCategories = categories.filter((category) => category.slug.startsWith("mens-"));
  const womensCategories = categories.filter((category) => category.slug.startsWith("womens-"));
  const options = [
    { key: "all", label: t("All"), slugs: categories.map((category) => category.slug) },
    ...(mensCategories.length
      ? [{ key: "men", label: t("Men"), slugs: mensCategories.map((category) => category.slug) }]
      : []),
    ...(womensCategories.length
      ? [{ key: "women", label: t("Women"), slugs: womensCategories.map((category) => category.slug) }]
      : []),
    ...categories.map((category) => ({
      key: `category:${category.slug}`,
      label: categoryLabel(category),
      slugs: [category.slug],
    })),
  ].map((option) => ({ ...option, count: categoryCount(option.slugs) }));

  const IMPORTANT_SLUGS = new Set([
    "tops",
    "mens-shirts",
    "womens-dresses",
    "beauty",
    "smartphones",
    "laptops",
  ]);
  const primaryOptions = options.filter(
    (option) =>
      option.key === "all" ||
      option.key === "men" ||
      option.key === "women" ||
      IMPORTANT_SLUGS.has(option.slugs[0] ?? ""),
  ).slice(0, 7);
  const primaryKeys = new Set(primaryOptions.map((option) => option.key));
  const otherOptions = options.filter((option) => !primaryKeys.has(option.key));
  const isOtherSelected = otherOptions.some((option) => option.key === selectedFilter);

  const activeOption = options.find((option) => option.key === selectedFilter) ?? options[0];
  const filteredProducts = products.filter(
    (product) =>
      activeOption.slugs.includes(product.category) &&
      (!onlyOnSale || product.discountPercentage > 0),
  );
  const mixedProducts =
    sortBy === "featured"
      ? interleaveByCategory(filteredProducts, activeOption.slugs)
      : [...filteredProducts].sort((a, b) => {
        const saleA = a.price * (1 - a.discountPercentage / 100);
        const saleB = b.price * (1 - b.discountPercentage / 100);
        if (sortBy === "price-asc") return saleA - saleB;
        if (sortBy === "price-desc") return saleB - saleA;
        if (sortBy === "discount") return b.discountPercentage - a.discountPercentage;
        return b.rating - a.rating;
      });
  const visibleProducts = mixedProducts.slice(0, visibleCount);

  return (
    <section className="px-4 pb-14 pt-6 sm:px-6 sm:pb-20">
      <div className="mx-auto max-w-7xl rounded-3xl border border-[#FCE7F3] bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">
              {t("Explore the marketplace")}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#3B1726] sm:text-3xl">
              {t("Shop by category")}
            </h2>
            <p className="mt-2 text-sm text-[#7C5A67]">
              {t("Browse everything together, or choose a department to find related products.")}
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-[#BE185D] underline decoration-[#FBCFE8] underline-offset-4 hover:text-[#3B1726]"
          >
            {t("View all products")}
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div
              role="group"
              aria-label={t("Filter products by category")}
              className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {primaryOptions.map((option) => {
                const isSelected = selectedFilter === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedFilter(option.key);
                      setVisibleCount(12);
                      setMoreOpen(false);
                    }}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-semibold capitalize transition ${isSelected
                      ? "border-[#BE185D] bg-gradient-to-r from-[#BE185D] to-[#EC4899] text-white shadow-md shadow-[#EC4899]/20"
                      : "border-[#FBCFE8] bg-[#FFF8FB] text-[#7C5A67] hover:border-[#EC4899] hover:text-[#BE185D]"
                      }`}
                  >
                    <span>{option.label}</span>
                    <span className={isSelected ? "text-white/75" : "text-[#A68D96]"}>
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {otherOptions.length > 0 && (
              <div ref={moreRef} className="relative shrink-0">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-haspopup="listbox"
                  onClick={() => {
                    setMoreOpen((prev) => !prev);
                    setSortOpen(false);
                  }}
                  className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition ${isOtherSelected
                    ? "border-[#BE185D] bg-gradient-to-r from-[#BE185D] to-[#EC4899] text-white shadow-md shadow-[#EC4899]/20"
                    : "border-[#FBCFE8] bg-white text-[#3B1726] hover:border-[#EC4899]"
                    }`}
                >
                  <span className="max-w-[140px] truncate">
                    {isOtherSelected
                      ? activeOption.label
                      : `More (${otherOptions.length})`}
                  </span>
                  <span aria-hidden="true" className="text-[10px]">
                    ▾
                  </span>
                </button>

                {moreOpen && (
                  <div
                    role="listbox"
                    aria-label={t("More categories")}
                    className="absolute left-0 top-full z-30 mt-2 max-h-72 w-60 overflow-y-auto rounded-2xl border border-[#FCE7F3] bg-white p-1.5 shadow-xl shadow-[#3B1726]/10"
                  >
                    {otherOptions.map((option) => {
                      const isSelected = selectedFilter === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedFilter(option.key);
                            setVisibleCount(12);
                            setMoreOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium capitalize transition ${isSelected
                            ? "bg-[#FFF1F6] font-semibold text-[#BE185D]"
                            : "text-[#3B1726] hover:bg-[#FFF8FB]"
                            }`}
                        >
                          <span>{option.label}</span>
                          <span className="text-[11px] text-[#A68D96]">
                            {option.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-pressed={onlyOnSale}
              onClick={() => {
                setOnlyOnSale((prev) => !prev);
                setVisibleCount(12);
              }}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${onlyOnSale
                ? "border-[#BE185D] bg-[#FFF1F6] text-[#BE185D]"
                : "border-[#FBCFE8] bg-white text-[#7C5A67] hover:border-[#EC4899] hover:text-[#BE185D]"
                }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${onlyOnSale ? "bg-[#EC4899]" : "bg-[#D8C3CB]"}`} />
              On Sale
            </button>

            <div ref={sortRef} className="relative">
              <button
                type="button"
                aria-expanded={sortOpen}
                aria-haspopup="listbox"
                onClick={() => {
                  setSortOpen((prev) => !prev);
                  setMoreOpen(false);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#FBCFE8] bg-white px-4 text-xs font-semibold text-[#3B1726] transition hover:border-[#EC4899]"
              >
                <span>
                  {sortBy === "featured"
                    ? "Sort: Featured"
                    : sortBy === "price-asc"
                      ? "Price: Low to High"
                      : sortBy === "price-desc"
                        ? "Price: High to Low"
                        : sortBy === "rating"
                          ? "Top Rated"
                          : "Biggest Savings"}
                </span>
                <span aria-hidden="true" className="text-[10px] text-[#7C5A67]">
                  ▾
                </span>
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Sort products"
                  className="absolute right-0 top-full z-30 mt-2 w-48 rounded-2xl border border-[#FCE7F3] bg-white p-1.5 shadow-xl shadow-[#3B1726]/10"
                >
                  {(
                    [
                      { value: "featured", label: "Featured" },
                      { value: "price-asc", label: "Price: Low to High" },
                      { value: "price-desc", label: "Price: High to Low" },
                      { value: "rating", label: "Top Rated" },
                      { value: "discount", label: "Biggest Savings" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={sortBy === item.value}
                      onClick={() => {
                        setSortBy(item.value);
                        setVisibleCount(12);
                        setSortOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${sortBy === item.value
                        ? "bg-[#FFF1F6] font-semibold text-[#BE185D]"
                        : "text-[#3B1726] hover:bg-[#FFF8FB]"
                        }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <p aria-live="polite" className="mt-6 text-xs font-medium text-[#7C5A67]">
          {t("Showing")} {visibleProducts.length} {t("of")} {filteredProducts.length}{" "}
          {t(filteredProducts.length === 1 ? "product" : "products")}
        </p>

        {visibleProducts.length > 0 ? (
          <>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
            {visibleCount < mixedProducts.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 12)}
                  className="rounded-full border border-[#FBCFE8] bg-white px-6 py-3 text-sm font-semibold text-[#3B1726] transition hover:border-[#EC4899] hover:bg-[#FFF8FB]"
                >
                  {t("Show more products")}
                </button>
              </div>
            )}
          </>
        ) : (
          <p
            role={loadError ? "alert" : undefined}
            className="mt-4 rounded-2xl border border-[#FBCFE8]/60 bg-[#FFF8FB] p-6 text-sm text-[#7C5A67]"
          >
            {loadError
              ? t("We couldn’t load products right now. Please try again later.")
              : t("No products are available in this category yet.")}
          </p>
        )}
      </div>
    </section>
  );
}
