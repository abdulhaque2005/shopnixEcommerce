"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Price from "@/components/Price";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

type ProductResponse = CatalogProduct;

export default function WishlistContents() {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const productIds = useWishlistStore((state) => state.productIds);
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasHydrated) return;

    let active = true;
    async function loadProducts() {
      if (productIds.length === 0) {
        setProducts([]);
        setError("");
        return;
      }

      setLoading(true);
      setError("");
      try {
        const responses = await Promise.all(
          productIds.map((id) => fetch(`https://dummyjson.com/products/${id}`)),
        );
        const failedResponse = responses.find((response) => !response.ok);
        if (failedResponse) {
          throw new Error(`The product service responded with status ${failedResponse.status}.`);
        }

        const data = (await Promise.all(
          responses.map((response) => response.json()),
        )) as ProductResponse[];
        if (active) setProducts(data);
      } catch (loadError) {
        console.error("Could not load wishlist products:", loadError);
        if (active) setError("We couldn’t load your saved products. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      active = false;
    };
  }, [hasHydrated, productIds]);

  if (!hasHydrated || loading) {
    return     <main className="mx-auto min-h-[50vh] max-w-7xl px-5 py-16 sm:px-6" aria-live="polite">{t("Loading saved products…")}</main>;
  }

  return (
    <main className="min-h-[65vh] flex-1 bg-[#f6e7e2] px-5 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Kept close")}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#355070]">{t("Your wishlist")}</h1>
        {error ? (
          <p role="alert" className="mt-8 rounded-2xl border border-[#e4a3b3] bg-[#fffaf8] p-5 text-sm text-[#8f4b5b]">{t(error)}</p>
        ) : products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] px-6 py-14 text-center">
            <p className="font-medium text-[#355070]">{t("Your wishlist is ready for something lovely.")}</p>
            <Link href="/products" className="mt-5 inline-flex rounded-full bg-[#b56576] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8f4b5b]">
              {t("Browse products")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article key={product.id} className="overflow-hidden rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-3">
                <Link href={`/products/${product.id}`} className="block">
                  <div className="relative aspect-[4/4.5] overflow-hidden rounded-xl bg-[#f1faee]">
                    <Image src={product.thumbnail} alt={product.title} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                  </div>
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8f4b5b]">{product.brand}</p>
                  <h2 className="mt-1 font-medium text-[#355070]">{product.title}</h2>
                  <p className="mt-2 font-semibold text-[#355070]"><Price amount={getSalePrice(product)} /></p>
                </Link>
                <button type="button" onClick={() => removeItem(product.id)} className="mt-4 text-xs font-medium text-[#68778a] underline decoration-[#e4a3b3] underline-offset-4 hover:text-[#8f4b5b]">
                  {t("Remove from wishlist")}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
