"use client";

import { useEffect, useState } from "react";
import { today } from "@/lib/client";

/** Today's date, or "" before mount. Moves on when the app is reopened. */
export function useToday() {
  const [date, setDate] = useState("");

  useEffect(() => {
    // Next 16 rejects new Date() during prerender, so wait until mount.
    const sync = () => setDate(today());
    sync();
    // An installed app can stay open overnight. Move to the new day on return.
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  return date;
}

/** `YYYY-MM-DD` as words, in the reader's language. */
export function dateWords(
  date: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
  },
) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, options);
}
