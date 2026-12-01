import Link from "next/link";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export default async function AboutPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="min-h-[70vh] flex-1 bg-[#FFF1F6] px-4 py-10 text-[#3B1726] sm:px-6 sm:py-16">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-[#FBCFE8]/50 bg-[#FFFFFF]">
        <div className="bg-[#3B1726] px-6 py-12 text-[#FFF1F6] sm:px-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FBCFE8]">{t("A little about us")}</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            {t("Everything you need, in one thoughtful place.")}
          </h1>
        </div>
        <div className="space-y-6 px-6 py-8 text-sm leading-7 text-[#7C5A67] sm:px-12 sm:py-12 sm:text-base">
          <p>
            {t("Shopnix brings products from across everyday life together in one easy-to-browse marketplace. Whether you are looking for something for home, tech, beauty, or your wardrobe, we want discovering it to feel simple.")}
          </p>
          <p>
            {t("Browse the categories, compare the details, and find what fits your needs. We are building Shopnix to make everyday shopping more welcoming and straightforward.")}
          </p>
          <Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-[#EC4899] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#BE185D]">
            {t("Shop all products")} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </main>
  );
}
