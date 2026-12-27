"use client";

import { useEffect, useRef, useState } from "react";
import { hints, type HintKey } from "@/lib/hints";

export function Hint({ k }: { k: HintKey }) {
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setOpen(false);
      } else if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex align-middle">
      <button
        type="button"
        onClick={() => {
          // Flip left when the 256px popover would cross the right edge.
          const left = ref.current?.getBoundingClientRect().left ?? 0;
          setFlip(left + 272 > window.innerWidth);
          setOpen((value) => !value);
        }}
        aria-label="What does this mean?"
        aria-expanded={open}
        title={hints[k]}
        className="relative ml-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-field font-sans text-sm font-semibold leading-none tracking-normal text-muted before:absolute before:-inset-2.5 before:content-[''] hover:border-fg hover:bg-fg hover:text-paper"
      >
        ?
      </button>
      {open ? (
        <span
          role="tooltip"
          className={`absolute top-8 z-20 w-64 max-w-[calc(100vw-2rem)] rounded-[0.625rem] border border-field bg-card p-3 font-sans text-base font-normal leading-snug tracking-normal text-wrap text-fg ${flip ? "right-0" : "left-0"}`}
        >
          {hints[k]}
        </span>
      ) : null}
    </span>
  );
}
