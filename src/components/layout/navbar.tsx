"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { NavHrefs } from "@/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { LocaleSwitcher } from "./locale-switcher";

type Props = {
  locale: Locale;
  dict: Dictionary["nav"];
  navHrefs: NavHrefs;
  forceVisible?: boolean;
};

export function Navbar({
  locale,
  dict,
  navHrefs,
  forceVisible = false,
}: Props) {
  const [scrolled, setScrolled] = useState(false);
  const visible = forceVisible || scrolled;

  useEffect(() => {
    if (forceVisible) return;
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight / 2);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [forceVisible]);

  const navItems = [
    { label: dict.items.projects, href: navHrefs.projects },
    { label: dict.items.about, href: navHrefs.about },
    { label: dict.items.experience, href: navHrefs.experience },
    { label: dict.items.education, href: navHrefs.education },
    { label: dict.items.contact, href: navHrefs.contact },
  ];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = (
      window as typeof window & {
        __lenis?: {
          scrollTo: (el: HTMLElement, opts: { offset: number }) => void;
        };
      }
    ).__lenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: -80 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <div className="fixed top-4 right-4 z-50 min-[860px]:hidden">
        <LocaleSwitcher
          locale={locale}
          label={dict.switcherLabel}
          shortLabel={dict.switcherShort}
          variant="floating"
        />
      </div>

      <nav
        aria-label={dict.ariaLabel}
        className={`fixed top-5 left-1/2 z-50 hidden w-full max-w-[min(calc(100%-1rem),56rem)] -translate-x-1/2 transition-all duration-300 min-[860px]:block ${
          visible
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible translate-y-4 opacity-0"
        }`}
      >
        <div className="rounded-full border border-black/10 bg-white/70 px-4 py-3 shadow-sm backdrop-blur-md sm:px-6 lg:px-9">
          <div className="flex h-12 items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Link
                href={`/${locale}`}
                className="inline-flex items-center"
              >
                <Image
                  src="/icon.png"
                  alt={dict.brand}
                  width={44}
                  height={44}
                  unoptimized
                  className="size-11 object-contain"
                />
              </Link>
            </div>
            <div className="hidden items-center gap-6 min-[860px]:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={`/${locale}${item.href}`}
                  onClick={(e) => {
                    const id = item.href.replace("#", "");
                    if (document.getElementById(id)) {
                      e.preventDefault();
                      scrollTo(id);
                    }
                  }}
                  className="text-ink-soft hover:text-ink text-sm font-medium whitespace-nowrap transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <LocaleSwitcher
                locale={locale}
                label={dict.switcherLabel}
                shortLabel={dict.switcherShort}
              />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
