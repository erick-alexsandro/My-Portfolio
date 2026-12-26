"use client";

import { useState, type CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { createGalleryLine, type GalleryImage } from "@/lib/gallery/layout";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./gallery.module.css";

export function Gallery({
  images,
  seed,
  locale,
}: {
  images: GalleryImage[];
  seed: number;
  locale: Locale;
}) {
  const [selected, setSelected] = useState<{
    image: GalleryImage;
    trigger: HTMLButtonElement;
  } | null>(null);
  const line = createGalleryLine(images, seed);
  const openLabel = locale === "pt-br" ? "Abrir imagem" : "Open image";

  return (
    <>
      <div className={styles.gallery} data-gallery-seed={seed}>
        {line.map(
          ({
            image,
            width,
            offset,
            maxHeight,
            mobileWidth,
            mobileOffset,
            mobileMaxHeight,
            gap,
          }) => (
            <div
              key={image.key}
              className={styles.step}
              style={
                {
                  "--step-width": `${width}%`,
                  "--step-offset": `${offset}%`,
                  "--step-max-height": `${maxHeight}px`,
                  "--mobile-width": `${mobileWidth}%`,
                  "--mobile-offset": `${mobileOffset}%`,
                  "--mobile-max-height": `${mobileMaxHeight}px`,
                  "--step-gap": `${gap}px`,
                } as CSSProperties
              }
            >
              <button
                type="button"
                className={styles.imageButton}
                aria-label={`${openLabel}: ${image.alt}`}
                data-gallery-key={image.key}
                onClick={(event) =>
                  setSelected({ image, trigger: event.currentTarget })
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- Automatic uploads have no predefined intrinsic dimensions. */}
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className={styles.image}
                />
              </button>
            </div>
          ),
        )}
      </div>
      {selected && (
        <GalleryLightbox
          image={selected.image}
          trigger={selected.trigger}
          closeLabel={locale === "pt-br" ? "Fechar imagem" : "Close image"}
          dialogLabel={
            locale === "pt-br" ? "Visualizador de imagem" : "Image viewer"
          }
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
