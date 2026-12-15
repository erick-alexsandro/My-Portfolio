"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/types";

type Props = {
  dict: Dictionary["hero"];
};

export function Hero({ dict }: Props) {
  return (
    <section className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-black px-4 pt-14 pb-6 text-white min-[860px]:pt-5 sm:px-5 sm:pb-8 md:px-7">
      <Image
        src="/images/erick-standing-horizontal.jpeg"
        alt=""
        fill
        priority
        unoptimized
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/60" />

      <div className="relative flex flex-col">
        <h1
          aria-label={site.name}
          className="text-[10vw] leading-[0.85] font-semibold tracking-tighter whitespace-nowrap lg:text-[11vw]"
        >
          {site.wordmark}
        </h1>
      </div>

      <div className="relative flex flex-col gap-6 sm:gap-10 md:flex-row md:items-end md:justify-between">
        <p className="text-4xl leading-[0.95] font-medium tracking-tighter sm:text-5xl md:text-7xl">
          {dict.tagline.map((line, i) => (
            <motion.span
              key={line}
              className="block"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.15 * i,
                duration: 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {line}
            </motion.span>
          ))}
        </p>
        <div className="flex gap-2">
          <ButtonLink href="#projects">{dict.viewProjects}</ButtonLink>
          <ButtonLink href="#about" variant="light">
            {dict.about}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
