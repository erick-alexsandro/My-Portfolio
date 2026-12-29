import { notFound } from "next/navigation";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { BookSection } from "@/components/sections/book-section";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Education } from "@/components/sections/education";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { isValidLocale } from "@/i18n/config";
import {
  getDictionary,
  getBookCoverUrl,
  getLocalizedProjects,
  getSite,
  getSkills,
  getSocialLinks,
} from "@/lib/content/portfolio";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const [dict, projects, site, skills, socialLinks] = await Promise.all([
    getDictionary(locale),
    getLocalizedProjects(locale),
    getSite(),
    getSkills(locale),
    getSocialLinks(locale),
  ]);

  return (
    <main>
      <Navbar locale={locale} dict={dict.nav} navHrefs={site.navHrefs} />
      <Hero
        dict={dict.hero}
        name={site.name}
        wordmark={site.wordmark}
        image={site.heroImage}
      />
      <Projects locale={locale} dict={dict.projects} projects={projects} />
      <About dict={dict.about} skills={skills} />
      <Experience dict={dict.experience} />
      <Education dict={dict.education} />
      {dict.book && (
        <BookSection
          locale={locale}
          title={dict.book.title}
          cover={getBookCoverUrl(dict.book.cover)}
        />
      )}
      <Contact
        dict={dict.contact}
        recipientEmail={site.email}
        locale={locale}
      />
      <Footer
        locale={locale}
        dict={dict.footer}
        name={site.name}
        email={site.email}
        socialLinks={socialLinks}
      />
    </main>
  );
}
