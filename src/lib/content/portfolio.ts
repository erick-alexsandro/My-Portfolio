import "server-only";

import { cache } from "react";
import { z } from "zod";
import { locales, type Locale } from "@/i18n/config";
import type { SocialLink } from "@/types";
import { contentTag } from "./cache";
import { dictionarySchema, navKeys } from "./dictionary-schema";

const mediaPath = z
  .string()
  .regex(/^(?:\/images\/)?(?:[a-z0-9][a-z0-9._-]*\/)*[a-z0-9][a-z0-9._-]*$/i);

const externalLink = z
  .string()
  .trim()
  .regex(/^https?:\/\//i, "Expected an absolute HTTP(S) URL")
  .pipe(z.url({ protocol: /^https?$/ }));

const socialLinkSchema = z.object({
  label: z.string(),
  href: externalLink,
});

function portfolioMediaUrl(
  path: string,
  bucket: "portfolio-images" | "portfolio-videos",
) {
  if (path.startsWith("/images/")) return path;
  return new URL(
    `/storage/v1/object/public/${bucket}/${path}`,
    process.env.SUPABASE_URL,
  ).href;
}

async function readRows<Row>(
  table: string,
  query: Record<string, string>,
  { fresh = false } = {},
): Promise<Row[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key?.startsWith("sb_publishable_")) {
    throw new Error(
      "Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to read portfolio content.",
    );
  }

  const endpoint = new URL(`/rest/v1/${table}`, url);
  endpoint.search = new URLSearchParams(query).toString();
  const response = await fetch(endpoint, {
    headers: { apikey: key },
    ...(fresh || process.env.NODE_ENV === "development"
      ? { cache: "no-store" }
      : { next: { tags: [contentTag], revalidate: 3600 } }),
  });
  if (!response.ok) {
    throw new Error(
      `Supabase read failed for ${table} (HTTP ${response.status}).`,
    );
  }
  return response.json();
}

export const getSite = cache(async () => {
  const [row] = await readRows<unknown>("portfolio_site", {
    id: "eq.1",
    select: "name,wordmark,email,nav_hrefs,hero_image",
  });
  const site = z
    .object({
      name: z.string(),
      wordmark: z.string(),
      email: z.email(),
      nav_hrefs: z.record(navKeys, z.string().regex(/^#[\w-]+$/)),
      hero_image: mediaPath,
    })
    .parse(row);

  return {
    name: site.name,
    wordmark: site.wordmark,
    email: site.email,
    navHrefs: site.nav_hrefs,
    heroImage: portfolioMediaUrl(site.hero_image, "portfolio-images"),
  };
});

export const getDictionary = cache(async (locale: Locale) => {
  const rows = await readRows<{ section: string; content: unknown }>(
    "portfolio_copy",
    {
      select: "section,content",
      locale: `eq.${locale}`,
    },
  );
  return dictionarySchema.parse(
    Object.fromEntries(rows.map(({ section, content }) => [section, content])),
  );
});

export function getBookCoverUrl(path: string) {
  return new URL(
    `/storage/v1/object/public/books/${path.split("/").map(encodeURIComponent).join("/")}`,
    process.env.SUPABASE_URL,
  ).href;
}

export async function getSkills(locale: Locale) {
  const [row] = await readRows<{ skills: string[] }>("portfolio_skills", {
    select: "skills",
    locale: `eq.${locale}`,
  });
  return row?.skills ?? [];
}

export async function getSocialLinks(locale: Locale): Promise<SocialLink[]> {
  const rows = await readRows<unknown>("portfolio_social_links", {
    select: "label,href",
    or: `(locale.is.null,locale.eq.${locale})`,
    order: "position,id",
  });
  // The localized résumé is served by the dedicated PDF route. Preserve legacy
  // dashboard records while omitting their duplicate Drive links from the footer.
  const legacyResumeLabels = new Set(["resume", "résumé", "currículo"]);
  return z
    .array(socialLinkSchema)
    .parse(rows)
    .filter((link) => !legacyResumeLabels.has(link.label.trim().toLowerCase()));
}

const projectSchema = z.object({
  slug: z.string(),
  year: z.union([z.string().trim().min(1), z.number().int()]).transform(String),
  stack: z.array(z.string()),
  image: mediaPath,
  video: mediaPath.nullable(),
  href: externalLink.nullable(),
  repo: externalLink.nullable(),
  portfolio_project_copy: z.array(
    z.object({
      locale: z.enum(locales),
      title: z.string(),
      category: z.string(),
      summary: z.string(),
      description: z.string(),
    }),
  ),
});

const projectSelect =
  "slug,year,stack,image,video,href,repo,portfolio_project_copy(locale,title,category,summary,description)";

function parseProject(input: unknown) {
  const row = projectSchema.parse(input);
  return {
    project: {
      slug: row.slug,
      year: row.year,
      stack: row.stack,
      image: portfolioMediaUrl(row.image, "portfolio-images"),
      video: row.video
        ? portfolioMediaUrl(row.video, "portfolio-videos")
        : undefined,
      href: row.href ?? undefined,
      repo: row.repo ?? undefined,
    },
    translations: row.portfolio_project_copy.map(({ locale, ...copy }) => ({
      locale,
      copy,
    })),
  };
}

export const getProjects = cache(async () => {
  const rows = await readRows<unknown>("portfolio_projects", {
    select: projectSelect,
    order: "position,slug",
  });
  return rows.map(parseProject);
});

export async function getLocalizedProjects(locale: Locale) {
  const projects = await getProjects();
  return projects.flatMap(({ project, translations }) => {
    const translation = translations.find((item) => item.locale === locale);
    return translation ? [{ ...project, copy: translation.copy }] : [];
  });
}

export const getLocalizedProject = cache(
  async (locale: Locale, slug: string) => {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(slug)) return undefined;

    // Read the detail directly so a cached project list cannot lock in a missing
    // translation, empty description, or outdated media path.
    const [row] = await readRows<unknown>(
      "portfolio_projects",
      { select: projectSelect, slug: `eq.${slug}` },
      { fresh: true },
    );
    if (!row) return undefined;

    const entry = parseProject(row);
    const translation = entry.translations.find(
      (item) => item.locale === locale,
    );
    if (!translation) return undefined;
    return {
      project: entry.project,
      copy: translation.copy,
      availableLocales: entry.translations.map((item) => item.locale),
    };
  },
);
