import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/projects/project-detail";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { isValidLocale } from "@/i18n/config";
import { getDictionary, getLocalizedProject } from "@/lib/content/portfolio";
import {
  getProjectMetadata,
  type ProjectRouteProps,
} from "@/lib/content/project-metadata";

export const generateMetadata = getProjectMetadata;

export default async function ProjectModalPage({ params }: ProjectRouteProps) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const [entry, dict] = await Promise.all([
    getLocalizedProject(locale, slug),
    getDictionary(locale),
  ]);
  if (!entry) notFound();

  return (
    <ProjectDialog
      closeLabel={locale === "pt-br" ? "Fechar projeto" : "Close project"}
      projectPath={`/${locale}/projects/${slug}`}
    >
      <ProjectDetail
        locale={locale}
        project={entry.project}
        copy={entry.copy}
        dict={dict.projects}
      />
    </ProjectDialog>
  );
}
