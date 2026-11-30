import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export default async function RegisterPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f6e7e2] px-4 py-10 sm:px-6 sm:py-14">
      <section className="w-full max-w-xl rounded-3xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-6 shadow-xl shadow-[#355070]/5 sm:p-10">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em] text-[#355070]">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#b56576] text-xs font-bold text-white">S</span>
          SHOPNIX
        </Link>
        <div className="mt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("Join us")}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#355070]">{t("Create your account")}</h1>
          <p className="mt-2 text-sm leading-6 text-[#68778a]">{t("Save your favourites and make checkout a little easier.")}</p>
        </div>
        <AuthForm mode="register" />
        <p className="mt-6 text-center text-sm text-[#68778a]">
          {t("Already have an account?")}{" "}
          <Link href="/login" className="font-semibold text-[#8f4b5b] hover:text-[#355070]">{t("Sign in")}</Link>
        </p>
      </section>
    </main>
  );
}
