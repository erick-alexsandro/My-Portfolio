"use client";

import Link from "next/link";
import { useRef } from "react";
import VideoPlayer from "@/components/ui/video-player";
import type { Locale } from "@/i18n/config";
import type { Dictionary, ProjectCopy } from "@/i18n/types";
import type { VideoPlayerHandle } from "@/components/ui/video-player";
import type { LocalizedProject, Project } from "@/types";

type ProjectCardProps = {
  locale: Locale;
  project: Project;
  copy: ProjectCopy;
};

export function Projects({
  locale,
  dict,
  projects,
}: {
  locale: Locale;
  dict: Dictionary["projects"];
  projects: LocalizedProject[];
}) {
  return (
    <section id="projects" className="px-5 py-24 md:px-7">
      <h2 className="text-5xl font-medium tracking-tighter md:text-7xl">
        {dict.heading}
      </h2>
      <ul className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {projects.map(({ copy, ...project }) => (
          <ProjectCard
            key={project.slug}
            locale={locale}
            project={project}
            copy={copy}
          />
        ))}
      </ul>
    </section>
  );
}

function ProjectCard({ locale, project: p, copy }: ProjectCardProps) {
  const ref = useRef<VideoPlayerHandle>(null);

  return (
    <li key={p.slug}>
      <Link
        href={`/${locale}/projects/${p.slug}`}
        scroll={false}
        data-project-link
        className="group block"
        onFocus={() => ref.current?.play()}
        onBlur={() => ref.current?.pause()}
      >
        <VideoPlayer
          ref={ref}
          src={p.image}
          video={p.video}
          alt={copy.title}
          className="bg-pill-light aspect-video"
          control="parent"
        />
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="text-2xl font-medium tracking-tight">{copy.title}</h3>
          <span className="text-ink-soft text-sm">
            {copy.category}, {p.year}
          </span>
        </div>
        <p className="text-ink-soft mt-1">{copy.summary}</p>
      </Link>
    </li>
  );
}
