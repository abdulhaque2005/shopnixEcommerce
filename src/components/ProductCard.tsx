import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import WishlistButton from "@/components/WishlistButton";
import { getSalePrice, type CatalogProduct } from "@/lib/catalog";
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
    <article className="relative overflow-hidden rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-3 transition duration-200 hover:-translate-y-1 hover:border-[#b56576]/70 hover:shadow-xl hover:shadow-[#355070]/8">
      <Link href={`/products/${product.id}`} className="block">
        <div className="group relative aspect-[4/4.5] overflow-hidden rounded-xl bg-[#f1faee]">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
          />
          {product.discountPercentage > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-[#355070] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              {Math.round(product.discountPercentage)}% {t("off")}
            </span>
          )}
        </div>
        <div className="px-1 pb-1 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8f4b5b]">
            {product.brand || product.category.replaceAll("-", " ")}
          </p>
          <h2 className="mt-1 line-clamp-2 min-h-12 font-medium leading-6 text-[#355070]">
            {product.title}
          </h2>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#68778a]">
            <Icon name="star" size={14} className="text-[#b56576]" filled />
            <span>{product.rating.toFixed(1)}</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <Price amount={salePrice} className="font-semibold text-[#355070]" />
            {product.discountPercentage > 0 && (
              <span className="text-sm text-[#68778a] line-through">
                <Price amount={product.price} />
              </span>
            )}
          </div>
        </div>
      </Link>
      <WishlistButton
        productId={product.id}
        className="absolute right-5 top-5"
      />
    </article>
  );
}
