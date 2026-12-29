import { isValidLocale } from "@/i18n/config";
import { serveResume } from "@/lib/content/resume";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ locale: string }> };

export async function GET(request: Request, { params }: Context) {
  const { locale } = await params;
  if (!isValidLocale(locale)) return new Response("Not found", { status: 404 });
  return serveResume(request, locale);
}

export const HEAD = GET;
