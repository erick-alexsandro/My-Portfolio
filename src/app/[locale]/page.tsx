import { notFound } from "next/navigation";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Education } from "@/components/sections/education";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <main>
      <Navbar locale={locale} dict={dict.nav} />
      <Hero dict={dict.hero} />
      <Projects locale={locale} dict={dict.projects} />
      <About dict={dict.about} locale={locale} />
      <Experience dict={dict.experience} />
      <Education dict={dict.education} />
      <Contact dict={dict.contact} />
      <Footer dict={dict.footer} locale={locale} />
    </main>
  );
}
