import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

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
            <li key={p.slug}>
              <Link
                href={`/${locale}/projects/${p.slug}`}
                className="group block"
              >
                <div className="bg-pill-light relative aspect-[16/9] overflow-hidden rounded-2xl">
                  <Image
                    src={p.image}
                    alt={copy.title}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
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
        })}
      </ul>
    </section>
  );
}
