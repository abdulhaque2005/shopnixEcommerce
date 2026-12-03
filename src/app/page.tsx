import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import HomeCategoryExplorer from "@/components/HomeCategoryExplorer";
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
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#BE185D] to-[#EC4899] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#EC4899]/25 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#EC4899]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
              >
                {t("Shop all products")} <Icon name="arrow-right" size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/wardrobe"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#3B1726]/20 bg-[#1C1917] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#3B1726] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-2"
              >
                Interactive Wardrobe
              </Link>
              <Link
                href="/categories"
                className="inline-flex min-h-12 items-center rounded-full border border-[#FBCFE8] bg-white px-6 py-3.5 text-sm font-semibold text-[#3B1726] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#EC4899] hover:bg-[#FFF8FB] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] focus-visible:ring-offset-2"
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

      <HomeCategoryExplorer
        products={products}
        categories={categories}
        locale={locale}
        loadError={loadError}
      />
    </main>
  );
}
