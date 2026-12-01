import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import LocaleProvider from "@/components/LocaleProvider";
import StoreFooter from "@/components/StoreFooter";
import { getUsdToInrRate } from "@/lib/exchange-rate";
import { LOCALES } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/server-locale";
import AuthSessionProvider from "@/components/AuthSessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shopnix | Thoughtful finds for every day",
  description: "Shop fashion, home, beauty, tech, and everyday essentials at Shopnix.",
  icons: {
    icon: "/shopnix-mark.svg",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [locale, usdToInrRate] = await Promise.all([
    getRequestLocale(),
    getUsdToInrRate().catch((error: unknown) => {
      console.error("Could not load the INR exchange rate:", error);
      return null;
    }),
  ]);

  return (
    <html
      lang={LOCALES[locale].tag}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthSessionProvider>
          <LocaleProvider initialLocale={locale} usdToInrRate={usdToInrRate}>
            <Navigation />
            {children}
            <StoreFooter locale={locale} />
          </LocaleProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
