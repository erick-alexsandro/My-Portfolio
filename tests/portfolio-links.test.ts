import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getLocalizedProject,
  getProjects,
  getSocialLinks,
} from "@/lib/content/portfolio";

const project = {
  slug: "Example",
  year: "2025–2026",
  stack: ["TypeScript"],
  image: "/images/example.png",
  video: null,
  href: "https://example.com",
  repo: "http://example.com/repo",
  portfolio_project_copy: [
    {
      locale: "en",
      title: "Example",
      category: "Web",
      summary: "Summary",
      description: "Description",
    },
  ],
};

const fetchMock = vi.fn<typeof fetch>();

describe("Supabase external link policy", () => {
  beforeEach(() => {
    vi.stubEnv("SUPABASE_URL", "https://supabase.example");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("accepts absolute HTTP(S) links in collection, detail, and social records", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = new URL(String(input));
      return Response.json(
        url.pathname.endsWith("portfolio_social_links")
          ? [{ label: "Website", href: "http://example.com" }]
          : [project],
      );
    });
    expect((await getProjects())[0]?.project.href).toBe(project.href);
    expect((await getLocalizedProject("en", "Example"))?.project.repo).toBe(
      project.repo,
    );
    expect(await getSocialLinks("en")).toEqual([
      { label: "Website", href: "http://example.com" },
    ]);
  });

  it("accepts absent optional project links", async () => {
    fetchMock.mockImplementation(async () =>
      Response.json([{ ...project, href: null, repo: null }]),
    );
    const result = await getLocalizedProject("en", "Example");
    expect(result?.project.href).toBeUndefined();
    expect(result?.project.repo).toBeUndefined();
  });

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,example",
    "mailto:person@example.com",
    "ftp://example.com",
    "//example.com",
    "/relative",
    "https://",
  ])("rejects %s at every external-link boundary", async (href) => {
    for (const field of ["href", "repo"] as const) {
      fetchMock.mockImplementation(async () =>
        Response.json([{ ...project, [field]: href }]),
      );
      await expect(getProjects()).rejects.toMatchObject({
        issues: expect.arrayContaining([
          expect.objectContaining({ path: [field] }),
        ]),
      });
      await expect(getLocalizedProject("en", "Example")).rejects.toMatchObject({
        issues: expect.arrayContaining([
          expect.objectContaining({ path: [field] }),
        ]),
      });
    }

    fetchMock.mockImplementation(async () =>
      Response.json([{ label: "Website", href }]),
    );
    await expect(getSocialLinks("en")).rejects.toMatchObject({
      issues: expect.arrayContaining([
        expect.objectContaining({ path: [0, "href"] }),
      ]),
    });
  });
});
