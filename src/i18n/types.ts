import type { Education, Experience, ProjectSlug } from "@/types";

export type ProjectCopy = {
  title: string;
  category: string;
  summary: string;
  description: string;
};

export type Dictionary = {
  meta: {
    role: string;
    description: string;
  };
  nav: {
    brand: string;
    ariaLabel: string;
    items: {
      projects: string;
      about: string;
      experience: string;
      education: string;
      contact: string;
    };
    switcherLabel: string;
    switcherShort: string;
  };
  hero: {
    tagline: [string, string, string];
    viewProjects: string;
    about: string;
  };
  projects: {
    heading: string;
    backToProjects: string;
    repoAriaLabel: string;
    liveAriaLabel: string;
    items: Record<ProjectSlug, ProjectCopy>;
  };
  about: {
    heading: string;
    paragraphs: [string, string];
  };
  experience: {
    heading: string;
    items: Experience[];
  };
  education: {
    heading: string;
    degreeLabel: string;
    certificationLabel: string;
    items: Education[];
  };
  contact: {
    heading: string;
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    submitLabel: string;
    submittingLabel: string;
    sentMessage: string;
    errorMessage: string;
    mailtoSubjectPrefix: string;
    mailtoNameLabel: string;
    mailtoEmailLabel: string;
    mailtoMessageLabel: string;
    validation: {
      nameMin: string;
      nameMax: string;
      emailInvalid: string;
      messageMin: string;
      messageMax: string;
    };
  };
  footer: {
    socialNavAriaLabel: string;
    emailLabel: string;
  };
  notFound: {
    title: string;
    backHome: string;
  };
};
