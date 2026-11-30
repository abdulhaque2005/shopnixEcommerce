import Link from "next/link";
import { translate, type Locale } from "@/lib/i18n";

export default function StoreFooter({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);

  return (
    <footer className="border-t border-[#e4a3b3]/60 bg-[#fffaf8] px-5 py-8 text-[#68778a] sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 text-[#355070]">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#b56576] text-xs font-bold tracking-widest text-white">S</span>
          <span className="font-semibold tracking-tight">SHOPNIX</span>
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/products" className="transition hover:text-[#8f4b5b]">{t("Shop")}</Link>
          <Link href="/categories" className="transition hover:text-[#8f4b5b]">{t("Categories")}</Link>
          <Link href="/about" className="transition hover:text-[#8f4b5b]">{t("About")}</Link>
          <Link href="/contact" className="transition hover:text-[#8f4b5b]">{t("Contact")}</Link>
          <Link href="/terms" className="transition hover:text-[#8f4b5b]">{t("Terms")}</Link>
        </nav>
        <p className="text-xs">© {new Date().getFullYear()} Shopnix. {t("All rights reserved.")}</p>
      </div>
      <div className="mx-auto mt-5 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-[#e4a3b3]/40 pt-4 text-[11px]">
        <p>{t("Prices are converted to Indian rupees using a daily reference exchange rate.")}</p>
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:text-[#8f4b5b]"
        >
          Exchange rates by ExchangeRate-API
        </a>
      </div>
    </footer>
  );
}
