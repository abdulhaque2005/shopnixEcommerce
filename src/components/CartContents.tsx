"use client";

import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";
import { useSession } from "next-auth/react";

export default function CartContents() {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { data: session, status } = useSession();
  const authHydrated = status !== "loading";

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6" aria-live="polite">
        <div className="h-8 w-48 animate-pulse rounded bg-[#FBCFE8]/35" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 bg-[#FFF1F6] px-5 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#FBCFE8]/50 bg-[#FFFFFF] px-6 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Your bag")}</p>
          <h1 className="mt-3 text-3xl font-semibold text-[#3B1726]">{t("Nothing in your bag yet")}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#7C5A67]">
            {t("When you find something you love, add it here and it will be waiting for you.")}
          </p>
          <Link
            href="/products"
            className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#BE185D] to-[#EC4899] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#EC4899]/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            {t("Browse products")} <Icon name="arrow-right" size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#FFF1F6] px-5 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Your edit")}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#3B1726]">{t("Shopping bag")}</h1>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-sm font-medium text-[#7C5A67] underline decoration-[#FBCFE8] underline-offset-4 transition hover:text-[#BE185D]"
          >
            {t("Clear bag")}
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <section aria-label={t("Items in your shopping bag")} className="space-y-3">
            {items.map((item) => (
              <article
                key={`${item.productId}-${item.variant ?? ""}`}
                className="grid grid-cols-[88px_1fr] gap-4 rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-3 sm:grid-cols-[112px_1fr_auto]"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative aspect-square overflow-hidden rounded-xl bg-[#FFF1F6]"
                >
                  <Image src={item.image} alt={item.title} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-col justify-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#BE185D]">{item.brand}</p>
                  <Link href={`/products/${item.productId}`} className="mt-1 line-clamp-2 font-medium text-[#3B1726] hover:text-[#BE185D]">
                    {item.title}
                  </Link>
                  {item.variant && (
                    <p className="mt-0.5 text-xs text-[#7C5A67]">{item.variant}</p>
                  )}
                  <p className="mt-2 font-semibold text-[#3B1726]"><Price amount={item.price} /></p>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-[#FBCFE8]/40 pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
                  <div className="flex h-9 items-center rounded-full border border-[#FBCFE8]">
                    <button
                      type="button"
                      aria-label={`${t("Decrease quantity")} ${item.title}`}
                      disabled={item.quantity <= 1}
                      onClick={() => setQuantity(item.productId, item.quantity - 1, item.variant ?? "")}
                      className="grid h-9 w-8 place-items-center text-[#3B1726] disabled:opacity-40"
                    >
                      <Icon name="minus" size={14} />
                    </button>
                    <span className="w-6 text-center text-xs">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`${t("Increase quantity")} ${item.title}`}
                      disabled={item.quantity >= item.stock}
                      onClick={() => setQuantity(item.productId, item.quantity + 1, item.variant ?? "")}
                      className="grid h-9 w-8 place-items-center text-[#3B1726] disabled:opacity-40"
                    >
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant ?? "")}
                    className="mt-0 text-xs font-medium text-[#7C5A67] underline decoration-[#FBCFE8] underline-offset-4 hover:text-[#BE185D] sm:mt-3"
                  >
                    {t("Remove")}
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-6">
            <h2 className="text-lg font-semibold text-[#3B1726]">{t("Order summary")}</h2>
            <div className="mt-5 flex justify-between text-sm text-[#7C5A67]">
              <span>{t("Subtotal")} ({items.reduce((count, item) => count + item.quantity, 0)} {t("items")})</span>
              <span className="font-medium text-[#3B1726]"><Price amount={subtotal} /></span>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#7C5A67]">{t("Shipping and taxes are calculated at checkout.")}</p>
            <div className="my-5 border-t border-[#FBCFE8]/50" />
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#3B1726]">{t("Subtotal")}</span>
              <span className="text-lg font-semibold text-[#3B1726]"><Price amount={subtotal} /></span>
            </div>
            <Link
              href={authHydrated && session?.user ? "/checkout" : "/login?redirect=/checkout"}
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#BE185D] to-[#EC4899] px-6 text-sm font-semibold text-white shadow-md shadow-[#EC4899]/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
            >
              {t("Continue to checkout")}
            </Link>
            <Link href="/products" className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-[#BE185D] hover:text-[#3B1726]">
              <Icon name="arrow-right" size={16} className="rotate-180" />
              {t("Continue shopping")}
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
