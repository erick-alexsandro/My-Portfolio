"use client";

import { usePathname, useRouter } from "next/navigation";
import { isValidLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  label: string;
  shortLabel: string;
  variant?: "inline" | "floating";
  className?: string;
};

export function LocaleSwitcher({
  locale,
  label,
  shortLabel,
  variant = "inline",
  className,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const nextLocale: Locale = locale === "en" ? "pt-br" : "en";

  const handleSwitch = () => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;

    const segments = pathname.split("/");
    const first = segments[1];
    if (first && isValidLocale(first)) {
      segments[1] = nextLocale;
    } else {
      segments.splice(1, 0, nextLocale);
    }

    const basePath = segments.join("/") || `/${nextLocale}`;
    router.push(`${basePath}${hash}`);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={label}
      data-testid="locale-switcher"
      className={cn(
        "cursor-pointer rounded-full text-xs font-medium tracking-tight transition-colors",
        variant === "floating"
          ? "text-ink border border-black/10 bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-md hover:bg-white"
          : "text-ink border border-black/15 px-3 py-1.5 hover:bg-black/5",
        className,
      )}
    >
      {shortLabel}
    </button>
  );
}
