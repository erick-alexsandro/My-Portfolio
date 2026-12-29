import "server-only";

import type { Locale } from "@/i18n/config";

const resumes = {
  en: {
    filename: "Erick-Alexsandro-CV-EN.pdf",
    label: "Resume",
    accessibleLabel: "Resume (English PDF)",
    language: "en",
  },
  "pt-br": {
    filename: "Erick-Alexsandro-CV.pdf",
    label: "Currículo",
    accessibleLabel: "Currículo (PDF em português)",
    language: "pt-BR",
  },
} satisfies Record<
  Locale,
  { filename: string; label: string; accessibleLabel: string; language: string }
>;

export function getResumeLink(locale: Locale) {
  return {
    href: `/${locale}/resume`,
    label: resumes[locale].label,
    accessibleLabel: resumes[locale].accessibleLabel,
    language: resumes[locale].language,
  };
}

export async function serveResume(request: Request, locale: Locale) {
  const origin = process.env.SUPABASE_URL;
  if (!origin) return new Response("Résumé unavailable", { status: 503 });

  const { filename, language } = resumes[locale];
  const url = new URL(
    `/storage/v1/object/public/resume/${encodeURIComponent(filename)}`,
    origin,
  );
  const requestHeaders = new Headers({ "Accept-Encoding": "identity" });
  for (const name of [
    "range",
    "if-range",
    "if-none-match",
    "if-modified-since",
  ]) {
    const value = request.headers.get(name);
    if (value) requestHeaders.set(name, value);
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: request.method,
      headers: requestHeaders,
      cache: "no-store",
      redirect: "error",
    });
  } catch {
    return new Response("Résumé unavailable", { status: 502 });
  }

  if (upstream.status === 416) {
    const contentRange = upstream.headers.get("content-range");
    await upstream.body?.cancel();
    return new Response(null, {
      status: 416,
      headers: {
        ...(contentRange && { "Content-Range": contentRange }),
        "Cache-Control": "no-store",
      },
    });
  }
  if (
    upstream.status !== 304 &&
    (!upstream.ok ||
      upstream.headers.get("content-type")?.split(";")[0]?.trim() !==
        "application/pdf")
  ) {
    await upstream.body?.cancel();
    return new Response("Résumé unavailable", {
      status: upstream.status === 404 ? 404 : 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${filename}"`,
    "Content-Language": language,
    "Cache-Control": "public, max-age=300, s-maxage=300",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of [
    "accept-ranges",
    "content-range",
    "etag",
    "last-modified",
  ]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  const length = upstream.headers.get("content-length");
  const encoding = upstream.headers.get("content-encoding");
  if (
    length &&
    (!encoding || encoding === "identity") &&
    upstream.status !== 304
  ) {
    headers.set("Content-Length", length);
  }
  return new Response(
    request.method === "HEAD" || upstream.status === 304 ? null : upstream.body,
    { status: upstream.status, headers },
  );
}
