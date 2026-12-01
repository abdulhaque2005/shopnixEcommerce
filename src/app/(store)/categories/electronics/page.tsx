import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

const technologyCategories = [
  { slug: "smartphones", label: "Smartphones" },
  { slug: "laptops", label: "Laptops" },
  { slug: "tablets", label: "Tablets" },
  { slug: "mobile-accessories", label: "Accessories" },
];

async function loadElectronics() {
  try {
    const result = await getProducts({ pageSize: 0, sort: "rating" });
    const products = result.products.filter((product) =>
      technologyCategories.some((category) => category.slug === product.category),
    );
    return { ok: true as const, products };
  } catch (error) {
    console.error("Could not load technology products:", error);
    return { ok: false as const };
  }
}

export default async function ElectronicsPage() {
  const [locale, data] = await Promise.all([getRequestLocale(), loadElectronics()]);
  const t = (text: string) => translate(locale, text);

  if (!data.ok) {
    return (
      <main className="min-h-[65vh] flex-1 bg-[#FFF1F6] px-5 py-14 sm:px-6">
        <p role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] p-8 text-center text-[#7C5A67]">
          {t("The technology collection is temporarily unavailable.")}
        </p>
      </main>
    );
  }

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
        <div className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Explore more")}</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Technology")}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#7C5A67]">{t("Useful everyday tech and considered essentials.")}</p>
        </div>
        <div className="mb-7 flex flex-wrap gap-2">
          {technologyCategories.map((category) => (
            <Link key={category.slug} href={`/categories/${category.slug}`} className="rounded-full border border-[#FBCFE8]/70 bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#7C5A67] transition hover:border-[#EC4899] hover:text-[#BE185D]">
              {t(category.label)}
            </Link>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.products.slice(0, 12).map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </div>
    </main>
  );
}
