import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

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
      <main className="min-h-[65vh] flex-1 bg-[#FFF1F6] px-5 py-14 sm:px-6">
        <p role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] p-8 text-center text-[#7C5A67]">
          {t("Smartphone products are temporarily unavailable.")}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF8FB] px-4 py-9 text-[#3B1726] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/categories/electronics"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#7C5A67] transition hover:text-[#BE185D]"
        >
          <Icon name="arrow-right" size={16} className="rotate-180" />
          {t("Back to technology")}
        </Link>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Technology")}</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Smartphones")}</h1>
            <p className="mt-3 text-sm text-[#7C5A67]">{t("Explore the latest in everyday mobile technology.")}</p>
          </div>
          <span className="text-sm text-[#7C5A67]">{data.result.total} {t("products")}</span>
        </div>
        {data.result.products.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.result.products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-6 text-sm text-[#7C5A67]">
            {t("No smartphone products are available right now.")}
          </p>
        )}
      </div>
    </main>
  );
}
