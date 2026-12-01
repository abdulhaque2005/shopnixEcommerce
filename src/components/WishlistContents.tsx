"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Price from "@/components/Price";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog-types";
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
    <main className="min-h-[65vh] flex-1 bg-[#FFF1F6] px-5 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Kept close")}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#3B1726]">{t("Your wishlist")}</h1>
        {error ? (
          <p role="alert" className="mt-8 rounded-2xl border border-[#FBCFE8] bg-[#FFFFFF] p-5 text-sm text-[#BE185D]">{t(error)}</p>
        ) : products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] px-6 py-14 text-center">
            <p className="font-medium text-[#3B1726]">{t("Your wishlist is ready for something lovely.")}</p>
            <Link href="/products" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE185D]">
              {t("Browse products")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article key={product.id} className="overflow-hidden rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-3">
                <Link href={`/products/${product.id}`} className="block">
                  <div className="relative aspect-[4/4.5] overflow-hidden rounded-xl bg-[#FFF1F6]">
                    <Image src={product.thumbnail} alt={product.title} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                  </div>
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#BE185D]">{product.brand}</p>
                  <h2 className="mt-1 font-medium text-[#3B1726]">{product.title}</h2>
                  <p className="mt-2 font-semibold text-[#3B1726]"><Price amount={getSalePrice(product)} /></p>
                </Link>
                <button type="button" onClick={() => removeItem(product.id)} className="mt-4 text-xs font-medium text-[#7C5A67] underline decoration-[#FBCFE8] underline-offset-4 hover:text-[#BE185D]">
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
