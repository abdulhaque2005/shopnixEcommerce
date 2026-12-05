import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { getProductCategories, getProducts, getSalePrice } from "@/lib/catalog";
import { getUsdToInrRate } from "@/lib/exchange-rate";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string | string[];
  category?: string | string[];
  brand?: string | string[];
  priceRange?: string | string[];
  minPrice?: string | string[];
  maxPrice?: string | string[];
  sort?: string | string[];
  page?: string | string[];
};

type CatalogFilters = {
  q: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
};

const PRICE_RANGES = [
  { value: "under-500", label: "Up to ₹500", minPrice: "", maxPrice: "500", min: 0, max: 500 },
  { value: "500-1000", label: "₹500–₹1,000", minPrice: "500", maxPrice: "1000", min: 500, max: 1000 },
  { value: "1000-2500", label: "₹1,000–₹2,500", minPrice: "1000", maxPrice: "2500", min: 1000, max: 2500 },
  { value: "2500-5000", label: "₹2,500–₹5,000", minPrice: "2500", maxPrice: "5000", min: 2500, max: 5000 },
  { value: "5000-10000", label: "₹5,000–₹10,000", minPrice: "5000", maxPrice: "10000", min: 5000, max: 10000 },
  { value: "10000-25000", label: "₹10,000–₹25,000", minPrice: "10000", maxPrice: "25000", min: 10000, max: 25000 },
  { value: "25000-plus", label: "₹25,000 and up", minPrice: "25000", maxPrice: "", min: 25000, max: Infinity },
];

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function pageHref(params: CatalogFilters, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value) search.set(key, value);
  }
  search.set("page", String(page));
  return `/products?${search.toString()}`;
}

