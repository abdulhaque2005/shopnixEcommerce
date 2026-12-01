import Link from "next/link";
import { translate, type Locale } from "@/lib/i18n";
import BrandLogo from "@/components/BrandLogo";

export default function StoreFooter({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);

  return (
    <footer className="border-t border-[#FCE7F3] bg-[#FFFFFF] px-5 py-8 text-[#7C5A67] sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/products" className="transition hover:text-[#BE185D]">{t("Shop")}</Link>
          <Link href="/categories" className="transition hover:text-[#BE185D]">{t("Categories")}</Link>
          <Link href="/about" className="transition hover:text-[#BE185D]">{t("About")}</Link>
          <Link href="/contact" className="transition hover:text-[#BE185D]">{t("Contact")}</Link>
          <Link href="/terms" className="transition hover:text-[#BE185D]">{t("Terms")}</Link>
        </nav>
        <p className="text-xs">© {new Date().getFullYear()} Shopnix. {t("All rights reserved.")}</p>
      </div>
      <div className="mx-auto mt-5 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-[#FBCFE8]/40 pt-4 text-[11px]">
        <p>{t("Prices are converted to Indian rupees using a daily reference exchange rate.")}</p>
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:text-[#BE185D]"
        >
          Exchange rates by ExchangeRate-API
        </a>
      </div>
    </footer>
  );
}
