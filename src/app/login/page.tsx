import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";
import BrandLogo from "@/components/BrandLogo";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const locale = await getRequestLocale();
  const { redirect } = await searchParams;
  const redirectTo = redirect?.startsWith("/") && !redirect.startsWith("//") && !redirect.includes("\\")
    ? redirect
    : "/dashboard";
  const t = (text: string) => translate(locale, text);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#FFF8FB] px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#FBCFE8]/50 bg-[#FFFFFF] shadow-xl shadow-[#3B1726]/5 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="hidden flex-col justify-between bg-[#3B1726] p-10 text-[#FFF1F6] md:flex">
          <BrandLogo inverse />
          <div className="py-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FBCFE8]">{t("Your Shopnix marketplace")}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight">{t("Good to have you back.")}</h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">
              {t("Sign in to keep your saved products and orders close at hand.")}
            </p>
          </div>
          <p className="text-xs text-white/55">{t("Thoughtful finds, lovely little details.")}</p>
        </aside>
        <section className="p-6 sm:p-10 md:p-12">
          <Link href="/" className="text-xs font-medium text-[#7C5A67] hover:text-[#BE185D]">← {t("Back to the shop")}</Link>
          <div className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Welcome back")}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#3B1726]">{t("Sign in to Shopnix")}</h2>
            <p className="mt-2 text-sm leading-6 text-[#7C5A67]">{t("Use your email and password to continue.")}</p>
          </div>
          <AuthForm mode="login" redirectTo={redirectTo} />
          <p className="mt-6 text-center text-sm text-[#7C5A67]">
            {t("New to Shopnix?")}{" "}
            <Link href="/register" className="font-semibold text-[#BE185D] hover:text-[#3B1726]">{t("Create an account")}</Link>
          </p>
          <p className="mt-5 text-center text-xs leading-5 text-[#A68A94]">
            {t("Account authentication will be connected in the next integration phase.")}
          </p>
        </section>
      </div>
    </main>
  );
}
