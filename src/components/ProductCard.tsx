import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import WishlistButton from "@/components/WishlistButton";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog-types";
import { translate, type Locale } from "@/lib/i18n";

export default function ProductCard({
  product,
  locale,
}: {
  product: CatalogProduct;
  locale: Locale;
}) {
  const salePrice = getSalePrice(product);
  const t = (text: string) => translate(locale, text);

  return (
    <article className="group relative h-full overflow-hidden rounded-3xl border border-[#FCE7F3] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#F9A8D4] hover:shadow-[0_18px_40px_-24px_rgba(190,24,93,0.38)]">
      <Link
        href={`/products/${product.id}`}
        className="flex h-full flex-col rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EC4899]"
      >
        <div className="relative mx-2 mt-2 aspect-square overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#FFF8FB] to-[#FFF1F6]">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
          {product.discountPercentage > 0 && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#EC4899] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white shadow-sm">
              {Math.round(product.discountPercentage)}% {t("off")}
            </span>
          )}
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/95 px-2 py-1 text-[11px] font-semibold text-[#3B1726] shadow-sm backdrop-blur">
            <span className="inline-flex" aria-label={`${product.rating.toFixed(1)} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Icon
                  key={star}
                  name="star"
                  size={11}
                  className={star <= Math.round(product.rating) ? "text-[#EC4899]" : "text-[#D8C3CB]"}
                  filled={star <= Math.round(product.rating)}
                />
              ))}
            </span>
            {product.rating.toFixed(1)}
            <span className="font-normal text-[#8F7780]">({product.numReviews})</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-2.5">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#BE185D]">
            {product.brand || product.category.replaceAll("-", " ")}
          </p>
          <h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#3B1726] transition-colors group-hover:text-[#BE185D]">
            {product.title}
          </h2>
          <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <Price amount={salePrice} className="text-base font-bold text-[#1C1917]" />
              {product.discountPercentage > 0 && (
                <span className="text-xs text-[#8F7780] line-through decoration-[#B99AA5]">
                  <Price amount={product.price} />
                </span>
              )}
            </div>
            <span className="rounded-full bg-[#FFF1F6] px-2.5 py-1 text-[11px] font-semibold text-[#BE185D] transition group-hover:bg-[#EC4899] group-hover:text-white">
              View
            </span>
          </div>
        </div>
      </Link>
      <WishlistButton
        productId={product.id}
        className="absolute right-5 top-5 border-white/80 bg-white/95 shadow-md backdrop-blur transition-transform hover:scale-105"
      />
    </article>
  );
}
