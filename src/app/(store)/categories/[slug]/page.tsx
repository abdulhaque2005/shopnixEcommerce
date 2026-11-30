import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { getProductCategories, getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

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
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-4 py-9 text-[#355070] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-xs text-[#68778a]">
          <Link href="/" className="hover:text-[#b56576]">{t("Home")}</Link>
          <span aria-hidden="true">/</span>
          <Link href="/categories" className="hover:text-[#b56576]">{t("Categories")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-[#8f4b5b]">{category.name}</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Department")}</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{category.name}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#68778a]">
              {t("Browse products across this department, with more essentials to discover.")}
            </p>
          </div>
          <span className="rounded-full border border-[#e4a3b3]/70 bg-[#fffaf8] px-4 py-2 text-sm text-[#68778a]">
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
          <div className="rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] px-6 py-14 text-center">
            <p className="font-medium">{t("There are no products in this category yet.")}</p>
            <Link href="/categories" className="mt-5 inline-flex rounded-full bg-[#b56576] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8f4b5b]">
              {t("Browse other categories")}
            </Link>
          </div>
        )}

        {result.totalPages > 1 && (
          <nav aria-label={t("Category pages")} className="mt-8 flex items-center justify-between border-t border-[#e4a3b3]/70 pt-5">
            {result.page > 1 ? (
              <Link href={`/categories/${slug}?page=${result.page - 1}`} className="inline-flex items-center gap-2 rounded-full border border-[#e4a3b3] bg-[#fffaf8] px-4 py-2 text-sm font-medium hover:border-[#b56576]">
                <Icon name="arrow-right" size={16} className="rotate-180" /> {t("Previous")}
              </Link>
            ) : <span />}
            <p className="text-sm text-[#68778a]">{t("Page")} {result.page} {t("of")} {result.totalPages}</p>
            {result.page < result.totalPages ? (
              <Link href={`/categories/${slug}?page=${result.page + 1}`} className="inline-flex items-center gap-2 rounded-full border border-[#e4a3b3] bg-[#fffaf8] px-4 py-2 text-sm font-medium hover:border-[#b56576]">
                {t("Next")} <Icon name="arrow-right" size={16} />
              </Link>
            ) : <span />}
          </nav>
        )}
      </div>
    </main>
  );
}
