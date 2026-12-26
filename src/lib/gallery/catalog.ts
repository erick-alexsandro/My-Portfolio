import "server-only";
import { z } from "zod";
import type { Locale } from "@/i18n/config";
import type { GalleryImage } from "./layout";

const gallerySchema = z.array(
  z.object({
    name: z
      .string()
      .min(1)
      .refine((name) =>
        name
          .split("/")
          .every((part) => part !== "" && part !== "." && part !== ".."),
      ),
    created_at: z.string(),
  }),
);

export async function getGalleryImages(
  locale: Locale,
): Promise<GalleryImage[]> {
  const origin = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!origin || !key?.startsWith("sb_publishable_")) {
    throw new Error("Configure Supabase to load gallery images.");
  }

  const response = await fetch(
    new URL("/rest/v1/rpc/portfolio_gallery_catalog", origin),
    {
      headers: { apikey: key },
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(
      `Supabase gallery catalog read failed (HTTP ${response.status}). Apply the gallery catalog migration.`,
    );
  }

  return gallerySchema.parse(await response.json()).map(({ name }) => {
    const filename = name
      .split("/")
      .at(-1)!
      .replace(/\.[^.]+$/, "");
    const fallback =
      locale === "pt-br" ? `Imagem: ${filename}` : `Image: ${filename}`;
    return {
      key: name,
      alt: fallback,
      src: new URL(
        "/storage/v1/object/public/gallery/" +
          name.split("/").map(encodeURIComponent).join("/"),
        origin,
      ).href,
    };
  });
}
