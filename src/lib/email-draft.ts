import type { Dictionary } from "@/i18n/types";
import type { Locale } from "@/i18n/config";
import type { ContactInput } from "./validation";

type ContactCopy = Dictionary["contact"];

const handoffLabels = {
  en: {
    submitLabel: "Open email app",
    submittingLabel: "Opening…",
    openingMessage: "Opening your email app…",
    errorMessage: "Could not open your email app. Please email me directly.",
  },
  "pt-br": {
    submitLabel: "Abrir aplicativo de e-mail",
    submittingLabel: "Abrindo…",
    openingMessage: "Abrindo seu aplicativo de e-mail…",
    errorMessage:
      "Não foi possível abrir seu aplicativo de e-mail. Envie um e-mail diretamente.",
  },
} satisfies Record<Locale, NonNullable<ContactCopy["mailtoHandoff"]>>;

export function contactHandoffLabels(locale: Locale, copy: ContactCopy) {
  return copy.mailtoHandoff ?? handoffLabels[locale];
}

export function launchEmailDraft(
  recipientEmail: string,
  copy: Pick<
    ContactCopy,
    | "mailtoSubjectPrefix"
    | "mailtoNameLabel"
    | "mailtoEmailLabel"
    | "mailtoMessageLabel"
  >,
  { name, email, message }: ContactInput,
) {
  const subject = `${copy.mailtoSubjectPrefix} ${name}`;
  const body = `${copy.mailtoNameLabel}: ${name}\n${copy.mailtoEmailLabel}: ${email}\n\n${copy.mailtoMessageLabel}:\n${message}`;
  const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.assign(mailtoUrl);
}
