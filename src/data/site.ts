import type { Locale } from "@/i18n/config";
import type { SocialLink } from "@/types";

export const site = {
  name: "Erick Alexsandro",
  wordmark: "ERICK ALEXSANDRO",
  role: "Full-stack developer",
  tagline: ["FullStack.", "Software Engineering.", "Cybersecurity."],
  description:
    "Portfolio of Erick Alexsandro, a full-stack developer building fast, accessible web apps.",
  email: "erickalexsandrocontato@gmail.com",
  nav: [
    { label: "Projects", href: "#projects" },
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Education", href: "#education" },
    { label: "Contact", href: "#contact" },
  ],
  about: [
    "Computer Science student at the Centro Universitário Una with a strong passion for technology and programming. I have experience in web development, fullstack, and cybersecurity, and I am always eager to learn new skills and technologies. Currently focusing on LLMs and generative AI.",
    "I am a highly motivated and dedicated individual with a strong work ethic and a desire to make a positive impact in the tech industry. I am always looking for new challenges and opportunities to grow as a developer and contribute to meaningful projects.",
  ],
  skills: [
    "Python",
    "C#",
    "Python",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Claude Code",
    "PostgreSQL",
    "Tailwind CSS",
    "SQL",
    "Git",
    "NOSQL",
    "MongoDB",
  ],
  experience: [
    {
      company: "Trival",
      role: "Full Stack Developer",
      period: "December 2023 - December 2024",
      location: "Sumaré, São Paulo, Brazil",
      description: [
        "Developed full stack systems with C#, ASP.NET, JavaScript, Vue.js and Vuetify, integrated with REST APIs and PostgreSQL and MongoDB databases. Ran functional tests, identified and fixed bugs, supported application maintenance, and opened and followed up on support tickets for clients",
      ],
      skills: [
        "Vue.js",
        "Vuetify",
        "C#",
        "ASP.NET",
        "JavaScript",
        "REST APIs",
        "PostgreSQL",
        "MongoDB",
        "Functional Testing",
        "Bug Fixing",
        "Client Support",
      ],
    },
    {
      company: "Aliança Geração de Energia",
      role: "Networks and Information Security Specialist",
      period: "February 2025 — November 2026",
      location: "Belo Horizonte, Minas Gerais, Brazil",
      description: [
        "Provided technical support, identified and investigated failures, and managed and validated the asset inventory while analyzing network topology. Applied Information Security concepts and helped align IT standards and policies with the needs of the electric power sector",
      ],
      skills: [
        "GLPI",
        "Microsoft Active Directory",
        "Technical Support",
        "Network Analysis",
        "Information Security",
      ],
    },
  ],
  education: [
    {
      type: "degree",
      title: "Computer Science",
      institution: "Centro Universitário UNA",
      period: "August 2023 - August 2027",
      activities: [
        "Participated in programming events",
        "Engaged in research projects related to software development, artificial intelligence, and cybersecurity",
        "Completed coursework in algorithms, data structures, databases, web development, and software engineering",
      ],
    },
    {
      type: "certification",
      title: "The Web Developer Bootcamp 2024",
      institution: "Udemy",
      period: "2024",
      activities: [
        "Completed a comprehensive web development course covering HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and React",
        "Built a Yelp-style web application called YelpCamp where users can browse, submit, rate, and review campgrounds",
        "Gained practical experience in front-end and back-end development, as well as deployment and version control using Git",
      ],
    },
  ],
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
