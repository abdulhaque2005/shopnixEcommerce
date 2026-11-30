import Link from "next/link";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export default async function AboutPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-4 py-10 text-[#355070] sm:px-6 sm:py-16">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-[#e4a3b3]/50 bg-[#fffaf8]">
        <div className="bg-[#355070] px-6 py-12 text-[#f1faee] sm:px-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e4a3b3]">{t("A little about us")}</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            {t("Everything you need, in one thoughtful place.")}
          </h1>
        </div>
        <div className="space-y-6 px-6 py-8 text-sm leading-7 text-[#68778a] sm:px-12 sm:py-12 sm:text-base">
          <p>
            {t("Shopnix brings products from across everyday life together in one easy-to-browse marketplace. Whether you are looking for something for home, tech, beauty, or your wardrobe, we want discovering it to feel simple.")}
          </p>
          <p>
            {t("Browse the categories, compare the details, and find what fits your needs. We are building Shopnix to make everyday shopping more welcoming and straightforward.")}
          </p>
          <Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-[#b56576] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8f4b5b]">
            {t("Shop all products")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </main>
  );
}
