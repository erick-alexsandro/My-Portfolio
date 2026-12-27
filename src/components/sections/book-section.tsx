"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import styles from "./book-viewer.module.css";

const BookViewer = lazy(() => import("./book-viewer"));

export function BookSection({
  locale,
  title,
  cover,
}: {
  locale: Locale;
  title: string;
  cover: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setNearby(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNearby(true);
        observer.disconnect();
      },
      { rootMargin: "320px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const placeholder = <div className={styles.placeholder} aria-hidden="true" />;

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="book-title"
    >
      {nearby ? (
        <Suspense fallback={placeholder}>
          <BookViewer key={cover} title={title} cover={cover} locale={locale} />
        </Suspense>
      ) : (
        placeholder
      )}
      <div className={styles.caption}>
        <p className={styles.captionLabel}>
          {locale === "pt-br" ? "Livro que estou lendo" : "Book I’m reading"}
        </p>
        <p id="book-title" className={styles.captionTitle}>
          {title}
        </p>
      </div>
    </section>
  );
}
