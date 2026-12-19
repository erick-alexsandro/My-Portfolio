import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "Similartists",
    year: 2025,
    stack: [
      "Next.js",
      "React",
      "MusicBrainz",
      "ListenBrainz",
      "Wikipedia API",
      "Spotify API",
    ],
    image: "/images/similartists.gif",
    video: "/images/similartists.mp4",
    href: "https://similartists.netlify.app/",
    repo: "https://github.com/erick-alexsandro/Similartists",
  },
  {
    slug: "PomodoroApp",
    year: 2025,
    stack: ["C#"],
    image: "/images/pomodoroapp.png",
    href: "https://github.com/erick-alexsandro/PomodoroApp",
    repo: "https://github.com/erick-alexsandro/PomodoroApp",
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);
