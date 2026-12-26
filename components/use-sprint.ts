"use client";

import { useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import { api, fetcher, type Sprint } from "@/lib/client";
import { unlockChime } from "@/lib/chime";

const KEY = "/api/v1/sprints";

function setActive(active: Sprint | null) {
  return mutate(KEY, { active }, { revalidate: false });
}

function refreshTotals() {
  return mutate(
    (key) =>
      typeof key === "string" &&
      /^\/api\/v1\/(day|summary|tasks)\b/.test(key),
  );
}

export async function startSprint(
  kind: Sprint["kind"],
  plannedMin: number,
  taskId: string | null = null,
) {
  // Browsers only allow sound that a tap has set up.
  unlockChime();
  await setActive(
    await api<Sprint>(KEY, {
      method: "POST",
      body: JSON.stringify({ kind, taskId, plannedMin }),
    }),
  );
}

export async function extendSprint(id: string, plannedMin: number) {
  unlockChime();
  await setActive(
    await api<Sprint>(KEY, {
      method: "PATCH",
      body: JSON.stringify({ id, plannedMin }),
    }),
  );
}

/** Ends the sprint now, or at `minutes` when the timer ran on by accident. */
export async function endSprint(id: string, minutes?: number) {
  const ended = await api<Sprint>(KEY, {
    method: "PATCH",
    body: JSON.stringify({ id, minutes }),
  });
  await setActive(null);
  void refreshTotals();
  return ended;
}

export async function correctSprint(id: string, minutes: number) {
  const row = await api<Sprint>(KEY, {
    method: "PATCH",
    body: JSON.stringify({ id, minutes }),
  });
  void refreshTotals();
  return row;
}

export function rateSprint(id: string, focusRating: number) {
  return api(KEY, {
    method: "PATCH",
    body: JSON.stringify({ id, focusRating }),
  });
}

export function useSprint() {
  const { data } = useSWR<{ active: Sprint | null }>(KEY, fetcher);
  return data?.active ?? null;
}

/** The time, ticking while `on` is true. Null before the first tick. */
export function useNow(on: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 500);
    // Phones pause timers in the background, so catch up at once on return.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [on]);
  return now;
}
