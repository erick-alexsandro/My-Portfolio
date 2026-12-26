"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";
import type Lenis from "lenis";
import type { GalleryImage } from "@/lib/gallery/layout";
import styles from "./gallery.module.css";

export function GalleryLightbox({
  image,
  trigger,
  closeLabel,
  dialogLabel,
  onClose,
}: {
  image: GalleryImage;
  trigger: HTMLButtonElement;
  closeLabel: string;
  dialogLabel: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const backdropDown = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const gutter = root.style.scrollbarGutter;
    const lenis = (window as typeof window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped;

    dialog.showModal();
    root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    lenis?.stop();
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      dialog.close();
      root.style.overflow = overflow;
      root.style.scrollbarGutter = gutter;
      if (lenis && !wasStopped) lenis.start();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function isBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return false;
    const rect = event.currentTarget.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-label={`${dialogLabel}: ${image.alt}`}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdropDown.current = isBackdrop(event);
      }}
      onClick={(event) => {
        if (backdropDown.current && isBackdrop(event)) onClose();
        backdropDown.current = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          event.preventDefault();
          closeRef.current?.focus();
        }
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className={styles.close}
        aria-label={closeLabel}
        onClick={onClose}
      >
        <X size={22} aria-hidden="true" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element -- Automatic uploads have no predefined intrinsic dimensions. */}
      <img src={image.src} alt={image.alt} className={styles.lightboxImage} />
    </dialog>
  );
}
