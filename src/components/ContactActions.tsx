"use client";

import { type FormEvent } from "react";
import { useLocaleSettings } from "@/components/LocaleProvider";
import Icon from "@/components/Icon";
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
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-[#3B1726]">{t("Name")}</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            className="h-12 w-full rounded-xl border border-[#F1DCE5] bg-white px-4 text-sm text-[#3B1726] outline-none transition placeholder:text-[#A68A94] hover:border-[#E8C4D3] focus:border-[#EC4899] focus:ring-4 focus:ring-[#EC4899]/10"
            placeholder={t("Your name")}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#3B1726]">{t("Email address")}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            className="h-12 w-full rounded-xl border border-[#F1DCE5] bg-white px-4 text-sm text-[#3B1726] outline-none transition placeholder:text-[#A68A94] hover:border-[#E8C4D3] focus:border-[#EC4899] focus:ring-4 focus:ring-[#EC4899]/10"
            placeholder="you@example.com"
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#3B1726]">{t("Message")}</label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={6}
          className="w-full resize-y rounded-xl border border-[#F1DCE5] bg-white px-4 py-3 text-sm leading-6 text-[#3B1726] outline-none transition placeholder:text-[#A68A94] hover:border-[#E8C4D3] focus:border-[#EC4899] focus:ring-4 focus:ring-[#EC4899]/10"
          placeholder={t("How can we help?")}
        />
        <p className="mt-2 text-xs text-[#9A7C88]">{t("Your email app will open with your message ready to send.")}</p>
      </div>
      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#EC4899] px-7 text-sm font-semibold text-white shadow-md shadow-[#EC4899]/20 transition hover:-translate-y-0.5 hover:bg-[#BE185D] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EC4899]/25 sm:w-auto"
      >
        {t("Open email app")}
        <Icon name="arrow-right" size={16} />
      </button>
    </form>
  );
}
