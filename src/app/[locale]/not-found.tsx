"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, isValidLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default function NotFound() {
  const pathname = usePathname();
  const segment = pathname.split("/")[1] ?? "";
  const locale: Locale = isValidLocale(segment) ? segment : defaultLocale;
  const dict = getDictionary(locale);

  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-6xl font-medium tracking-tighter">
          {dict.notFound.title}
        </h1>
        <Link
          href={`/${locale}`}
          className="mt-6 inline-block underline underline-offset-4"
        >
          {dict.notFound.backHome}
        </Link>
      </div>
    </main>
  );
}
