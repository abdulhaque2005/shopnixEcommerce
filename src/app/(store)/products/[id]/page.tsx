import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import ProductPurchaseControls from "@/components/ProductPurchaseControls";
import WishlistButton from "@/components/WishlistButton";
import {
  getProductById,
  getProducts,
  getSalePrice,
  type CatalogProduct,
} from "@/lib/catalog";
import { translate, type Locale } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

type Review = {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
};

function ProductRating({ rating, locale }: { rating: number; locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-[#68778a]">
      <Icon name="star" size={16} filled className="text-[#b56576]" />
      <span className="font-semibold text-[#355070]">{rating.toFixed(1)}</span>
      <span>{translate(locale, "customer rating")}</span>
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
  let product: (CatalogProduct & { reviews?: Review[] }) | null;

  try {
    product = await getProductById(id);
  } catch (error) {
    console.error(`Could not load product ${id}:`, error);
    return (
      <main className="min-h-[65vh] flex-1 bg-[#f6e7e2] px-5 py-14 sm:px-6">
        <div role="alert" className="mx-auto max-w-2xl rounded-2xl border border-[#e4a3b3]/60 bg-[#fffaf8] p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#355070]">{t("This product is temporarily unavailable")}</h1>
          <p className="mt-2 text-sm text-[#68778a]">{t("Please try again or explore all products.")}</p>
          <Link href="/products" className="mt-5 inline-flex rounded-full bg-[#b56576] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8f4b5b]">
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

  const salePrice = getSalePrice(product);
  const reviews = product.reviews ?? [];

  return (
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-4 py-8 text-[#355070] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs text-[#68778a]">
          <Link href="/" className="hover:text-[#b56576]">{t("Home")}</Link>
          <span aria-hidden="true">/</span>
          <Link href="/categories" className="hover:text-[#b56576]">{t("Categories")}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/categories/${product.category}`} className="capitalize hover:text-[#b56576]">
            {product.category.replaceAll("-", " ")}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="max-w-[200px] truncate font-medium text-[#8f4b5b]">{product.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <ProductGallery product={product} />

          <section className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8f4b5b]">
              {product.brand || product.category.replaceAll("-", " ")}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <ProductRating rating={product.rating} locale={locale} />
              <span className={`text-xs font-medium ${product.stock > 0 ? "text-[#527b5f]" : "text-[#8f4b5b]"}`}>
                {product.stock > 0 ? `${product.stock} ${t("in stock")}` : t("Out of stock")}
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <Price amount={salePrice} className="text-2xl font-semibold text-[#355070]" />
              {product.discountPercentage > 0 && (
                <>
                  <Price amount={product.price} className="text-base text-[#68778a] line-through" />
                  <span className="rounded-full bg-[#f1faee] px-3 py-1 text-xs font-semibold text-[#527b5f]">
                    {t("Save")} {Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[#68778a]">{product.description}</p>

            <div className="mt-6 rounded-xl border border-[#e4a3b3]/50 bg-[#fffaf8] px-4 py-3 text-xs leading-5 text-[#68778a]">
              {product.availabilityStatus}. {t("Thoughtful delivery details are shown at checkout.")}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-3">
              <ProductPurchaseControls product={product} />
              <WishlistButton productId={product.id} className="h-12 w-12" />
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[#e4a3b3]/60 pt-6 text-xs text-[#68778a]">
              <div>
                <p className="font-semibold text-[#355070]">{t("Easy returns")}</p>
                <p className="mt-1">{product.returnPolicy}</p>
              </div>
              <div>
                <p className="font-semibold text-[#355070]">{t("Delivery")}</p>
                <p className="mt-1">{product.shippingInformation}</p>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-14 border-t border-[#e4a3b3]/60 pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("A little reassurance")}</p>
              <h2 className="text-2xl font-semibold">{t("Notes from the community")}</h2>
            </div>
            <ProductRating rating={product.rating} locale={locale} />
          </div>
          {reviews.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.slice(0, 4).map((review, index) => (
                <article key={`${review.reviewerName}-${index}`} className="rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-[#355070]">{review.reviewerName}</p>
                    <span className="inline-flex items-center gap-1 text-sm text-[#8f4b5b]">
                      <Icon name="star" size={14} filled /> {review.rating}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#68778a]">{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-5 text-sm text-[#68778a]">
              {t("Be the first to share a note about this product.")}
            </p>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-[#e4a3b3]/60 pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("You may also like")}</p>
                <h2 className="text-2xl font-semibold">{t("More lovely finds")}</h2>
              </div>
              <Link href={`/categories/${product.category}`} className="text-sm font-semibold text-[#8f4b5b] hover:text-[#355070]">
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
