import type { Dictionary, ProjectCopy } from "@/i18n/types";

export type Project = {
  slug: string;
  year: string;
  stack: string[];
  image: string;
  video?: string;
  href?: string;
  repo?: string;
};

export type SocialLink = { label: string; href: string };

export type LocalizedProject = Project & { copy: ProjectCopy };
export type NavHrefs = Dictionary["nav"]["items"];
