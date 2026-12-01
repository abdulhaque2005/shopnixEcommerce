"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { getProviders, signIn as signInWithProvider } from "next-auth/react";

export default function AuthForm({
  mode,
  redirectTo = "/dashboard",
}: {
  mode: "login" | "register";
  redirectTo?: string;
}) {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const router = useRouter();
  const isRegister = mode === "register";

  useEffect(() => {
    if (isRegister) return;
    getProviders()
      .then((providers) => setGoogleEnabled(Boolean(providers?.google)))
      .catch((error: unknown) => {
        console.error("Could not load authentication providers:", error);
        setGoogleEnabled(false);
      });
  }, [isRegister]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const name = String(form.get("name") || "").trim();
    const password = String(form.get("password") || "");
    setMessage("");
    setPending(true);
    try {
      if (isRegister) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const result = await response.json() as { message?: string };
        if (!response.ok) {
          setMessage(result.message || t("Could not create your account."));
          return;
        }
      }

      const result = await signInWithProvider("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!result || result.error) {
        setMessage(t("Email or password is incorrect."));
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Could not complete authentication:", error);
      setMessage(t("We could not complete sign-in. Please try again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
      {isRegister && (
        <div>
          <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium text-[#3B1726]">{t("Full name")}</label>
          <input
            id="auth-name"
            name="name"
            autoComplete="name"
            required
            className="h-12 w-full rounded-xl border border-[#FCE7F3] bg-white px-4 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
          />
        </div>
      )}
      <div>
        <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-[#3B1726]">{t("Email address")}</label>
        <input
          id="auth-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-12 w-full rounded-xl border border-[#FCE7F3] bg-white px-4 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label htmlFor="auth-password" className="text-sm font-medium text-[#3B1726]">{t("Password")}</label>
          {!isRegister && <Link href="/contact" className="text-xs font-medium text-[#BE185D] hover:text-[#3B1726]">{t("Need help?")}</Link>}
        </div>
        <input
          id="auth-password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={8}
          required
          className="h-12 w-full rounded-xl border border-[#FCE7F3] bg-white px-4 text-sm text-[#3B1726] outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/15"
        />
        {isRegister && <p className="mt-1.5 text-xs text-[#7C5A67]">{t("Use at least 8 characters.")}</p>}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-full bg-[#EC4899] text-sm font-semibold text-white shadow-lg shadow-[#EC4899]/15 transition hover:bg-[#BE185D] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? t("Please wait...") : isRegister ? t("Create account") : t("Sign in")}
      </button>
      {!isRegister && googleEnabled && (
        <button
          type="button"
          onClick={() => void signInWithProvider("google", { callbackUrl: redirectTo })}
          className="h-12 w-full rounded-full border border-[#FCE7F3] text-sm font-semibold text-[#3B1726] hover:bg-[#FFF8FB]"
        >
          Continue with Google
        </button>
      )}
      {message && <p role="alert" className="rounded-xl bg-[#FFF1F6] p-3 text-sm text-[#BE185D]">{message}</p>}
    </form>
  );
}
