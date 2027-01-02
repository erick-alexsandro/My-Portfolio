import type { SocialLink } from "@/types";
import type { Dictionary } from "@/i18n/types";
import type { Locale } from "@/i18n/config";
import { getResumeLink } from "@/lib/content/resume";
import { CurrentYear } from "./current-year";

export function Footer({
  dict,
  name,
  email,
  socialLinks,
  locale,
}: {
  dict: Dictionary["footer"];
  name: string;
  email: string;
  socialLinks: SocialLink[];
  locale: Locale;
}) {
  const resume = getResumeLink(locale);
  return (
    <footer className="border-ink/10 text-ink-soft flex flex-col gap-4 border-t px-5 py-8 text-sm md:flex-row md:justify-between md:px-7">
      <p>
        &copy; <CurrentYear initialYear={new Date().getFullYear()} /> {name}
      </p>
      <nav
        aria-label={dict.socialNavAriaLabel}
        className="flex flex-wrap gap-5"
      >
        <a href={`mailto:${email}`} className="hover:text-ink">
          {dict.emailLabel}
        </a>
        {socialLinks.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            className="hover:text-ink"
          >
            {s.label}
          </a>
        ))}
        <a
          href={resume.href}
          aria-label={resume.accessibleLabel}
          hrefLang={resume.language}
          type="application/pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-ink"
        >
          {resume.label}
        </a>
      </nav>
    </footer>
  );
}
