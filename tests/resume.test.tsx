// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, HEAD } from "@/app/[locale]/resume/route";
import { Footer } from "@/components/layout/footer";
import { getSocialLinks } from "@/lib/content/portfolio";

const fetchMock = vi.fn<typeof fetch>();
const pdf = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52]);
const context = (locale: string) => ({ params: Promise.resolve({ locale }) });
const fixtures = [
  ["en", "Erick-Alexsandro-CV-EN.pdf", "Resume (English PDF)", "en"],
  ["pt-br", "Erick-Alexsandro-CV.pdf", "Currículo (PDF em português)", "pt-BR"],
] as const;

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://storage.example");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("localized résumé PDFs", () => {
  it.each(fixtures)(
    "serves the %s asset inline and links to it in a new tab",
    async (locale, filename, label, language) => {
      fetchMock.mockResolvedValueOnce(
        new Response(pdf, {
          headers: {
            "Content-Type": "application/pdf",
            "Accept-Ranges": "bytes",
          },
        }),
      );
      const response = await GET(
        new Request(`http://localhost/${locale}/resume`),
        context(locale),
      );
      expect(fetchMock.mock.calls[0]?.[0]).toEqual(
        new URL(
          `https://storage.example/storage/v1/object/public/resume/${filename}`,
        ),
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("application/pdf");
      expect(response.headers.get("content-disposition")).toBe(
        `inline; filename="${filename}"`,
      );
      expect(response.headers.get("content-language")).toBe(language);
      expect(response.headers.get("cache-control")).toBe(
        "public, max-age=300, s-maxage=300",
      );
      expect(new Uint8Array(await response.arrayBuffer())).toEqual(pdf);

      render(
        <Footer
          locale={locale}
          dict={{ socialNavAriaLabel: "Links", emailLabel: "Email" }}
          name="Example"
          email="example@example.com"
          socialLinks={[]}
        />,
      );
      const link = screen.getByRole("link", { name: label });
      expect(link.textContent).toBe(locale === "en" ? "Resume" : "Currículo");
      expect(link.getAttribute("href")).toBe(`/${locale}/resume`);
      expect(link.getAttribute("hreflang")).toBe(language);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.hasAttribute("download")).toBe(false);
    },
  );

  it("forwards byte ranges and supports HEAD for inline PDF viewers", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(pdf, {
        status: 206,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Range": "bytes 0-7/100",
          "Content-Length": "8",
          "Accept-Ranges": "bytes",
          ETag: '"pdf"',
        },
      }),
    );
    const partial = await GET(
      new Request("http://localhost/en/resume", {
        headers: { Range: "bytes=0-7", "If-Range": '"pdf"' },
      }),
      context("en"),
    );
    const sent = new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
    expect(sent.get("range")).toBe("bytes=0-7");
    expect(sent.get("if-range")).toBe('"pdf"');
    expect(partial.status).toBe(206);
    expect(partial.headers.get("content-range")).toBe("bytes 0-7/100");
    expect(partial.headers.get("content-length")).toBe("8");
    expect(partial.headers.get("etag")).toBe('"pdf"');
    expect(partial.headers.get("content-disposition")).toMatch(/^inline/);

    fetchMock.mockResolvedValueOnce(
      new Response(null, {
        headers: { "Content-Type": "application/pdf", "Content-Length": "100" },
      }),
    );
    const head = await HEAD(
      new Request("http://localhost/en/resume", { method: "HEAD" }),
      context("en"),
    );
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe("HEAD");
    expect(head.body).toBeNull();
    expect(head.headers.get("content-length")).toBe("100");
  });

  it("does not serve an unexpected storage response or unknown locale", async () => {
    const unknown = await GET(
      new Request("http://localhost/fr/resume"),
      context("fr"),
    );
    expect(unknown.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(
      new Response("not a PDF", { headers: { "Content-Type": "text/html" } }),
    );
    const invalid = await GET(
      new Request("http://localhost/en/resume"),
      context("en"),
    );
    expect(invalid.status).toBe(502);
    expect(invalid.headers.get("cache-control")).toBe("no-store");
  });

  it("omits the legacy résumé link and preserves other social links", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json([
        { label: "GitHub", href: "https://github.com/example" },
        {
          label: "Resume",
          href: "https://drive.google.com/file/d/example/view",
        },
      ]),
    );
    expect(await getSocialLinks("en")).toEqual([
      { label: "GitHub", href: "https://github.com/example" },
    ]);
  });
});
