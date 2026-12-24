"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import type Lenis from "lenis";
import styles from "./project-dialog.module.css";

const focusableSelector =
  'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';

export function ProjectDialog({
  children,
  closeLabel,
  projectPath,
}: {
  children: React.ReactNode;
  closeLabel: string;
  projectPath: string;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const downOnBackdrop = useRef(false);
  const dismissing = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const active = document.activeElement;
    const card = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("[data-project-link]"),
    ).find((link) => new URL(link.href).pathname === projectPath);
    const trigger = card ?? (active instanceof HTMLElement ? active : null);
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousGutter = root.style.scrollbarGutter;
    const lenis = (window as typeof window & { __lenis?: Lenis }).__lenis;
    const wasStopped = lenis?.isStopped;

    dialog.showModal();
    root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    lenis?.stop();
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      dialog.close();
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      if (lenis && !wasStopped) lenis.start();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [projectPath]);

  function dismiss() {
    if (dismissing.current) return;
    dismissing.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.back();
      return;
    }
    setClosing(true);
    closeTimer.current = setTimeout(() => router.back(), 150);
  }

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

  function containFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(focusableSelector),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(":disabled") &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== "hidden",
    );
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-detail-title"
      className={styles.dialog}
      data-closing={closing || undefined}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        if (!document.fullscreenElement) dismiss();
      }}
      onMouseDown={(event) => {
        downOnBackdrop.current = isBackdrop(event);
      }}
      onClick={(event) => {
        if (downOnBackdrop.current && isBackdrop(event)) dismiss();
        downOnBackdrop.current = false;
      }}
      onKeyDown={containFocus}
    >
      <div className={styles.toolbar}>
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label={closeLabel}
          className="bg-paper text-ink hover:bg-pill-light inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg transition-colors"
        >
          <X size={18} aria-hidden="true" />
          {closeLabel}
        </button>
      </div>
      {children}
    </dialog>
  );
}