async function loadCatalog(params: CatalogFilters, page: number) {
  try {
    const usdToInrRate = await getUsdToInrRate();
    const [result, categories, facetProducts] = await Promise.all([
      getProducts({
        query: params.q,
        category: params.category,
        brand: params.brand,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        sort: params.sort,
        usdToInrRate,
        page,
        pageSize: 12,
      }),
      getProductCategories(),
      getProducts({
        query: params.q,
        category: params.category,
        pageSize: 0,
      }),
    ]);
    return {
      ok: true as const,
      result,
      categories,
      facetProducts: facetProducts.products,
      usdToInrRate,
    };
  } catch (error) {
    console.error("Could not load marketplace products:", error);
    return { ok: false as const };
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const rawParams = await searchParams;
  const rawMinPrice = firstValue(rawParams.minPrice);
  const rawMaxPrice = firstValue(rawParams.maxPrice);
  const hasPriceRange = rawParams.priceRange !== undefined;
  const rawPriceRange = firstValue(rawParams.priceRange);
  const selectedPreset = PRICE_RANGES.find((range) => range.value === rawPriceRange);
  const params = {
    q: firstValue(rawParams.q),
    category: firstValue(rawParams.category),
    brand: firstValue(rawParams.brand),
    minPrice: hasPriceRange && rawPriceRange !== "custom" ? selectedPreset?.minPrice ?? "" : rawMinPrice,
    maxPrice: hasPriceRange && rawPriceRange !== "custom" ? selectedPreset?.maxPrice ?? "" : rawMaxPrice,
    sort: firstValue(rawParams.sort) || "featured",
  };
  const selectedPriceRange = hasPriceRange
    ? rawPriceRange === "custom" || (rawPriceRange && !selectedPreset)
      ? "custom"
      : selectedPreset?.value ?? ""
    : PRICE_RANGES.find(
        (range) => range.minPrice === params.minPrice && range.maxPrice === params.maxPrice,
      )?.value ?? (params.minPrice || params.maxPrice ? "custom" : "");
  const requestedPage = Math.max(1, Number.parseInt(firstValue(rawParams.page), 10) || 1);
  const [locale, data] = await Promise.all([
    getRequestLocale(),
    loadCatalog(params, requestedPage),
  ]);
  const t = (text: string) => translate(locale, text);

  if (!data.ok) {
    return (
      <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-5 py-14 sm:px-6">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] px-6 py-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("The Shopnix marketplace")}</p>
          <h1 className="mt-3 text-2xl font-semibold text-[#3B1726]">{t("Products are taking a moment to load")}</h1>
          <p className="mt-2 text-sm leading-6 text-[#7C5A67]">{t("Please check your connection and try the catalog again.")}</p>
          <Link href="/products" className="mt-6 inline-flex rounded-full bg-[#EC4899] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE185D]">
            {t("Try again")}
          </Link>
        </div>
      </main>
    );
  }

  const { result, categories, facetProducts, usdToInrRate } = data;
  const brands = [
    ...new Set(
      facetProducts
        .map((product) => (typeof product.brand === "string" ? product.brand.trim() : ""))
        .filter(Boolean),
    ),
  ]
    .sort((first, second) => first.localeCompare(second));
  const priceRanges = PRICE_RANGES.filter(
    (range) =>
      range.value === selectedPriceRange ||
      facetProducts.some((product) => {
        const price = getSalePrice(product) * usdToInrRate;
        return price >= range.min && price <= range.max;
      }),
  );
  return (
      <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] text-[#3B1726]">
        <section className="px-4 py-5 sm:px-6 sm:py-7">
          <div className="mx-auto max-w-7xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {params.category
                    ? categories.find((category) => category.slug === params.category)?.name ?? t("All products")
                    : t("Shop all products")}
                </h1>
                <p className="text-xs text-[#7C5A67] sm:text-sm">
                  {t("Explore products across every department, all in one place.")}
                </p>
              </div>
              <span className="rounded-full border border-[#FBCFE8]/70 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#7C5A67]">
                {result.total} {t(result.total === 1 ? "product" : "products")}
              </span>
            </div>

            <div className="space-y-4">
              <section
                aria-label={t("Refine your edit")}
                className="rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] p-3 shadow-xs sm:p-4"
              >
                <form
                  action="/products"
                  method="get"
                  className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]"
                >
                  <div>
                    <label
                      htmlFor="catalog-search"
                      className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7C5A67]"
                    >
                      <Icon name="search" size={13} className="text-[#EC4899]" />
                      {t("Search")}
                    </label>
                    <input
                      id="catalog-search"
                      type="search"
                      name="q"
                      defaultValue={params.q}
                      placeholder={t("What are you looking for?")}
                      className="h-10 w-full rounded-xl border border-[#FBCFE8]/80 bg-white px-3 text-sm text-[#3B1726] outline-none transition placeholder:text-[#A68A94] focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="category"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7C5A67]"
                    >
                      {t("Category")}
                    </label>
                    <select
                      id="category"
                      name="category"
                      defaultValue={params.category}
                      className="h-10 w-full rounded-xl border border-[#FBCFE8]/80 bg-white px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
                    >
                      <option value="">{t("All categories")}</option>
                      {categories.map((category) => (
                        <option key={category.slug} value={category.slug}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="brand"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7C5A67]"
                    >
                      {t("Brand")}
                    </label>
                    <select
                      id="brand"
                      name="brand"
                      defaultValue={params.brand}
                      className="h-10 w-full rounded-xl border border-[#FBCFE8]/80 bg-white px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
                    >
                      <option value="">{t("All brands")}</option>
                      {params.brand && !brands.includes(params.brand) && (
                        <option value={params.brand}>{params.brand}</option>
                      )}
                      {brands.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="price-range"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#7C5A67]"
                    >
                      {t("Price range")}
                    </label>
                    <select
                      id="price-range"
                      name="priceRange"
                      defaultValue={selectedPriceRange}
                      className="h-10 w-full rounded-xl border border-[#FBCFE8]/80 bg-white px-3 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
                    >
                      <option value="">{t("Any price")}</option>
                      {priceRanges.map((range) => (
                        <option key={range.value} value={range.value}>
                          {t(range.label)}
                        </option>
                      ))}
                      {selectedPriceRange === "custom" && (
                        <option value="custom">{t("Custom range")}</option>
                      )}
                    </select>
                  </div>
                  <input type="hidden" name="minPrice" value={params.minPrice} />
                  <input type="hidden" name="maxPrice" value={params.maxPrice} />
                  <input type="hidden" name="sort" value={params.sort} />
                  <button
                    type="submit"
                    className="h-10 rounded-full bg-[#3B1726] px-5 text-xs font-semibold text-white transition hover:bg-[#6B2742]"
                  >
                    {t("Apply filters")}
                  </button>
                  <Link
                    href="/products"
                    className="inline-flex h-10 items-center justify-center rounded-full border border-[#FBCFE8] px-4 text-xs font-medium text-[#BE185D] transition hover:bg-[#FFF1F6]"
                  >
                    {t("Clear all filters")}
                  </Link>
                </form>
              </section>

              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#FBCFE8]/70 pb-4">
                  <p className="text-sm text-[#7C5A67]">
                    {params.q ? <>{t("Results for")} <span className="font-semibold text-[#3B1726]">“{params.q}”</span></> : t("Browse all departments")}
                  </p>
                  <form action="/products" method="get" className="flex items-center gap-2">
                    {params.q && <input type="hidden" name="q" value={params.q} />}
                    {params.category && <input type="hidden" name="category" value={params.category} />}
                    {params.brand && <input type="hidden" name="brand" value={params.brand} />}
                    {params.minPrice && <input type="hidden" name="minPrice" value={params.minPrice} />}
                    {params.maxPrice && <input type="hidden" name="maxPrice" value={params.maxPrice} />}
                    <label htmlFor="sort" className="text-xs font-medium text-[#7C5A67]">{t("Sort by")}</label>
                    <select
                      id="sort"
                      name="sort"
                      defaultValue={params.sort}
                      className="h-10 rounded-full border border-[#FBCFE8]/80 bg-[#FFFFFF] px-3 text-xs font-medium text-[#3B1726] outline-none focus:border-[#EC4899]"
                    >
                      <option value="featured">{t("Featured")}</option>
                      <option value="newest">{t("Newest")}</option>
                      <option value="price-asc">{t("Price: low to high")}</option>
                      <option value="price-desc">{t("Price: high to low")}</option>
                      <option value="rating">{t("Top rated")}</option>
                    </select>
                    <button type="submit" className="rounded-full bg-[#3B1726] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#6B2742]">
                      {t("Apply")}
                    </button>
                  </form>
                </div>

                {result.products.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {result.products.map((product) => (
                      <ProductCard key={product.id} product={product} locale={locale} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] px-6 py-16 text-center">
                    <h2 className="text-lg font-semibold">{t("No products match those filters")}</h2>
                    <p className="mt-2 text-sm text-[#7C5A67]">{t("Try a different search or clear some filters.")}</p>
                    <Link href="/products" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]">
                      {t("View all products")}
                    </Link>
                  </div>
                )}

                {result.totalPages > 1 && (
                  <nav aria-label={t("Product pages")} className="mt-8 flex items-center justify-between border-t border-[#FBCFE8]/70 pt-5">
                    <Link
                      aria-disabled={result.page === 1}
                      tabIndex={result.page === 1 ? -1 : undefined}
                      href={pageHref(params, result.page - 1)}
                      className={`rounded-full border border-[#FBCFE8] bg-[#FFFFFF] px-4 py-2 text-sm font-medium ${result.page === 1 ? "pointer-events-none opacity-40" : "hover:border-[#EC4899]"}`}
                    >
                      {t("Previous")}
                    </Link>
                    <p className="text-sm text-[#7C5A67]">{t("Page")} {result.page} {t("of")} {result.totalPages}</p>
                    <Link
                      aria-disabled={result.page === result.totalPages}
                      tabIndex={result.page === result.totalPages ? -1 : undefined}
                      href={pageHref(params, result.page + 1)}
                      className={`rounded-full border border-[#FBCFE8] bg-[#FFFFFF] px-4 py-2 text-sm font-medium ${result.page === result.totalPages ? "pointer-events-none opacity-40" : "hover:border-[#EC4899]"}`}
                    >
                      {t("Next")}
                    </Link>
                  </nav>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
  );
}
