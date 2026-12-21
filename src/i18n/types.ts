import type { z } from "zod";
import type { dictionarySchema } from "@/lib/content/dictionary-schema";

export type Dictionary = z.infer<typeof dictionarySchema>;

export type ProjectCopy = {
  title: string;
  category: string;
  summary: string;
  description: string;
};
