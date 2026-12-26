export type GalleryImage = {
  key: string;
  src: string;
  alt: string;
};

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export type GalleryPlacement = {
  image: GalleryImage;
  width: number;
  offset: number;
  maxHeight: number;
  mobileWidth: number;
  mobileOffset: number;
  mobileMaxHeight: number;
  gap: number;
};

// A single meandering line. Each step chooses a direction and moves across the
// page, reflecting at the bounds. The sequence of images is never shuffled.
export function createGalleryLine(
  images: readonly GalleryImage[],
  seed: number,
): GalleryPlacement[] {
  const random = seededRandom(seed);
  let position = random();

  let previousWidth = 0;
  let previousOffset = 0;

  return images.map((image, index) => {
    const width = 36 + random() * 38;
    const mobileWidth = 68 + random() * 30;
    const step = (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.45);
    const overlaps = index > 0 && random() < 0.48;
    position += step;
    if (position < 0) position = -position;
    else if (position > 1) position = 2 - position;

    if (overlaps) {
      // Keep consecutive images close enough horizontally to form a collage.
      const previousCenter = previousOffset + previousWidth / 2;
      const center = previousCenter + (random() - 0.5) * 26;
      position = Math.max(0, Math.min(1, (center - width / 2) / (100 - width)));
    }
    previousWidth = width;
    previousOffset = (100 - width) * position;

    return {
      image,
      width,
      offset: previousOffset,
      maxHeight: Math.round(250 + random() * 260),
      mobileWidth,
      mobileOffset: (100 - mobileWidth) * position,
      mobileMaxHeight: Math.round(160 + random() * 180),
      gap: overlaps ? -Math.round(28 + random() * 32) : Math.round(10 + random() * 30),
    };
  });
}
