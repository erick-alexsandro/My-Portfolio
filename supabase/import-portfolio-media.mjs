import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const projectUrl = process.env.SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!projectUrl || !secretKey?.startsWith("sb_secret_")) {
  throw new Error(
    "Set SUPABASE_URL and SUPABASE_SECRET_KEY in your local import environment.",
  );
}

const siteMedia = [
  {
    table: "portfolio_site",
    row: { id: "eq.1" },
    column: "hero_image",
    bucket: "portfolio-images",
    previous: "/images/erick-standing-horizontal.jpeg",
    objectKey: "initial/erick-standing-horizontal.jpeg",
    contentType: "image/jpeg",
  },
  {
    table: "portfolio_projects",
    row: { slug: "eq.Similartists" },
    column: "image",
    bucket: "portfolio-images",
    previous: "/images/similartists.gif",
    objectKey: "initial/similartists-cover.jpg",
    contentType: "image/jpeg",
  },
  {
    table: "portfolio_projects",
    row: { slug: "eq.PomodoroApp" },
    column: "image",
    bucket: "portfolio-images",
    previous: "/images/pomodoroapp.png",
    objectKey: "initial/pomodoroapp.png",
    contentType: "image/png",
  },
  {
    table: "portfolio_projects",
    row: { slug: "eq.Similartists" },
    column: "video",
    bucket: "portfolio-videos",
    previous: "/images/similartists.mp4",
    objectKey: "initial/similartists.mp4",
    contentType: "video/mp4",
  },
];

function sourceMedia(item) {
  if (item.previous === "/images/similartists.gif") {
    // The original GIF is larger than the Supabase Free upload limit.
    // Generate a still cover from the existing video without writing a file.
    const video = fileURLToPath(
      new URL("../public/images/similartists.mp4", import.meta.url),
    );
    return execFileSync("ffmpeg", [
      "-v",
      "error",
      "-ss",
      "1",
      "-i",
      video,
      "-frames:v",
      "1",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "pipe:1",
    ]);
  }
  return readFile(new URL(`../public${item.previous}`, import.meta.url));
}

async function checkedFetch(url, options) {
  const response = await fetch(url, { ...options, redirect: "error" });
  if (!response.ok) {
    throw new Error(
      `${options.method ?? "GET"} ${url.pathname} returned HTTP ${response.status}.`,
    );
  }
  return response;
}

for (const item of siteMedia) {
  const rowUrl = new URL(`/rest/v1/${item.table}`, projectUrl);
  rowUrl.search = new URLSearchParams({
    ...item.row,
    [item.column]: `eq.${item.previous}`,
    select: item.column,
  }).toString();
  const headers = { apikey: secretKey };
  const existing = await checkedFetch(rowUrl, { headers });
  if ((await existing.json()).length === 0) continue;

  const objectPath = `${item.bucket}/${item.objectKey}`;
  const publicUrl = new URL(
    `/storage/v1/object/public/${objectPath}`,
    projectUrl,
  );
  const probe = await fetch(publicUrl, { method: "HEAD", redirect: "error" });
  if (!probe.ok) {
    const uploadUrl = new URL(`/storage/v1/object/${objectPath}`, projectUrl);
    await checkedFetch(uploadUrl, {
      method: "POST",
      headers: {
        ...headers,
        "content-type": item.contentType,
        "x-upsert": "false",
      },
      body: await sourceMedia(item),
    });
    await checkedFetch(publicUrl, { method: "HEAD" });
  }

  // This filter preserves edits made while an asset is being uploaded.
  const updated = await checkedFetch(rowUrl, {
    method: "PATCH",
    headers: {
      ...headers,
      "content-type": "application/json",
      prefer: "return=representation",
    },
    body: JSON.stringify({ [item.column]: item.objectKey }),
  });
  if ((await updated.json()).length > 0) {
    console.log(`Published ${item.objectKey}`);
  }
}
