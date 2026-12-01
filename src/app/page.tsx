import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import {
  getProductCategories,
  getProducts,
  type CatalogProduct,
} from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

export default async function Home() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);
  let products: CatalogProduct[] = [];
  let categories: Awaited<ReturnType<typeof getProductCategories>> = [];
  let loadError = false;

  try {
    const [result, productCategories] = await Promise.all([
      getProducts({ pageSize: 0, sort: "rating" }),
      getProductCategories(),
    ]);
    products = result.products;
    categories = productCategories;
  } catch (error) {
    console.error("Could not load the storefront catalog:", error);
    loadError = true;
  }

  const seenCategories = new Set<string>();
  const featuredProducts = products
    .filter(
      (product) =>
        typeof product.brand !== "string" || !product.brand.toLowerCase().includes("amazon"),
    )
    .filter((product) => {
      if (seenCategories.has(product.category)) return false;
      seenCategories.add(product.category);
      return true;
    })
    .slice(0, 5);
  const heroProduct = featuredProducts[0];
  const popularProducts = featuredProducts.slice(1);
  const featuredCategories = categories.slice(0, 4).map((category) => ({
    category,
    product: products.find((product) => product.category === category.slug),
    productCount: products.filter((product) => product.category === category.slug).length,
  }));

  return (
    <main className="flex-1 bg-[#FFF8FB] text-[#3B1726]">
      <section className="px-4 pb-8 pt-6 sm:px-6 sm:pb-12 sm:pt-10">
        <div className="mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-[2rem] bg-[#FFFFFF] px-6 py-8 shadow-sm shadow-[#3B1726]/5 sm:px-10 sm:py-12 md:grid-cols-[1.05fr_0.95fr] lg:px-16 lg:py-16">
          <div className="max-w-xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#FFF1F6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#BE185D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EC4899]" />
              {t("Shop the whole marketplace")}
            </p>
            <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight text-[#3B1726] sm:text-6xl lg:text-7xl">
              {t("Everything you need,")}
              <br />
              <span className="font-serif font-normal italic text-[#EC4899]">{t("all in one place.")}</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-[#7C5A67] sm:text-lg">
              {t("Discover fashion, home, beauty, tech, and everyday essentials—all in one easy-to-shop place.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#EC4899] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#EC4899]/20 transition hover:-translate-y-0.5 hover:bg-[#BE185D]"
              >
                {t("Shop all products")} <Icon name="arrow-right" size={17} />
              </Link>
              <Link
                href="/categories"
                className="rounded-full border border-[#FCE7F3] bg-[#FFFFFF] px-6 py-3.5 text-sm font-semibold text-[#3B1726] transition hover:border-[#EC4899]/40 hover:bg-[#fff]"
              >
                {t("Browse categories")}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#7C5A67]">
              <span className="inline-flex items-center gap-2">
                <Icon name="check" size={15} className="text-[#EC4899]" />
                {t("Products for every day")}
              </span>
              <span className="inline-flex items-center gap-2">
                <Icon name="check" size={15} className="text-[#EC4899]" />
                {t("Browse every department")}
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            {heroProduct ? (
              <div className="relative aspect-[4/4.2] overflow-hidden rounded-[1.6rem] bg-[#FFF1F6]">
                <Image
                  src={heroProduct.thumbnail}
                  alt={heroProduct.title}
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4A1D30]/65 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-7">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
                      {t("A top-rated find")}
                    </p>
                    <h2 className="mt-2 max-w-xs text-xl font-semibold sm:text-2xl">{heroProduct.title}</h2>
                    <p className="mt-1 text-sm text-white/80">{heroProduct.brand}</p>
                  </div>
                  <Link
                    href={`/products/${heroProduct.id}`}
                    aria-label={`View ${heroProduct.title}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFFFFF] text-[#3B1726] transition hover:bg-[#FBCFE8]"
                  >
                    <Icon name="arrow-right" size={19} />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid aspect-[4/4.2] place-items-center rounded-[1.6rem] bg-[#FFF1F6] px-8 text-center">
                <p className="max-w-sm text-sm leading-6 text-[#7C5A67]">
                  {loadError
                    ? t("The marketplace is temporarily unavailable. Please try again shortly.")
                    : t("New products are being added to the marketplace.")}
                </p>
              </div>
            )}
            <div className="absolute -left-3 top-6 rounded-full border border-[#FBCFE8]/60 bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#BE185D] shadow-md sm:-left-5 sm:top-10">
              {t("Something for everyone")}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Top rated across the store")}</p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("Popular right now")}</h2>
            </div>
            <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#BE185D] transition hover:text-[#3B1726]">
              {t("View all products")} <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          {popularProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popularProducts.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          ) : (
            <p role={loadError ? "alert" : undefined} className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-6 text-sm text-[#7C5A67]">
              {loadError ? t("We couldn’t load products right now. Please try again later.") : t("No products are available yet.")}
            </p>
          )}
        </div>
      </section>

      <section className="px-4 pb-14 pt-6 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#3B1726] px-6 py-8 text-[#FFF1F6] sm:px-10 sm:py-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FBCFE8]">{t("Explore the marketplace")}</p>
              <h2 className="text-2xl font-semibold sm:text-3xl">{t("Shop by category")}</h2>
            </div>
            <Link href="/categories" className="text-sm font-semibold text-white underline decoration-[#FBCFE8] underline-offset-4">
              {t("Explore all categories")}
            </Link>
          </div>
          {featuredCategories.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCategories.map(({ category, product, productCount }) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="group relative isolate min-h-48 overflow-hidden rounded-2xl border border-white/15 bg-[#6B2742]"
                >
                  {product && (
                    <Image
                      src={product.thumbnail}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#4A1D30]/90 via-[#4A1D30]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFF1F6]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FBCFE8]">
                      {productCount} {t("products")}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold">{category.name}</h3>
                    <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium">
                      {t("Shop now")} <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p role={loadError ? "alert" : undefined} className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 text-sm text-white/75">
              {loadError ? t("Categories are temporarily unavailable. Please try again soon.") : t("Categories will appear here shortly.")}
            </p>
          )}
        </div>
      </section>

    </main>
  );
}
