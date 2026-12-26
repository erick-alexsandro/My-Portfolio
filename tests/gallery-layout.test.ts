import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGalleryImages } from "@/lib/gallery/catalog";
import { createGalleryLine } from "@/lib/gallery/layout";

const rows = [
  { name: "new photo.jpg", created_at: "2026-12-26T16:51:56.638328Z" },
  {
    name: "folder/Captura de tela.png",
    created_at: "2026-12-26T16:51:35.067689Z",
  },
  { name: "awakenz_ff-4.jpg", created_at: "2026-12-26T16:51:08.335998Z" },
];

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json(rows));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("automatic gallery catalog and winding line", () => {
  it("uses the ordered catalog from Supabase and encodes nested object paths", async () => {
    const english = await getGalleryImages("en");
    const portuguese = await getGalleryImages("pt-br");

    expect(english.map((image) => image.key)).toEqual(
      rows.map((row) => row.name),
    );
    expect(portuguese.map((image) => image.key)).toEqual(
      rows.map((row) => row.name),
    );
    expect(english.map((image) => image.src)).toEqual([
      "https://example.supabase.co/storage/v1/object/public/gallery/new%20photo.jpg",
      "https://example.supabase.co/storage/v1/object/public/gallery/folder/Captura%20de%20tela.png",
      "https://example.supabase.co/storage/v1/object/public/gallery/awakenz_ff-4.jpg",
    ]);
    expect(english[0]?.alt).toBe("Image: new photo");
    expect(portuguese[0]?.alt).toBe("Imagem: new photo");
    expect(portuguese[2]?.alt).toBe("Imagem: awakenz_ff-4");
    expect(fetchMock).toHaveBeenCalledWith(
      new URL(
        "https://example.supabase.co/rest/v1/rpc/portfolio_gallery_catalog",
      ),
      { headers: { apikey: "sb_publishable_fixture" }, cache: "no-store" },
    );
  });

  it("reflects newly uploaded and deleted images without a code-side filename list", async () => {
    expect((await getGalleryImages("en")).map((image) => image.key)).toEqual(
      rows.map((row) => row.name),
    );
    fetchMock.mockImplementation(async () =>
      Response.json([
        { name: "newer.webp", created_at: "2026-12-27T00:00:00Z" },
        rows[0],
        rows[2],
      ]),
    );
    expect((await getGalleryImages("en")).map((image) => image.key)).toEqual([
      "newer.webp",
      "new photo.jpg",
      "awakenz_ff-4.jpg",
    ]);
  });

  it("rejects an invalid catalog instead of resolving outside the gallery bucket", async () => {
    fetchMock.mockImplementation(async () =>
      Response.json([
        { name: "../elsewhere.png", created_at: "2026-12-26T00:00:00Z" },
      ]),
    );
    await expect(getGalleryImages("en")).rejects.toThrow();
    fetchMock.mockImplementation(
      async () => new Response("missing function", { status: 404 }),
    );
    await expect(getGalleryImages("en")).rejects.toThrow(
      "Apply the gallery catalog migration",
    );
  });

  it("deterministically varies position and size without changing the image sequence", async () => {
    const images = await getGalleryImages("en");
    const first = createGalleryLine(images, 421);
    const second = createGalleryLine(images, 992);
    expect(createGalleryLine(images, 421)).toEqual(first);
    expect(second).not.toEqual(first);
    expect(first.map(({ image }) => image)).toEqual(images);
    expect(second.map(({ image }) => image)).toEqual(images);
  });

  it("keeps every step within the desktop and mobile bounds", async () => {
    const images = await getGalleryImages("en");
    for (const seed of [0, 421, 992, 65535, 2 ** 32 - 1]) {
      for (const step of createGalleryLine(images, seed)) {
        expect(step.offset).toBeGreaterThanOrEqual(0);
        expect(step.width + step.offset).toBeLessThanOrEqual(100);
        expect(step.mobileOffset).toBeGreaterThanOrEqual(0);
        expect(step.mobileWidth + step.mobileOffset).toBeLessThanOrEqual(100);
        expect(step.maxHeight).toBeGreaterThan(0);
        expect(step.mobileMaxHeight).toBeGreaterThan(0);
      }
    }
  });

  it("creates seeded, bounded overlaps without overlapping the gallery heading", async () => {
    const images = await getGalleryImages("en");
    const placements = Array.from({ length: 30 }, (_, seed) =>
      createGalleryLine(images, seed * 173),
    );
    expect(placements.some((line) => line.some((step) => step.gap < 0))).toBe(true);
    expect(placements.some((line) => line.slice(1).every((step) => step.gap > 0))).toBe(true);
    for (const line of placements) {
      expect(line[0]?.gap).toBeGreaterThan(0);
      expect(line.every((step) => step.gap >= -60)).toBe(true);
    }
  });
});
