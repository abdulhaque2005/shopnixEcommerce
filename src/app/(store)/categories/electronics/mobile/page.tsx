import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

async function loadPhones() {
  try {
    const result = await getProducts({
      category: "smartphones",
      pageSize: 12,
      sort: "rating",
    });
    return { ok: true as const, result };
  } catch (error) {
    console.error("Could not load smartphone products:", error);
    return { ok: false as const };
  }
}

export default async function MobilePage() {
  const [locale, data] = await Promise.all([getRequestLocale(), loadPhones()]);
  const t = (text: string) => translate(locale, text);

  if (!data.ok) {
    return (
      <main className="min-h-[65vh] flex-1 bg-[#f6e7e2] px-5 py-14 sm:px-6">
        <p role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#e4a3b3]/60 bg-[#fffaf8] p-8 text-center text-[#68778a]">
          {t("Smartphone products are temporarily unavailable.")}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-4 py-9 text-[#355070] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <nav aria-label={t("Breadcrumb")} className="mb-7 flex items-center gap-2 text-xs text-[#68778a]">
          <Link href="/" className="hover:text-[#b56576]">{t("Home")}</Link>
          <span aria-hidden="true">/</span>
          <Link href="/categories/electronics" className="hover:text-[#b56576]">{t("Technology")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-[#8f4b5b]">{t("Smartphones")}</span>
        </nav>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Technology")}</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Smartphones")}</h1>
            <p className="mt-3 text-sm text-[#68778a]">{t("Explore the latest in everyday mobile technology.")}</p>
          </div>
          <span className="text-sm text-[#68778a]">{data.result.total} {t("products")}</span>
        </div>
        {data.result.products.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.result.products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-6 text-sm text-[#68778a]">
            {t("No smartphone products are available right now.")}
          </p>
        )}
      </div>
    </main>
  );
}
