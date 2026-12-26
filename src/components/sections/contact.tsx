"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createContactSchema, type ContactInput } from "@/lib/validation";
import { contactHandoffLabels, launchEmailDraft } from "@/lib/email-draft";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

const field =
  "w-full border-b border-ink/30 bg-transparent py-3 text-lg outline-none focus:border-ink";

export function Contact({
  dict,
  recipientEmail,
  locale,
}: {
  dict: Dictionary["contact"];
  recipientEmail: string;
  locale: Locale;
}) {
  const [status, setStatus] = useState<"idle" | "opening" | "error">("idle");
  const labels = contactHandoffLabels(locale, dict);
  const schema = useMemo(
    () => createContactSchema(dict.validation),
    [dict.validation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(schema) });

  function onSubmit(values: ContactInput) {
    try {
      launchEmailDraft(recipientEmail, dict, values);
      setStatus("opening");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="px-5 py-24 md:px-7">
      <h2 className="text-5xl font-medium tracking-tighter md:text-7xl">
        {dict.heading}
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => setStatus("idle")}
        noValidate
        className="mt-12 max-w-xl space-y-6"
      >
        <label className="block">
          <span className="text-ink-soft text-sm">{dict.nameLabel}</span>
          <input {...register("name")} autoComplete="name" className={field} />
          {errors.name && (
            <span role="alert" className="text-sm text-red-700">
              {errors.name.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-ink-soft text-sm">{dict.emailLabel}</span>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            className={field}
          />
          {errors.email && (
            <span role="alert" className="text-sm text-red-700">
              {errors.email.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-ink-soft text-sm">{dict.messageLabel}</span>
          <textarea {...register("message")} rows={4} className={field} />
          {errors.message && (
            <span role="alert" className="text-sm text-red-700">
              {errors.message.message}
            </span>
          )}
        </label>
        <button
          disabled={isSubmitting}
          className="bg-pill rounded-full px-6 py-3 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
        >
          {isSubmitting ? labels.submittingLabel : labels.submitLabel}
        </button>
        <p role="status" className="text-sm">
          {status === "opening" && labels.openingMessage}
          {status === "error" && labels.errorMessage}
        </p>
      </form>
    </section>
  );
}
