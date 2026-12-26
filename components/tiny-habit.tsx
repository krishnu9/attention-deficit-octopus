"use client";

import { useRef, useState } from "react";
import type { DailyPlan } from "@/lib/client";
import { Hint } from "@/components/hint";
import {
  ErrorText,
  card,
  choice,
  input,
  sectionTitle,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";

export function TinyHabit({
  plan,
  savePlan,
}: {
  plan: DailyPlan;
  savePlan: (patch: Partial<DailyPlan>) => Promise<void>;
}) {
  // Null means nothing unsaved, so text written elsewhere can show.
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { error, run } = useBusy();
  const text = draft ?? plan.microCommitment ?? "";

  const store = (next: string) =>
    run("save", async () => {
      if (timer.current) clearTimeout(timer.current);
      await savePlan({ microCommitment: next });
      setDraft((current) => (current === next ? null : current));
    });

  return (
    <section className={card}>
      <h2 className={`${sectionTitle} flex min-h-11 items-center`}>
        Two-minute habit <Hint k="micro" />
      </h2>
      <input
        aria-label="Two-minute habit"
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => store(next), 600);
        }}
        onBlur={() => {
          if (draft !== null) void store(draft);
        }}
        placeholder="Drink a glass of water"
        className={`${input} mt-3`}
      />
      {text.trim() || plan.microDone ? (
        <button
          className={`${choice} mt-3 w-full`}
          aria-pressed={plan.microDone}
          onClick={() =>
            run("done", () => savePlan({ microDone: !plan.microDone }))
          }
        >
          {plan.microDone ? "Done today" : "Mark done"}
        </button>
      ) : null}
      <ErrorText>{error}</ErrorText>
    </section>
  );
}
