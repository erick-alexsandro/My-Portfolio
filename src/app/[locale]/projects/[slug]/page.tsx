import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { ProjectDetail } from "@/components/projects/project-detail";
import { isValidLocale } from "@/i18n/config";
import {
  getDictionary,
  getLocalizedProject,
  getSite,
} from "@/lib/content/portfolio";
import {
  getProjectMetadata,
  type ProjectRouteProps,
} from "@/lib/content/project-metadata";

export const generateMetadata = getProjectMetadata;

export default async function ProjectPage({ params }: ProjectRouteProps) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const [entry, dict, site] = await Promise.all([
    getLocalizedProject(locale, slug),
    getDictionary(locale),
    getSite(),
  ]);
  if (!entry) notFound();

  return (
    <>
      <Navbar
        locale={locale}
        dict={dict.nav}
        navHrefs={site.navHrefs}
        forceVisible
      />
      <main className="mx-auto max-w-5xl px-6 pt-16 pb-16 min-[860px]:pt-28">
        <Link
          href={`/${locale}#projects`}
          className="text-ink-soft hover:text-ink mb-8 inline-block text-sm"
        >
          {dict.projects.backToProjects}
        </Link>
        <ProjectDetail
          locale={locale}
          project={entry.project}
          copy={entry.copy}
          dict={dict.projects}
        />
      </main>
    </>
  );
}
