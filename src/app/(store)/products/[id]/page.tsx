import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import ProductDetailStudio from "@/components/ProductDetailStudio";
import ProductReviewForm from "@/components/ProductReviewForm";
import {
  getProductById,
  getProducts,
  type CatalogProduct,
} from "@/lib/catalog";
import { isWardrobeProduct } from "@/lib/catalog-types";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";
import { getReviewEligibility } from "@/lib/services/review.service";

export const dynamic = "force-dynamic";

function ProductRating({ rating, numReviews }: { rating: number; numReviews: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-[#7C5A67]">
      <span className="inline-flex" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name="star"
            size={15}
            className={star <= Math.round(rating) ? "text-[#EC4899]" : "text-[#D8C3CB]"}
            filled={star <= Math.round(rating)}
          />
        ))}
      </span>
      <span className="font-semibold text-[#3B1726]">{rating.toFixed(1)}</span>
      <span>{numReviews} {numReviews === 1 ? "review" : "reviews"}</span>
    </span>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, locale] = await Promise.all([params, getRequestLocale()]);
  const t = (text: string) => translate(locale, text);
  let product: CatalogProduct | null;

  try {
    product = await getProductById(id);
  } catch (error) {
    console.error(`Could not load product ${id}:`, error);
    return (
      <main className="min-h-[65vh] flex-1 bg-[#FFF1F6] px-5 py-14 sm:px-6">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#FBCFE8]/60 bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#3B1726]">{t("This product is temporarily unavailable")}</h1>
          <p className="mt-2 text-sm text-[#7C5A67]">{t("Please try again or explore all products.")}</p>
          <Link href="/products" className="mt-5 inline-flex rounded-full bg-[#EC4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]">
            {t("Back to products")}
          </Link>
        </div>
      </main>
    );
  }

  if (!product) notFound();

  let relatedProducts: CatalogProduct[] = [];
  try {
    const related = await getProducts({
      category: product.category,
      pageSize: 5,
      sort: "rating",
    });
    relatedProducts = related.products.filter((item) => item.id !== product.id).slice(0, 4);
  } catch (error) {
    console.error(`Could not load products related to ${product.id}:`, error);
  }

  const reviews = product.reviews ?? [];
  const session = await auth();
  let reviewEligibility:
    | "eligible"
    | "not-delivered"
    | "already-reviewed"
    | "unavailable"
    | null = null;
  if (session?.user) {
    try {
      reviewEligibility = await getReviewEligibility(
        product.id.toString(),
        session.user.id,
      );
    } catch (error) {
      console.error(`Could not check review eligibility for product ${product.id}:`, error);
      reviewEligibility = "unavailable";
    }
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FAF9F6] px-4 py-8 text-[#1C1917] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
            <Link href="/" className="hover:text-[#1C1917]">{t("Home")}</Link>
            <span aria-hidden="true" className="text-[#A8A29E]">→</span>
            <Link href="/categories" className="hover:text-[#1C1917]">{t("Categories")}</Link>
            <span aria-hidden="true" className="text-[#A8A29E]">→</span>
            <Link href={`/categories/${product.category}`} className="capitalize hover:text-[#1C1917]">
              {product.category.replaceAll("-", " ")}
            </Link>
            <span aria-hidden="true" className="text-[#A8A29E]">→</span>
            <span aria-current="page" className="max-w-[200px] truncate font-medium text-[#1C1917]">{product.title}</span>
          </nav>

          {isWardrobeProduct(product) && (
            <Link
              href="/wardrobe"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white px-4 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917]"
            >
              Open Wardrobe Rail
            </Link>
          )}
        </div>

        <ProductDetailStudio product={product} />

        <section className="mt-14 border-t border-[#FBCFE8]/60 pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("A little reassurance")}</p>
              <h2 className="text-2xl font-semibold">{t("Notes from the community")}</h2>
            </div>
            <ProductRating rating={product.rating} numReviews={product.numReviews} />
          </div>
          {reviews.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.slice(0, 4).map((review, index) => (
                <article key={`${review.reviewerName}-${index}`} className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#3B1726]">{review.reviewerName}</p>
                      {review.verifiedPurchase && <p className="mt-1 text-[11px] font-medium text-[#BE185D]">Verified purchase</p>}
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm text-[#BE185D]">
                      <Icon name="star" size={14} filled /> {review.rating}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#7C5A67]">{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-5 text-sm text-[#7C5A67]">
              {t("Be the first to share a note about this product.")}
            </p>
          )}
          <ProductReviewForm
            productId={product.id.toString()}
            eligibility={reviewEligibility}
          />
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-[#FBCFE8]/60 pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("You may also like")}</p>
                <h2 className="text-2xl font-semibold">{t("More lovely finds")}</h2>
              </div>
              <Link href={`/categories/${product.category}`} className="text-sm font-semibold text-[#BE185D] hover:text-[#3B1726]">
                {t("View category")}
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => <ProductCard key={item.id} product={item} locale={locale} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
