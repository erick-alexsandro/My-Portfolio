import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...locales.map((locale) => ({
      url: `${siteUrl}/${locale}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${siteUrl}/en`,
          "pt-BR": `${siteUrl}/pt-br`,
        },
      },
    })),
    ...locales.flatMap((locale) =>
      projects.map((p) => ({
        url: `${siteUrl}/${locale}/projects/${p.slug}`,
        lastModified: new Date(),
        alternates: {
          languages: {
            en: `${siteUrl}/en/projects/${p.slug}`,
            "pt-BR": `${siteUrl}/pt-br/projects/${p.slug}`,
          },
        },
      })),
    ),
  ];
}
