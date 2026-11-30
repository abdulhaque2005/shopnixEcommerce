"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { useLocaleSettings } from "@/components/LocaleProvider";
import StoreHydration from "@/components/StoreHydration";
import { LOCALES, isLocale, translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";

const navLinks = [
  { href: "/", label: "Home", hideOnMobile: false },
  { href: "/products", label: "Shop", hideOnMobile: false },
  { href: "/categories", label: "Categories", hideOnMobile: false },
  { href: "/contact", label: "Contact", hideOnMobile: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const { locale, setLocale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const count = useCartStore((state) =>
    state.hasHydrated
      ? state.items.reduce((total, item) => total + item.quantity, 0)
      : 0,
  );

  return (
    <nav className="sticky top-0 z-50 border-b border-[#e4a3b3]/55 bg-[#fffaf8]/95 backdrop-blur-md">
      <StoreHydration />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-5 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#b56576] text-xs font-bold tracking-widest text-white">
            S
          </span>
          <span className="text-sm font-bold tracking-[0.12em] text-[#355070] sm:text-base">
            SHOPNIX
          </span>
        </Link>

        <div className="flex min-w-0 items-center gap-0.5 sm:gap-2">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap rounded-lg px-1.5 py-2 text-[11px] font-medium transition-all duration-200 sm:px-3 sm:text-sm ${link.hideOnMobile ? "hidden sm:inline-flex" : ""} ${isActive
                    ? "bg-[#f6e7e2] text-[#8f4b5b]"
                    : "text-[#68778a] hover:bg-[#f6e7e2] hover:text-[#355070]"
                  }`}
              >
                {t(link.label)}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-[#b56576]" />
                )}
              </Link>
            );
          })}
          <label className="sr-only" htmlFor="language-select">{t("Language")}</label>
          <select
            id="language-select"
            aria-label={t("Language")}
            value={locale}
            onChange={(event) => {
              if (isLocale(event.target.value)) setLocale(event.target.value);
            }}
            className="h-8 w-[72px] shrink-0 rounded-full border border-[#e4a3b3]/80 bg-[#fffaf8] px-1.5 text-[10px] font-medium text-[#355070] outline-none focus:border-[#b56576] sm:h-9 sm:w-auto sm:max-w-[112px] sm:px-2.5 sm:text-xs"
          >
            {Object.entries(LOCALES).map(([code, details]) => (
              <option key={code} value={code}>{details.name}</option>
            ))}
          </select>
          <Link
            href="/wishlist"
            aria-label={t("Wishlist")}
            className="hidden h-9 w-9 shrink-0 place-items-center rounded-full text-[#68778a] transition hover:bg-[#f6e7e2] hover:text-[#8f4b5b] sm:grid"
          >
            <Icon name="heart" size={18} />
          </Link>
          <Link
            href="/cart"
            aria-label={`${t("Shopping bag")}${count > 0 ? `, ${count} ${t("items")}` : ""}`}
            className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-[#f6e7e2] ${pathname.startsWith("/cart") ? "text-[#8f4b5b]" : "text-[#355070]"}`}
          >
            <Icon name="bag" size={19} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#b56576] px-1 text-[10px] font-semibold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          <Link
            href="/login"
            className="hidden shrink-0 rounded-full border border-[#e4a3b3] px-3.5 py-2 text-xs font-semibold text-[#355070] transition hover:bg-[#f6e7e2] sm:inline-flex"
          >
            {t("Sign in")}
          </Link>
        </div>
      </div>
    </nav>
  );
}
