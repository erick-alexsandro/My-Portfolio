"use client";

import { useSyncExternalStore } from "react";

function getYear() {
  return new Date().getFullYear();
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  window.addEventListener("focus", onChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", onChange);
  };
}

export function CurrentYear({ initialYear }: { initialYear: number }) {
  // Use the server's snapshot for hydration, then read the actual client date.
  const year = useSyncExternalStore(subscribe, getYear, () => initialYear);
  return <>{year}</>;
}
