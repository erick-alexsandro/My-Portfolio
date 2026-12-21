"use client";

import { createContext } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

export const NotFoundCopyContext = createContext<{
  locale: Locale;
  copy: Dictionary["notFound"];
} | null>(null);

export const NotFoundCopyProvider = NotFoundCopyContext.Provider;
