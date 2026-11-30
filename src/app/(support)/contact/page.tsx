import Icon from "@/components/Icon";
import ContactActions from "@/components/ContactActions";
import { translate } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";

const contactOptions = [
  { icon: "mail" as const, label: "Email", value: "shop@shopnix.com" },
  { icon: "phone" as const, label: "Phone", value: "9876543245" },
  { icon: "pin" as const, label: "Address", value: "123 Commerce St" },
];

export default async function ContactPage() {
  const locale = await getRequestLocale();
  const t = (text: string) => translate(locale, text);

  return (
    <main className="min-h-[70vh] flex-1 bg-[#f6e7e2] px-4 py-10 text-[#355070] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b56576]">{t("We’re here to help")}</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("Let’s talk")}</h1>
          <p className="mt-4 text-sm leading-6 text-[#68778a] sm:text-base">
            {t("A question about a product or an order? Send us a note and we’ll be happy to help.")}
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="space-y-3">
            {contactOptions.map((option) => (
              <div key={option.label} className="flex items-center gap-4 rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f6e7e2] text-[#8f4b5b]">
                  <Icon name={option.icon} size={19} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#68778a]">{t(option.label)}</p>
                  <p className="mt-1 text-sm font-medium text-[#355070]">{option.value}</p>
                </div>
              </div>
            ))}
            <div className="rounded-2xl bg-[#355070] p-5 text-[#f1faee]">
              <p className="text-sm font-semibold">{t("A thoughtful reply, always.")}</p>
              <p className="mt-2 text-sm leading-6 text-white/75">{t("Share a few details and we’ll get back to you as soon as we can.")}</p>
            </div>
          </aside>

          <section className="rounded-2xl border border-[#e4a3b3]/50 bg-[#fffaf8] p-5 sm:p-8">
            <h2 className="text-xl font-semibold">{t("Send us a message")}</h2>
            <p className="mt-2 text-sm text-[#68778a]">{t("Your email app will open with your message ready to send.")}</p>
            <ContactActions />
          </section>
        </div>
      </div>
    </main>
  );
}
