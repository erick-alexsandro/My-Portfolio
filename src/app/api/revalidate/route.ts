import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { contentTag } from "@/lib/content/cache";

export async function POST(request: Request) {
  const secret = process.env.CONTENT_REVALIDATION_SECRET;
  if (!secret) {
    return Response.json(
      { error: "Revalidation unavailable" },
      { status: 503 },
    );
  }

  const expected = Buffer.from(secret);
  const provided = Buffer.from(
    request.headers.get("x-revalidation-secret") ?? "",
  );
  if (
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(contentTag, { expire: 0 });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/sitemap.xml");
  return Response.json({ revalidated: true });
}
