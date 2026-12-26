import type { MetadataRoute } from "next";
import { locales, toHtmlLang, type Locale } from "@/i18n/config";
import { getProjects } from "@/lib/content/portfolio";
import { siteUrl } from "@/lib/utils";

function entries(availableLocales: readonly Locale[], suffix = "") {
  const languages = Object.fromEntries(
    availableLocales.map((locale) => [
      toHtmlLang(locale),
      `${siteUrl}/${locale}${suffix}`,
    ]),
  );
  return availableLocales.map((locale) => ({
    url: `${siteUrl}/${locale}${suffix}`,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    ...entries(locales),
    ...entries(locales, "/gallery"),
    ...projects.flatMap(({ project, translations }) =>
      entries(
        translations.map(({ locale }) => locale),
        `/projects/${project.slug}`,
      ),
    ),
  ];
}
