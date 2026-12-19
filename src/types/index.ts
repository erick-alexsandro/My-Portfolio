export type ProjectSlug = "Similartists" | "PomodoroApp";

export type Project = {
  slug: ProjectSlug;
  year: number;
  stack: string[];
  image: string;
  video?: string;
  href?: string;
  repo?: string;
};

export type SocialLink = { label: string; href: string };

export type Experience = {
  company: string;
  role: string;
  period: string;
  location?: string;
  description: string[];
  skills: string[];
};

export type Education = {
  type: "degree" | "certification";
  title: string;
  institution: string;
  period?: string;
  activities?: string[];
};
