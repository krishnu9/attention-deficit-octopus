"use client";

import { useState } from "react";
import type { Task } from "@/lib/client";
import { suggestSteps } from "@/lib/steps";
import { BusyButton, btnGhost, btnQuiet, input, label } from "@/components/ui";
import { Hint } from "@/components/hint";

/** Shows only the next tiny step of a task, and makes it smaller on request. */
export function FirstStep({
  task,
  busy,
  onSave,
}: {
  task: Pick<Task, "title" | "firstStep">;
  busy: boolean;
  onSave: (firstStep: string | null) => Promise<void>;
}) {
  const [choosing, setChoosing] = useState<"smaller" | "next" | null>(null);
  const [own, setOwn] = useState("");
  const steps = suggestSteps(task.title);
  const at = task.firstStep ? steps.indexOf(task.firstStep) : -1;
  const smaller = at >= 0 ? steps[at + 1] : undefined;

  async function save(step: string | null) {
    await onSave(step);
    setOwn("");
    setChoosing(null);
  }

  if (task.firstStep && !choosing) {
    return (
      <div>
        <p className={`${label} flex items-center`}>
          Just start with <Hint k="firstStep" />
        </p>
        <p className="mt-1.5 max-w-xl text-2xl font-medium leading-snug sm:text-[1.75rem]">
          {task.firstStep}
        </p>
        <div className="-ml-2.5 mt-1 flex flex-wrap sm:mt-3">
          <button
            className={btnQuiet}
            disabled={busy}
            onClick={() =>
              smaller ? void save(smaller) : setChoosing("smaller")
            }
          >
            Make it smaller
          </button>
          <button
            className={btnQuiet}
            disabled={busy}
            onClick={() => setChoosing("next")}
          >
            Did that, what&apos;s next?
          </button>
        </div>
      </div>
    );
  }

  // After a finished step the person knows best what comes next.
  // At the smallest suggestion, only their own words can go smaller.
  const offers = choosing === "next" || at >= 0 ? [] : steps;

  return (
    <div>
      <p className={`${label} flex items-center`}>
        {choosing === "next"
          ? "Nice. What is the next tiny step?"
          : choosing === "smaller"
            ? "What is an even smaller step?"
            : "What is one tiny step to start?"}
        <Hint k="firstStep" />
      </p>
      {offers.length ? (
        <div className="mt-3 flex flex-col items-start gap-3">
          {offers.map((step) => (
            <button
              key={step}
              disabled={busy}
              className={`${btnGhost} justify-start! text-left`}
              onClick={() => save(step)}
            >
              {step}
            </button>
          ))}
        </div>
      ) : null}
      <form
        className="mt-4 flex max-w-xl gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (own.trim()) void save(own.trim());
        }}
      >
        <input
          value={own}
          onChange={(event) => setOwn(event.target.value)}
          aria-label="Your own tiny step"
          placeholder={
            offers.length ? "Or write your own" : "Two minutes or less"
          }
          autoFocus={Boolean(choosing)}
          className={input}
        />
        <BusyButton className={btnGhost} busy={busy} disabled={!own.trim()}>
          Use
        </BusyButton>
      </form>
      {choosing ? (
        <button
          className={`${btnQuiet} -ml-2.5 mt-1`}
          disabled={busy}
          onClick={() =>
            choosing === "next" ? void save(null) : setChoosing(null)
          }
        >
          {choosing === "next" ? "Carry on without one" : "Keep the step I had"}
        </button>
      ) : null}
    </div>
  );
}
