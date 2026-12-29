import Link from "next/link";
import Markdown from "react-markdown";
import { ArrowUpRight } from "lucide-react";
import VideoPlayer, {
  type VideoPlayerLabels,
} from "@/components/ui/video-player";
import type { Locale } from "@/i18n/config";
import type { Dictionary, ProjectCopy } from "@/i18n/types";
import type { Project } from "@/types";
import styles from "./description.module.css";

const labels = {
  en: {
    category: "Category",
    year: "Year",
    stack: "Technologies",
    repository: "Repository",
    website: "Website",
    player: {
      play: "Play",
      pause: "Pause",
      mute: "Mute",
      unmute: "Unmute",
      seek: "Seek",
      enterFullscreen: "Enter fullscreen",
      exitFullscreen: "Exit fullscreen",
    },
  },
  "pt-br": {
    category: "Categoria",
    year: "Ano",
    stack: "Tecnologias",
    repository: "Repositório",
    website: "Site",
    player: {
      play: "Reproduzir",
      pause: "Pausar",
      mute: "Silenciar",
      unmute: "Ativar som",
      seek: "Buscar no vídeo",
      enterFullscreen: "Entrar em tela cheia",
      exitFullscreen: "Sair da tela cheia",
    },
  },
} satisfies Record<
  Locale,
  {
    category: string;
    year: string;
    stack: string;
    repository: string;
    website: string;
    player: VideoPlayerLabels;
  }
>;

export function ProjectDetail({
  locale,
  project,
  copy,
  dict,
}: {
  locale: Locale;
  project: Project;
  copy: ProjectCopy;
  dict: Dictionary["projects"];
}) {
  const text = labels[locale];
  return (
    <article>
      <VideoPlayer
        key={project.slug}
        src={project.image}
        video={project.video}
        alt={copy.title}
        className="bg-pill-light aspect-video"
        variant="detail"
        labels={text.player}
      />
      <div className="mx-auto max-w-2xl px-6 py-12 sm:px-10 sm:py-16">
        <h1
          id="project-detail-title"
          className="text-3xl font-medium tracking-tight sm:text-4xl"
        >
          {copy.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed">{copy.summary}</p>
        <div
          className={`${styles.description} text-ink-soft mt-6 text-base leading-relaxed sm:text-lg`}
        >
          <Markdown skipHtml>{copy.description}</Markdown>
        </div>
        <dl className="border-ink/10 mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t pt-8 text-sm sm:text-base">
          <div>
            <dt className="text-ink-soft font-mono text-xs">{text.category}</dt>
            <dd className="mt-2">{copy.category}</dd>
          </div>
          <div>
            <dt className="text-ink-soft font-mono text-xs">{text.year}</dt>
            <dd className="mt-2">{project.year}</dd>
          </div>
          {project.stack.length > 0 && (
            <div className="col-span-2">
              <dt className="text-ink-soft font-mono text-xs">{text.stack}</dt>
              <dd className="mt-2">
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((skill) => (
                    <li
                      key={skill}
                      className="bg-pill-light rounded-full px-3 py-1 text-sm"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {project.repo && (
            <div>
              <dt className="text-ink-soft font-mono text-xs">
                {text.repository}
              </dt>
              <dd className="mt-2">
                <Link
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={dict.repoAriaLabel}
                  className="inline-flex items-center gap-1 underline underline-offset-4"
                >
                  {text.repository}{" "}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </dd>
            </div>
          )}
          {project.href && (
            <div>
              <dt className="text-ink-soft font-mono text-xs">
                {text.website}
              </dt>
              <dd className="mt-2">
                <Link
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={dict.liveAriaLabel}
                  className="inline-flex items-center gap-1 underline underline-offset-4"
                >
                  {text.website} <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}
