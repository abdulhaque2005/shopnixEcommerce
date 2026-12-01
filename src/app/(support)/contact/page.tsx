import Link from "next/link";
import Icon from "@/components/Icon";
import ContactActions from "@/components/ContactActions";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

const contactOptions = [
  { icon: "mail" as const, label: "Email", value: "shop@shopnix.com", href: "mailto:shop@shopnix.com" },
  { icon: "phone" as const, label: "Phone", value: "9876543245", href: "tel:9876543245" },
  { icon: "pin" as const, label: "Address", value: "123 Commerce St" },
];

export default async function ContactPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="relative min-h-[70vh] flex-1 overflow-hidden bg-[#FFF8FB] px-4 py-10 text-[#3B1726] sm:px-6 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#FCE7F3]/70 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#7C5A67]">
          <Link href="/" className="transition-colors hover:text-[#BE185D]">{t("Home")}</Link>
          <span aria-hidden="true" className="mx-2 text-[#D8B8C6]">/</span>
          <span aria-current="page" className="font-medium text-[#BE185D]">{t("Contact")}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
          <div className="pt-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#FCE7F3] bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#BE185D] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EC4899]" />
              {t("We’re here to help")}
            </p>
            <h1 className="mt-5 max-w-lg text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              {t("Let’s talk")}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#7C5A67] sm:text-base">
              {t("A question about a product or an order? Send us a note and we’ll be happy to help.")}
            </p>

            <aside aria-label={t("Contact information")} className="mt-8 grid gap-3 sm:grid-cols-2">
              {contactOptions.map((option) => (
                <div key={option.label} className={`group flex min-h-24 items-center gap-3.5 rounded-2xl border border-[#FCE7F3] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#F9A8D4] hover:shadow-md ${option.label === "Address" ? "sm:col-span-2" : ""}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFF1F6] text-[#BE185D] transition-colors group-hover:bg-[#FCE7F3]">
                    <Icon name={option.icon} size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A7C88]">{t(option.label)}</p>
                    {option.href ? (
                      <a href={option.href} className="mt-1 block truncate text-sm font-semibold text-[#3B1726] transition-colors hover:text-[#BE185D]">
                        {option.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-[#3B1726]">{option.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </aside>

            <div className="relative mt-4 overflow-hidden rounded-2xl bg-[#3B1726] p-5 text-white shadow-lg shadow-[#3B1726]/10 sm:p-6">
              <div aria-hidden="true" className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[24px] border-white/[0.06]" />
              <div className="relative flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#F9A8D4]">
                  <Icon name="mail" size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{t("A thoughtful reply, always.")}</p>
                  <p className="mt-1.5 text-sm leading-6 text-white/75">{t("Share a few details and we’ll get back to you as soon as we can.")}</p>
                </div>
              </div>
            </div>
          </div>

          <section className="overflow-hidden rounded-[1.75rem] border border-[#FCE7F3] bg-white shadow-[0_24px_70px_-38px_rgba(190,24,93,0.28)]">
            <div className="border-b border-[#FCE7F3] bg-gradient-to-r from-[#FFF8FB] to-white px-6 py-6 sm:px-8 sm:py-7">
              <div className="flex items-start gap-3.5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#FCE7F3] text-[#BE185D]">
                  <Icon name="mail" size={21} />
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{t("Send us a message")}</h2>
                  <p className="mt-1.5 text-sm leading-6 text-[#7C5A67]">{t("Questions about an order or product? We’re glad to help.")}</p>
                </div>
              </div>
            </div>
            <div className="px-6 pb-7 sm:px-8 sm:pb-8">
              <ContactActions />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
