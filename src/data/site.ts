import type { Locale } from "@/i18n/config";
import type { SocialLink } from "@/types";

export const site = {
  name: "Erick Alexsandro",
  wordmark: "ERICK ALEXSANDRO",
  email: "erickalexsandrocontato@gmail.com",
  navHrefs: {
    projects: "#projects",
    about: "#about",
    experience: "#experience",
    education: "#education",
    contact: "#contact",
  },
  skills: {
    en: [
      "C#",
      "Python",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "Tailwind CSS",
      "Claude Code",
      "SQL",
      "Git",
      "Docker",
      "NoSQL",
      "MongoDB",
    ],
    "pt-br": [
      "C#",
      "Python",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "Tailwind CSS",
      "Claude Code",
      "SQL",
      "Git",
      "Docker",
      "NoSQL",
      "MongoDB",
    ],
  },
} as const;

// Technical skill names are language-neutral proper nouns, so both locales
// share the same terms. The Record<Locale, ...> shape still enforces
// compile-time en/pt-br parity: dropping a locale key is a type error.

export const socials: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/erick-alexsandro" },
  { label: "LinkedIn", href: "https://linkedin.com/in/erick-alexsandro" },
  {
    label: "Currículo",
    href: "https://drive.google.com/file/d/1RcVE1W6H4Yw-so-7luEIAgq9o9HVWLEX/view?usp=sharing",
  },
  {
    label: "Resume",
    href: "https://drive.google.com/file/d/1WuUuZBHb3Fo64dBeBziugrzJ-9U_3VXs/view?usp=sharing",
  },
];

export function socialsForLocale(locale: Locale): SocialLink[] {
  return socials.filter((s) => {
    if (s.label === "Currículo") return locale === "pt-br";
    if (s.label === "Resume") return locale === "en";
    return true;
  });
}
