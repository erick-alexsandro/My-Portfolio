"use client";

import Link from "next/link";
import { useContext } from "react";
import { NotFoundCopyContext } from "@/components/layout/not-found-copy";

export default function NotFound() {
  const content = useContext(NotFoundCopyContext);

  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-6xl font-medium tracking-tighter">
          {content?.copy.title ?? "404"}
        </h1>
        {content && (
          <Link
            href={`/${content.locale}`}
            className="mt-6 inline-block underline underline-offset-4"
          >
            {content.copy.backHome}
          </Link>
        )}
      </div>
    </main>
  );
}
