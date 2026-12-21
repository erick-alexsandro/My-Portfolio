export const locales = ["en", "pt-br"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isValidLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function toHtmlLang(locale: Locale): "en" | "pt-BR" {
  return locale === "pt-br" ? "pt-BR" : "en";
}

export function toOgLocale(locale: Locale): "en_US" | "pt_BR" {
  return locale === "pt-br" ? "pt_BR" : "en_US";
}

export function buildLocaleAlternates(
  locale: Locale,
  suffix = "",
  availableLocales: readonly Locale[] = locales,
) {
  const normalized = suffix
    ? suffix.startsWith("/")
      ? suffix
      : `/${suffix}`
    : "";
  return {
    canonical: `/${locale}${normalized}`,
    languages: {
      ...Object.fromEntries(
        availableLocales.map((value) => [
          toHtmlLang(value),
          `/${value}${normalized}`,
        ]),
      ),
      ...(availableLocales.includes(defaultLocale) && {
        "x-default": `/${defaultLocale}${normalized}`,
      }),
    },
  };
}
