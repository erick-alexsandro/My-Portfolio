"use client";

import Link from "next/link";
import { useRef } from "react";
import { projects } from "@/data/projects";
import ProjectPreview from "@/components/ui/project-preview";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import type { PreviewControl } from "@/components/ui/project-preview";
import type { ProjectSlug } from "@/types";

type ProjectCardProps = {
  locale: Locale;
  project: (typeof projects)[number];
  copy: Dictionary["projects"]["items"][ProjectSlug];
};

export function Projects({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary["projects"];
}) {
  return (
    <section id="projects" className="px-5 py-24 md:px-7">
      <h2 className="text-5xl font-medium tracking-tighter md:text-7xl">
        {dict.heading}
      </h2>
      <ul className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {projects.map((p) => {
          const copy = dict.items[p.slug];
          return (
            <ProjectCard key={p.slug} locale={locale} project={p} copy={copy} />
          );
        })}
      </ul>
    </section>
  );
}

function ProjectCard({ locale, project: p, copy }: ProjectCardProps) {
  const ref = useRef<PreviewControl>(null);

  return (
    <li key={p.slug}>
      <Link
        href={`/${locale}/projects/${p.slug}`}
        className="group block"
        onFocus={() => ref.current?.play()}
        onBlur={() => ref.current?.pause()}
      >
        <ProjectPreview
          ref={ref}
          src={p.image}
          video={p.video}
          alt={copy.title}
          className="bg-pill-light aspect-video"
          control="parent"
        />
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="text-2xl font-medium tracking-tight">
            {copy.title}
          </h3>
          <span className="text-ink-soft text-sm">
            {copy.category}, {p.year}
          </span>
        </div>
        <p className="text-ink-soft mt-1">{copy.summary}</p>
      </Link>
    </li>
  );
}
