"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const [message, setMessage] = useState("");
  const isRegister = mode === "register";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(t("Account sign-in will be connected in the next integration phase."));
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
      {isRegister && (
        <div>
          <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium text-[#355070]">{t("Full name")}</label>
          <input
            id="auth-name"
            name="name"
            autoComplete="name"
            required
            className="h-12 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-4 text-sm text-[#355070] outline-none focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
          />
        </div>
      )}
      <div>
        <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-[#355070]">{t("Email address")}</label>
        <input
          id="auth-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-12 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-4 text-sm text-[#355070] outline-none focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label htmlFor="auth-password" className="text-sm font-medium text-[#355070]">{t("Password")}</label>
          {!isRegister && <Link href="/contact" className="text-xs font-medium text-[#8f4b5b] hover:text-[#355070]">{t("Need help?")}</Link>}
        </div>
        <input
          id="auth-password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={8}
          required
          className="h-12 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-4 text-sm text-[#355070] outline-none focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
        />
        {isRegister && <p className="mt-1.5 text-xs text-[#68778a]">{t("Use at least 8 characters.")}</p>}
      </div>
      <button
        type="submit"
        className="h-12 w-full rounded-full bg-[#b56576] text-sm font-semibold text-white transition hover:bg-[#8f4b5b]"
      >
        {isRegister ? t("Create account") : t("Sign in")}
      </button>
      {message && <p role="status" className="rounded-xl bg-[#f6e7e2] p-3 text-sm text-[#8f4b5b]">{message}</p>}
    </form>
  );
}
