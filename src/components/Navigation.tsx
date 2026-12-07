"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { useLocaleSettings } from "@/components/LocaleProvider";
import StoreHydration from "@/components/StoreHydration";
import BagAddedModal from "@/components/BagAddedModal";
import { translate } from "@/lib/i18n";
import { useCartStore } from "@/lib/stores/cart.store";
import BrandLogo from "@/components/BrandLogo";
import { signOut, useSession } from "next-auth/react";

const navLinks = [
  { href: "/", label: "Home", hideOnMobile: false },
  { href: "/products", label: "Shop", hideOnMobile: false },
  { href: "/wardrobe", label: "Wardrobe", hideOnMobile: false },
  { href: "/categories", label: "Categories", hideOnMobile: false },
  { href: "/contact", label: "Contact", hideOnMobile: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const count = useCartStore((state) =>
    state.hasHydrated
      ? state.items.reduce((total, item) => total + item.quantity, 0)
      : 0,
  );
  const { data: session, status } = useSession();

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-[#FCE7F3]/90 bg-[#FFFFFF]/95 backdrop-blur-md">
      <StoreHydration />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-5 sm:px-6">
        <BrandLogo className="transition-opacity hover:opacity-80" />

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
                  ? "bg-[#FFF1F6] text-[#BE185D]"
                  : "text-[#7C5A67] hover:bg-[#FFF1F6] hover:text-[#3B1726]"
                  }`}
              >
                {t(link.label)}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-[#EC4899]" />
                )}
              </Link>
            );
          })}
          <Link
            href="/wishlist"
            aria-label={t("Wishlist")}
            className="hidden h-9 w-9 shrink-0 place-items-center rounded-full text-[#7C5A67] transition hover:bg-[#FFF1F6] hover:text-[#BE185D] sm:grid"
          >
            <Icon name="heart" size={18} />
          </Link>
          <Link
            href="/cart"
            aria-label={`${t("Shopping bag")}${count > 0 ? `, ${count} ${t("items")}` : ""}`}
            aria-current={pathname.startsWith("/cart") ? "page" : undefined}
            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] focus-visible:ring-offset-2 ${pathname.startsWith("/cart") ? "border-[#FBCFE8] bg-[#FFF1F6] text-[#BE185D]" : "border-transparent bg-white text-[#3B1726] hover:border-[#FCE7F3] hover:bg-[#FFF8FB]"}`}
          >
            <span className="relative grid h-6 w-6 place-items-center">
              <Icon name="bag" size={19} />
              {count > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#EC4899] px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </span>
            <span className="hidden text-xs font-semibold lg:inline">{t("Bag")}</span>
          </Link>
          {status === "authenticated" && session?.user ? (
            <details className="relative shrink-0">
              <summary
                title={t("Profile")}
                className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#FCE7F3] text-[#BE185D] transition hover:bg-[#FFF1F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] sm:w-auto sm:gap-2 sm:px-3"
              >
                <Icon name="user" size={18} />
                <span className="sr-only sm:not-sr-only sm:text-xs sm:font-semibold">
                  {t("Profile")}
                </span>
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-[#FCE7F3] bg-white p-2 shadow-xl shadow-[#3B1726]/10">
                <div className="border-b border-[#FCE7F3] px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-[#3B1726]">
                    {session.user.name || t("Your profile")}
                  </p>
                  {session.user.email && (
                    <p className="mt-0.5 truncate text-xs text-[#7C5A67]">
                      {session.user.email}
                    </p>
                  )}
                </div>
                <Link
                  href="/dashboard"
                  onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                  }}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[#3B1726] transition hover:bg-[#FFF1F6] hover:text-[#BE185D]"
                >
                  <Icon name="user" size={16} />
                  Profile &amp; order history
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={(event) => {
                      event.currentTarget.closest("details")?.removeAttribute("open");
                    }}
                    className="flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-[#3B1726] transition hover:bg-[#FFF1F6] hover:text-[#BE185D]"
                  >
                    Admin dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut({ callbackUrl: "/" })}
                  className="mt-1 w-full rounded-xl border-t border-[#FCE7F3] px-3 py-2.5 text-left text-sm font-semibold text-[#BE185D] transition hover:bg-[#FFF1F6]"
                >
                  Sign out
                </button>
              </div>
            </details>
          ) : (
            <Link
              href="/login"
              aria-label={t("Sign in")}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FBCFE8] text-[#3B1726] transition hover:bg-[#FFF1F6] sm:w-auto sm:gap-2 sm:px-3"
            >
              <Icon name="user" size={18} />
              <span className="sr-only sm:not-sr-only sm:text-xs sm:font-semibold">
                {t("Sign in")}
              </span>
            </Link>
          )}
        </div>
      </div>
    </nav>
    <BagAddedModal />
    </>
  );
}
