import { z } from "zod";

const text = z.string();
const textList = z.array(text);
export const navKeys = z.enum([
  "projects",
  "about",
  "experience",
  "education",
  "contact",
]);

const bookCoverPath = z
  .string()
  .min(1)
  .refine(
    (path) =>
      !/[\\\u0000-\u001f\u007f]/.test(path) &&
      path
        .split("/")
        .every((part) => part !== "" && part !== "." && part !== ".."),
  );

export const dictionarySchema = z.object({
  meta: z.object({ role: text, description: text }),
  nav: z.object({
    brand: text,
    ariaLabel: text,
    items: z.record(navKeys, text),
    switcherLabel: text,
    switcherShort: text,
  }),
  hero: z.object({ tagline: textList, viewProjects: text, about: text }),
  projects: z.object({
    heading: text,
    backToProjects: text,
    repoAriaLabel: text,
    liveAriaLabel: text,
  }),
  book: z
    .object({
      title: z.string().trim().min(1),
      cover: bookCoverPath,
    })
    .optional(),
  about: z.object({ heading: text, paragraphs: textList }),
  experience: z.object({
    heading: text,
    items: z.array(
      z.object({
        company: text,
        role: text,
        period: text,
        location: text.optional(),
        description: textList,
        skills: textList,
      }),
    ),
  }),
  education: z.object({
    heading: text,
    degreeLabel: text,
    certificationLabel: text,
    items: z.array(
      z.object({
        type: z.enum(["degree", "certification"]),
        title: text,
        institution: text,
        period: text.optional(),
        activities: textList.optional(),
      }),
    ),
  }),
  contact: z.object({
    heading: text,
    nameLabel: text,
    emailLabel: text,
    messageLabel: text,
    mailtoHandoff: z
      .object({
        submitLabel: text,
        submittingLabel: text,
        openingMessage: text,
        errorMessage: text,
      })
      .optional(),
    mailtoSubjectPrefix: text,
    mailtoNameLabel: text,
    mailtoEmailLabel: text,
    mailtoMessageLabel: text,
    validation: z.object({
      nameMin: text,
      nameMax: text,
      emailInvalid: text,
      messageMin: text,
      messageMax: text,
    }),
  }),
  footer: z.object({ socialNavAriaLabel: text, emailLabel: text }),
  notFound: z.object({ title: text, backHome: text }),
});
