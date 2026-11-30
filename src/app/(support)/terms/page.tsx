import Link from "next/link";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

export default async function TermsPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);
  return (
    <main className="flex-1">
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h1
            className="mb-2 text-4xl font-bold"
            style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {t("Terms & Conditions")}
          </h1>
          <p className="mb-10" style={{ color: "var(--color-text-muted)" }}>
            {t("Last updated: October 2026")}
          </p>

          <div className="space-y-8">
            {[
              {
                title: "1. Acceptance of Terms",
                body: "By accessing and using the Shopnix e-commerce platform, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our services.",
              },
              {
                title: "2. User Accounts",
                body: "Users are responsible for maintaining the confidentiality of their account credentials. You agree to provide accurate information during registration and to keep your account information up-to-date.",
              },
              {
                title: "3. Product Information",
                body: "We make every effort to display products accurately. However, colors and dimensions may vary slightly from what you see on screen. All product descriptions are subject to change without notice.",
              },
              {
                title: "4. Pricing & Payments",
                body: "Prices are shown in Indian rupees using a daily reference exchange rate and may change. Checkout is currently a preview; no payment is processed.",
              },
              {
                title: "5. Privacy Policy",
                body: "Your privacy is important to us. We collect and use personal data only as described in our Privacy Policy. We do not sell your personal information to third parties.",
              },
            ].map((section) => (
              <div key={section.title}>
                <h2 className="mb-3 text-xl font-semibold">{t(section.title)}</h2>
                <p className="leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                  {t(section.body)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <Link
              href="/"
              className="text-sm font-medium transition-colors hover:text-[#b56576]"
              style={{ color: "var(--color-primary-light)" }}
            >
              ← {t("Back to Home")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
