"use client";

import { FormEvent } from "react";
import { useLocaleSettings } from "@/components/LocaleProvider";
import { translate } from "@/lib/i18n";

export default function ContactActions() {
  const { locale } = useLocaleSettings();
  const t = (text: string) => translate(locale, text);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const subject = encodeURIComponent(`${t("Shopnix enquiry from")} ${name}`);
    const body = encodeURIComponent(`${message}\n\n${t("Reply to:")} ${email}`);
    window.location.href = `mailto:shop@shopnix.com?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-[#355070]">{t("Name")}</label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          className="h-12 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-4 text-sm text-[#355070] outline-none placeholder:text-[#8994a2] focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
          placeholder={t("Your name")}
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-[#355070]">{t("Email address")}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-12 w-full rounded-xl border border-[#e4a3b3]/80 bg-white px-4 text-sm text-[#355070] outline-none placeholder:text-[#8994a2] focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-[#355070]">{t("Message")}</label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          className="w-full resize-y rounded-xl border border-[#e4a3b3]/80 bg-white px-4 py-3 text-sm text-[#355070] outline-none placeholder:text-[#8994a2] focus:border-[#b56576] focus:ring-2 focus:ring-[#b56576]/15"
          placeholder={t("How can we help?")}
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center rounded-full bg-[#b56576] px-7 text-sm font-semibold text-white transition hover:bg-[#8f4b5b]"
      >
        {t("Prepare email")}
      </button>
    </form>
  );
}
