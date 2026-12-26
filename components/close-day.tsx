"use client";

import { useState } from "react";
import { addDays } from "@/lib/time";
import { duration } from "@/lib/countdown";
import { scoreTasks } from "@/lib/statistics";
import type { DailyPlan, DayContext, Task } from "@/lib/client";
import { api } from "@/lib/client";
import { FullScreen } from "@/components/full-screen";
import { Octopus } from "@/components/octopus";
import {
  BusyButton,
  ErrorText,
  btn,
  btnGhost,
  btnQuiet,
  choice,
  input,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";

const HELPERS = [
  "A tiny first step",
  "A short timer",
  "Music or noise",
  "Moving around",
  "Someone nearby",
  "Taking a break",
];
const TOMORROW_CHOICES = 4;

const heading =
  "font-display text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl";

/** Three short screens: what happened, what helped, and one thing for tomorrow. */
export function CloseDay({
  plan,
  day,
  open,
  onClose,
  onSaved,
}: {
  plan: DailyPlan;
  day: DayContext | undefined;
  open: Task[];
  onClose: () => void;
  onSaved: () => Promise<unknown>;
}) {
  const [step, setStep] = useState(0);
  const [helped, setHelped] = useState<string[]>([]);
  const [words, setWords] = useState(plan.whatHelped ?? "");
  const { busy, error, run } = useBusy();

  const facts = [
    ...(day?.tasksDone ?? []).map((task) => task.title),
    ...(day?.focusMinutes ? [`${duration(day.focusMinutes)} of focus`] : []),
    ...(plan.microDone && plan.microCommitment
      ? [plan.microCommitment]
      : []),
  ];
  const ranked = scoreTasks(open).map((row) => row.task);
  // The task from today leads, because it is the easiest one to resume.
  const choices = [
    ...ranked.filter((task) => task.id === plan.highlightTaskId),
    ...ranked.filter((task) => task.id !== plan.highlightTaskId),
  ].slice(0, TOMORROW_CHOICES);

  const save = (tomorrowId: string | null) =>
    run(tomorrowId ?? "later", async () => {
      const post = (body: object) =>
        api("/api/v1/daily", { method: "POST", body: JSON.stringify(body) });
      if (tomorrowId) {
        await post({
          date: addDays(plan.date, 1),
          highlightTaskId: tomorrowId,
        });
      }
      await post({
        date: plan.date,
        whatHelped:
          [...helped, words.trim()].filter(Boolean).join(", ") || null,
        closed: true,
      });
      await onSaved();
      onClose();
    });

  return (
    <FullScreen label="Close the day" onClose={onClose}>
      <div className="mx-auto flex min-h-full max-w-xl flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <p className="text-muted">Step {step + 1} of 3</p>
          <button className={btnQuiet} onClick={onClose}>
            Not yet
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center py-8">
          {step === 0 ? (
            <>
              <Octopus
                mood={facts.length ? "happy" : "sleepy"}
                className="h-20 w-20"
              />
              <h2 className={`${heading} mt-5`}>
                {facts.length ? "Here's what you did." : "You showed up."}
              </h2>
              {facts.length ? (
                <ul className="mt-5 space-y-2 text-lg">
                  {facts.map((fact, index) => (
                    <li key={index} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent"
                      />
                      {fact}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-lg text-muted">
                  Some days are like this. Nothing to make up for.
                </p>
              )}
              <button
                className={`${btn} mt-9 self-start`}
                onClick={() => setStep(1)}
              >
                Next
              </button>
            </>
          ) : step === 1 ? (
            <>
              <h2 className={heading}>What helped today?</h2>
              <p className="mt-3 text-lg text-muted">
                Even a little. You&apos;ll see these on your Week page.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {HELPERS.map((name) => (
                  <button
                    key={name}
                    className={choice}
                    aria-pressed={helped.includes(name)}
                    onClick={() =>
                      setHelped((list) =>
                        list.includes(name)
                          ? list.filter((item) => item !== name)
                          : [...list, name],
                      )
                    }
                  >
                    {name}
                  </button>
                ))}
              </div>
              <input
                value={words}
                onChange={(event) => setWords(event.target.value)}
                aria-label="What helped, in your words"
                placeholder="Something else"
                className={`${input} mt-3`}
              />
              <button
                className={`${btn} mt-9 self-start`}
                onClick={() => setStep(2)}
              >
                {helped.length || words.trim() ? "Next" : "Skip"}
              </button>
            </>
          ) : (
            <>
              <h2 className={heading}>One thing for tomorrow?</h2>
              <p className="mt-3 text-lg text-muted">
                It will be waiting, so the morning has one less decision.
              </p>
              <div className="mt-6 grid gap-2">
                {choices.map((task) => (
                  <BusyButton
                    key={task.id}
                    className={`${btnGhost} justify-start! text-left`}
                    busy={busy === task.id}
                    disabled={Boolean(busy)}
                    onClick={() => save(task.id)}
                  >
                    {task.title}
                  </BusyButton>
                ))}
              </div>
              <BusyButton
                className={`${choices.length ? btnQuiet : btn} mt-4 self-start ${choices.length ? "-ml-2.5" : ""}`}
                busy={busy === "later"}
                disabled={Boolean(busy)}
                onClick={() => save(null)}
              >
                {choices.length ? "Decide tomorrow" : "Close the day"}
              </BusyButton>
            </>
          )}
          <ErrorText>{error}</ErrorText>
        </div>
      </div>
    </FullScreen>
  );
}
