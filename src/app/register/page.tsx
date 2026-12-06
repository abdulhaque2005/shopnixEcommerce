import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";
import BrandLogo from "@/components/BrandLogo";

export default async function RegisterPage({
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
      <section className="w-full max-w-xl rounded-3xl border border-[#FBCFE8]/50 bg-[#FFFFFF] p-6 shadow-xl shadow-[#3B1726]/5 sm:p-10">
        <BrandLogo />
        <div className="mt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EC4899]">{t("Join us")}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#3B1726]">{t("Create your account")}</h1>
          <p className="mt-2 text-sm leading-6 text-[#7C5A67]">{t("Save your favourites and make checkout a little easier.")}</p>
        </div>
        <AuthForm mode="register" redirectTo={redirectTo} />
        <p className="mt-6 text-center text-sm text-[#7C5A67]">
          {t("Already have an account?")}{" "}
          <Link href={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="font-semibold text-[#BE185D] hover:text-[#3B1726]">{t("Sign in")}</Link>
        </p>
      </section>
    </main>
  );
}
