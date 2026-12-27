"use client";

import { useEffect, type RefObject } from "react";

/** Closes something small and open on Escape, or on a press outside `ref`. */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        // Hiding the focused control would drop the keyboard's place.
        if (ref.current?.contains(document.activeElement)) {
          ref.current.querySelector("button")?.focus();
        }
        onClose();
      } else if (!ref.current?.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [ref, open, onClose]);
}
