"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createContactSchema, type ContactInput } from "@/lib/validation";
import type { Dictionary } from "@/i18n/types";

const field =
  "w-full border-b border-ink/30 bg-transparent py-3 text-lg outline-none focus:border-ink";

export function Contact({
  dict,
  recipientEmail,
}: {
  dict: Dictionary["contact"];
  recipientEmail: string;
}) {
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const schema = useMemo(
    () => createContactSchema(dict.validation),
    [dict.validation],
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(schema) });

  function onSubmit(values: ContactInput) {
    const { name, email, message } = values;
    const subject = `${dict.mailtoSubjectPrefix} ${name}`;
    const body = `${dict.mailtoNameLabel}: ${name}\n${dict.mailtoEmailLabel}: ${email}\n\n${dict.mailtoMessageLabel}:\n${message}`;
    const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.assign(mailtoUrl);
    setStatus("sent");
    reset();
  }

  return (
    <section id="contact" className="px-5 py-24 md:px-7">
      <h2 className="text-5xl font-medium tracking-tighter md:text-7xl">
        {dict.heading}
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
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
          {isSubmitting ? dict.submittingLabel : dict.submitLabel}
        </button>
        <p aria-live="polite" className="text-sm">
          {status === "sent" && dict.sentMessage}
          {status === "error" && dict.errorMessage}
        </p>
      </form>
    </section>
  );
}
