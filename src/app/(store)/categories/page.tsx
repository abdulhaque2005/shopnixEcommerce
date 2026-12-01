import Image from "next/image";
import Link from "next/link";
import {
  getProductCategories,
  getProducts,
} from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

async function loadCategories() {
  try {
    const [categories, result] = await Promise.all([
      getProductCategories(),
      getProducts({ pageSize: 0 }),
    ]);
    return { ok: true as const, categories, result };
  } catch (error) {
    console.error("Could not load product categories:", error);
    return { ok: false as const };
  }
}

export default async function CategoriesPage() {
  const [locale, data] = await Promise.all([getRequestLocale(), loadCategories()]);
  const t = (text: string) => translate(locale, text);

  if (!data.ok) {
    return (
      <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-5 py-14 sm:px-6">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#3B1726]">{t("Categories are taking a moment to load")}</h1>
          <p className="mt-2 text-sm text-[#7C5A67]">{t("Please try again shortly.")}</p>
          <Link href="/categories" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]">
            {t("Try again")}
          </Link>
        </div>
      </main>
    );
  }

  const { categories, result } = data;

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] text-[#3B1726]">
      <section className="px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Shop every department")}</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Browse all categories")}</h1>
            <p className="mt-4 text-sm leading-6 text-[#7C5A67] sm:text-base">
              {t("From everyday essentials to the latest finds, discover products across the whole marketplace.")}
            </p>
          </div>
          {categories.length > 0 ? (
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category, index) => {
                const product = result.products.find((item) => item.category === category.slug);
                const itemCount = result.products.filter((item) => item.category === category.slug).length;

                return (
                  <Link
                    key={category.slug}
                    href={`/categories/${category.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-3 transition hover:-translate-y-1 hover:border-[#EC4899]/70 hover:shadow-xl hover:shadow-[#3B1726]/8"
                  >
                    <div className="relative aspect-[1.4/1] overflow-hidden rounded-xl bg-[#FFF1F6]">
                      {product ? (
                        <Image
                          src={product.thumbnail}
                          alt={category.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          loading={index < 3 ? "eager" : "lazy"}
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-sm text-[#7C5A67]">
                          {t("Browse products")}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#4A1D30]/65 via-transparent to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                        <div>
                          <h2 className="text-xl font-semibold">{category.name}</h2>
                          <p className="mt-1 text-xs text-white/75">{itemCount} {t("products")}</p>
                        </div>
                        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FFFFFF] text-[#3B1726] transition group-hover:bg-[#FBCFE8]">
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p role="alert" className="mt-8 rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-6 text-sm text-[#7C5A67]">
              {t("No categories are available right now.")}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
