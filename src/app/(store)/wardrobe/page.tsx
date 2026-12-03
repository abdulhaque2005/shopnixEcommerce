import Link from "next/link";
import WardrobeExperience from "@/components/WardrobeExperience";
import { getProducts, type CatalogProduct } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const APPAREL_CATEGORIES = new Set([
  "mens-shirts",
  "womens-dresses",
  "tops",
  "mens-shoes",
  "womens-shoes",
  "womens-bags",
  "mens-watches",
  "womens-watches",
  "sunglasses",
]);

export default async function WardrobePage() {
  let products: CatalogProduct[] = [];
  let loadError = false;

  try {
    const result = await getProducts({ pageSize: 0, sort: "rating" });
    const apparel = result.products.filter((p) =>
      APPAREL_CATEGORIES.has(p.category.toLowerCase()),
    );
    products = (apparel.length >= 4 ? apparel : result.products).slice(0, 16);
  } catch (error) {
    console.error("Could not load wardrobe products:", error);
    loadError = true;
  }

  return (
    <main className="min-h-[75vh] flex-1 bg-[#FAF9F6] px-4 py-5 text-[#1C1917] sm:px-6 sm:py-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] sm:text-3xl">
              Interactive Wardrobe Rail
            </h1>
            <p className="text-xs text-[#78716C] sm:text-sm">
              Select a piece to inspect, rotate 360°, and choose your size
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex h-9 items-center rounded-full border border-[#E5E2DC] bg-white px-4 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917]"
          >
            All products
          </Link>
        </header>

        {loadError ? (
          <div
            role="alert"
            className="rounded-3xl border border-[#E5E2DC] bg-white p-10 text-center"
          >
            <h2 className="text-xl font-semibold text-[#1C1917]">
              Wardrobe is temporarily unavailable
            </h2>
            <p className="mt-2 text-sm text-[#78716C]">
              Please try again or browse the full product catalog.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse catalog
            </Link>
          </div>
        ) : (
          <WardrobeExperience products={products} />
        )}
      </div>
    </main>
  );
}
