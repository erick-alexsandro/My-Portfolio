type CoverPalette = { color: string; ink: string };
type ColorBucket = { count: number; red: number; green: number; blue: number };

export function dominantCoverColor(
  pixels: Uint8ClampedArray,
): CoverPalette | undefined {
  const buckets = new Map<number, ColorBucket>();
  for (let index = 0; index + 3 < pixels.length; index += 4) {
    const red = pixels[index]!;
    const green = pixels[index + 1]!;
    const blue = pixels[index + 2]!;
    if (pixels[index + 3]! < 128) continue;
    // Group nearby shades so compression and antialiasing don't fragment a color.
    const key = (red >> 5) * 64 + (green >> 5) * 8 + (blue >> 5);
    const bucket = buckets.get(key) ?? { count: 0, red: 0, green: 0, blue: 0 };
    bucket.count++;
    bucket.red += red;
    bucket.green += green;
    bucket.blue += blue;
    buckets.set(key, bucket);
  }
  const dominant = [...buckets.values()].reduce<ColorBucket | undefined>(
    (largest, bucket) =>
      !largest || bucket.count > largest.count ? bucket : largest,
    undefined,
  );
  if (!dominant) return;
  const red = Math.round(dominant.red / dominant.count);
  const green = Math.round(dominant.green / dominant.count);
  const blue = Math.round(dominant.blue / dominant.count);
  const linear = (value: number) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
  return {
    color: `rgb(${red}, ${green}, ${blue})`,
    ink: luminance > 0.179 ? "#17191a" : "#fff",
  };
}

export function sampleCoverColor(
  image: HTMLImageElement,
): CoverPalette | undefined {
  if (!image.naturalWidth || !image.naturalHeight) return;
  const canvas = document.createElement("canvas");
  const scale = 64 / Math.max(image.naturalWidth, image.naturalHeight);
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  try {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return dominantCoverColor(
      context.getImageData(0, 0, canvas.width, canvas.height).data,
    );
  } catch {
    // If the host denies pixel access, keep the cover visible with a neutral material.
    return undefined;
  }
}
