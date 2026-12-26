"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { api, fetcher, type Sprint } from "@/lib/client";

/** The focus sprint: running, or just ended and waiting for an optional rating. */
export function useSprint() {
  const { data, mutate } = useSWR<{ active: Sprint | null }>(
    "/api/v1/sprints",
    fetcher,
  );
  const { mutate: mutateAll } = useSWRConfig();
  const [ended, setEnded] = useState<Sprint | null>(null);
  const active = data?.active ?? null;

  async function update(
    id: string,
    body: { minutes?: number; focusRating?: number },
  ) {
    const row = await api<Sprint>("/api/v1/sprints", {
      method: "PATCH",
      body: JSON.stringify({ id, ...body }),
    });
    // Sprint time also shows on the task and in the week.
    mutateAll(
      (key) =>
        typeof key === "string" &&
        (key.startsWith("/api/v1/tasks") || key.startsWith("/api/v1/summary")),
    );
    return row;
  }

  return {
    active,
    ended,
    async start(taskId: string | null) {
      await api("/api/v1/sprints", {
        method: "POST",
        body: JSON.stringify({ kind: "focus", taskId }),
      });
      setEnded(null);
      await mutate();
    },
    /** Ends the sprint now, or at `minutes` when the clock ran on. */
    async stop(minutes?: number) {
      if (!active) return;
      setEnded(await update(active.id, { minutes }));
      await mutate({ active: null }, false);
    },
    async correct(minutes: number) {
      if (ended) setEnded(await update(ended.id, { minutes }));
    },
    async rate(focusRating: number) {
      if (!ended) return;
      await update(ended.id, { focusRating });
      setEnded(null);
    },
    dismiss: () => setEnded(null),
  };
}
