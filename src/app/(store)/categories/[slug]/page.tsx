import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { getProductCategories, getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const categories = await getProductCategories();
  const category = categories.find((item) => item.slug === slug);

  if (!category) notFound();

  const result = await getProducts({
    category: slug,
    page,
    pageSize: 12,
    sort: "rating",
  });

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-4 py-9 text-[#3B1726] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/categories"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#7C5A67] transition hover:text-[#BE185D]"
        >
          <Icon name="arrow-right" size={16} className="rotate-180" />
          {t("Back to categories")}
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Department")}</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{category.name}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#7C5A67]">
              {t("Browse products across this department, with more essentials to discover.")}
            </p>
          </div>
          <span className="rounded-full border border-[#FBCFE8]/70 bg-[#FFFFFF] px-4 py-2 text-sm text-[#7C5A67]">
            {result.total} {t(result.total === 1 ? "product" : "products")}
          </span>
        </div>

        {result.products.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] px-6 py-14 text-center">
            <p className="font-medium">{t("There are no products in this category yet.")}</p>
            <Link href="/categories" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]">
              {t("Browse other categories")}
            </Link>
          </div>
        )}

        {result.totalPages > 1 && (
          <nav aria-label={t("Category pages")} className="mt-8 flex items-center justify-between border-t border-[#FBCFE8]/70 pt-5">
            {result.page > 1 ? (
              <Link href={`/categories/${slug}?page=${result.page - 1}`} className="inline-flex items-center gap-2 rounded-full border border-[#FBCFE8] bg-[#FFFFFF] px-4 py-2 text-sm font-medium hover:border-[#EC4899]">
                <Icon name="arrow-right" size={16} className="rotate-180" /> {t("Previous")}
              </Link>
            ) : <span />}
            <p className="text-sm text-[#7C5A67]">{t("Page")} {result.page} {t("of")} {result.totalPages}</p>
            {result.page < result.totalPages ? (
              <Link href={`/categories/${slug}?page=${result.page + 1}`} className="inline-flex items-center gap-2 rounded-full border border-[#FBCFE8] bg-[#FFFFFF] px-4 py-2 text-sm font-medium hover:border-[#EC4899]">
                {t("Next")} <Icon name="arrow-right" size={16} />
              </Link>
            ) : <span />}
          </nav>
        )}
      </div>
    </main>
  );
}
