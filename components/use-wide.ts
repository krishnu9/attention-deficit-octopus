"use client";

import { useSyncExternalStore } from "react";

/** Tailwind's `lg`, for the few places where a wide screen works differently. */
const WIDE = "(min-width: 64rem)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function useWide() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}
