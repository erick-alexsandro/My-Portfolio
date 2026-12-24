import "server-only";

import type { Metadata } from "next";
import {
  buildLocaleAlternates,
  isValidLocale,
  toOgLocale,
} from "@/i18n/config";
import { getLocalizedProject } from "./portfolio";

export type ProjectRouteProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function getProjectMetadata({
  params,
}: ProjectRouteProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const entry = await getLocalizedProject(locale, slug);
  if (!entry) return {};
  const { project, copy, availableLocales } = entry;
  return {
    title: copy.title,
    description: copy.summary,
    alternates: buildLocaleAlternates(
      locale,
      `/projects/${project.slug}`,
      availableLocales,
    ),
    openGraph: {
      locale: toOgLocale(locale),
      title: copy.title,
      description: copy.summary,
      url: `/${locale}/projects/${project.slug}`,
    },
  };
}
