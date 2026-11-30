import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export default async function LoginPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f6e7e2] px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e4a3b3]/50 bg-[#fffaf8] shadow-xl shadow-[#355070]/5 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="hidden flex-col justify-between bg-[#355070] p-10 text-[#f1faee] md:flex">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em]">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#b56576] text-xs font-bold text-white">S</span>
            SHOPNIX
          </Link>
          <div className="py-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e4a3b3]">{t("Your Shopnix marketplace")}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight">{t("Good to have you back.")}</h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              {t("Sign in to keep your saved products and orders close at hand.")}
            </p>
          </div>
          <p className="text-xs text-white/55">{t("Thoughtful finds, lovely little details.")}</p>
        </aside>
        <section className="p-6 sm:p-10 md:p-12">
          <Link href="/" className="text-xs font-medium text-[#68778a] hover:text-[#8f4b5b]">← {t("Back to the shop")}</Link>
          <div className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Welcome back")}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#355070]">{t("Sign in to Shopnix")}</h2>
            <p className="mt-2 text-sm leading-6 text-[#68778a]">{t("Use your email and password to continue.")}</p>
          </div>
          <AuthForm mode="login" />
          <p className="mt-6 text-center text-sm text-[#68778a]">
            {t("New to Shopnix?")}{" "}
            <Link href="/register" className="font-semibold text-[#8f4b5b] hover:text-[#355070]">{t("Create an account")}</Link>
          </p>
          <p className="mt-5 text-center text-xs leading-5 text-[#8994a2]">
            {t("Account authentication will be connected in the next integration phase.")}
          </p>
        </section>
      </div>
    </main>
  );
}
