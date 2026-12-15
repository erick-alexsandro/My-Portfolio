import { z } from "zod";
import type { Dictionary } from "@/i18n/types";

export function createContactSchema(
  messages: Dictionary["contact"]["validation"],
) {
  return z.object({
    name: z.string().trim().min(2, messages.nameMin).max(80, messages.nameMax),
    email: z.string().trim().email(messages.emailInvalid),
    message: z
      .string()
      .trim()
      .min(10, messages.messageMin)
      .max(2000, messages.messageMax),
  });
}

export type ContactInput = z.infer<ReturnType<typeof createContactSchema>>;
