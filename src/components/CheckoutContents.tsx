"use client";

import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import Price from "@/components/Price";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CheckoutContents() {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!hasHydrated) {
    return (
      <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-5 py-16 sm:px-6" aria-live="polite">
        <div className="mx-auto h-8 max-w-7xl animate-pulse rounded bg-[#e4a3b3]/35" />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 bg-[#f6e7e2] px-5 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#e4a3b3]/50 bg-[#fffaf8] px-6 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Checkout")}</p>
          <h1 className="mt-3 text-3xl font-semibold text-[#355070]">{t("Your bag is waiting for you")}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#68778a]">
            {t("Add a product to your bag before continuing.")}
          </p>
          <Link href="/products" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#b56576] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8f4b5b]">
            {t("Browse products")} <Icon name="arrow-right" size={17} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-5 py-10 text-[#355070] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link href="/cart" className="text-sm font-medium text-[#8f4b5b] hover:text-[#355070]">
            ← {t("Back to bag")}
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Almost yours")}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("Checkout")}</h1>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <section className="rounded-2xl border border-[#e4a3b3]/60 bg-[#fffaf8] p-5 sm:p-8">
            <div className="mb-7 rounded-xl border border-[#e4a3b3]/60 bg-[#f6e7e2]/55 p-4">
              <p className="text-sm font-semibold">{t("Checkout preview")}</p>
              <p className="mt-1 text-xs leading-5 text-[#68778a]">
                {t("You can review the design and enter shipping details. Sign-in, order submission, and delivery calculations will be connected in the backend phase.")}
              </p>
            </div>

            <form className="space-y-8">
              <fieldset className="space-y-4">
                <legend className="mb-4 text-lg font-semibold">{t("Shipping details")}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-medium text-[#68778a]">
                    {t("First name")}
                    <input autoComplete="given-name" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a]">
                    {t("Last name")}
                    <input autoComplete="family-name" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a] sm:col-span-2">
                    {t("Email address")}
                    <input type="email" autoComplete="email" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a] sm:col-span-2">
                    {t("Street address")}
                    <input autoComplete="street-address" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a]">
                    {t("City")}
                    <input autoComplete="address-level2" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a]">
                    {t("Postal code")}
                    <input autoComplete="postal-code" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                  <label className="text-xs font-medium text-[#68778a] sm:col-span-2">
                    {t("Phone number")}
                    <input type="tel" autoComplete="tel" required className="mt-1.5 h-11 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-3 text-sm text-[#355070] outline-none focus:border-[#b56576]" />
                  </label>
                </div>
              </fieldset>

              <fieldset className="border-t border-[#e4a3b3]/50 pt-6">
                <legend className="mb-4 text-lg font-semibold">{t("Payment")}</legend>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#b56576]/70 bg-[#f6e7e2]/40 p-4">
                  <input type="radio" name="payment" value="cash-on-delivery" defaultChecked className="mt-0.5 accent-[#b56576]" />
                  <span>
                    <span className="block text-sm font-semibold">{t("Cash on delivery")}</span>
                    <span className="mt-1 block text-xs text-[#68778a]">{t("Payment options will be finalized with order processing.")}</span>
                  </span>
                </label>
              </fieldset>

              <button type="button" disabled className="h-12 w-full cursor-not-allowed rounded-full bg-[#355070]/50 px-6 text-sm font-semibold text-white">
                {t("Place order — coming soon")}
              </button>
            </form>
          </section>

          <aside className="h-fit rounded-2xl border border-[#e4a3b3]/60 bg-[#fffaf8] p-5 sm:p-6">
            <h2 className="text-lg font-semibold">{t("Your order")}</h2>
            <ul className="mt-5 space-y-4">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f1faee]">
                    <Image src={item.image} alt={item.title} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-xs text-[#68778a]">{t("Qty")} {item.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold"><Price amount={item.price * item.quantity} /></p>
                </li>
              ))}
            </ul>
            <div className="my-5 border-t border-[#e4a3b3]/50" />
            <div className="flex justify-between text-sm text-[#68778a]">
              <span>{t("Subtotal")}</span>
              <span className="font-semibold text-[#355070]"><Price amount={subtotal} /></span>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#68778a]">{t("Shipping and taxes are not included in this preview.")}</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
