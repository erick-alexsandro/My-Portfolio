import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { NotFoundCopyProvider } from "@/components/layout/not-found-copy";
import { siteUrl } from "@/lib/utils";
import {
  buildLocaleAlternates,
  isValidLocale,
  locales,
  toHtmlLang,
  toOgLocale,
} from "@/i18n/config";
import { getDictionary, getSite } from "@/lib/content/portfolio";
import "../globals.css";

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const [dict, site] = await Promise.all([getDictionary(locale), getSite()]);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${site.name} | ${dict.meta.role}`,
      template: `%s | ${site.name}`,
    },
    description: dict.meta.description,
    alternates: buildLocaleAlternates(locale),
    openGraph: {
      type: "website",
      locale: toOgLocale(locale),
      title: site.name,
      description: dict.meta.description,
      url: `/${locale}`,
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function LocaleLayout({
  children,
  projectModal,
  params,
}: {
  children: React.ReactNode;
  projectModal: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    <html lang={toHtmlLang(locale)} className={sans.variable}>
      <body className="font-sans">
        <NotFoundCopyProvider value={{ locale, copy: dict.notFound }}>
          <SmoothScroll>
            {children}
            {projectModal}
          </SmoothScroll>
        </NotFoundCopyProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
