import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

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
      <main className="min-h-[65vh] flex-1 bg-[#f6e7e2] px-5 py-14 sm:px-6">
        <p role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#e4a3b3]/60 bg-[#fffaf8] p-8 text-center text-[#68778a]">
          {t("The technology collection is temporarily unavailable.")}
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
          <Link href="/categories" className="hover:text-[#b56576]">{t("Categories")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-[#8f4b5b]">{t("Technology")}</span>
        </nav>
        <div className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Explore more")}</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Technology")}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#68778a]">{t("Useful everyday tech and considered essentials.")}</p>
        </div>
        <div className="mb-7 flex flex-wrap gap-2">
          {technologyCategories.map((category) => (
            <Link key={category.slug} href={`/categories/${category.slug}`} className="rounded-full border border-[#e4a3b3]/70 bg-[#fffaf8] px-4 py-2 text-xs font-medium text-[#68778a] transition hover:border-[#b56576] hover:text-[#8f4b5b]">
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
