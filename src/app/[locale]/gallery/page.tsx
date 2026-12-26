import type { Metadata } from "next";
import { connection } from "next/server";
import { randomInt } from "node:crypto";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Gallery } from "@/components/gallery/gallery";
import { buildLocaleAlternates, isValidLocale } from "@/i18n/config";
import { getDictionary, getSite } from "@/lib/content/portfolio";
import { getGalleryImages } from "@/lib/gallery/catalog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return {
    title: locale === "pt-br" ? "Galeria" : "Gallery",
    alternates: buildLocaleAlternates(locale, "/gallery"),
  };
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  // A new server request gets a new seed; the same prop is used for SSR
  // and hydration. Do not cache a complete gallery composition.
  await connection();
  const seed = randomInt(0, 2 ** 32);
  const [dict, site, images] = await Promise.all([
    getDictionary(locale),
    getSite(),
    getGalleryImages(locale),
  ]);
  return (
    <>
      <Navbar
        locale={locale}
        dict={dict.nav}
        navHrefs={site.navHrefs}
        forceVisible
      />
      <main className="mx-auto w-full max-w-6xl px-4 pt-28 pb-20 sm:px-6">
        <Gallery images={images} seed={seed} locale={locale} />
      </main>
    </>
  );
}
