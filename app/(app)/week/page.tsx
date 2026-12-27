"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  api,
  currentMonday,
  fetcher,
  type Review,
  type Summary,
} from "@/lib/client";
import { duration } from "@/lib/countdown";
import type { HintKey } from "@/lib/hints";
import { addDays } from "@/lib/time";
import { Hint } from "@/components/hint";
import { Icon } from "@/components/icons";
import {
  Below,
  BusyButton,
  ErrorText,
  LoadError,
  PageHeader,
  Section,
  btnGhost,
  input,
  label,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { dateWords } from "@/components/use-today";

const short = { month: "short", day: "numeric" } as const;

const questions = [
  ["wentWell", "What went well?"],
  ["didntGoWell", "What got in the way?"],
  ["nextFocus", "One thing to focus on next week"],
] as const;

export default function WeekPage() {
  const [thisWeek, setThisWeek] = useState("");
  const [week, setWeek] = useState("");
  useEffect(() => {
    // Deferred so prerender never evaluates new Date().
    /* eslint-disable react-hooks/set-state-in-effect */
    setThisWeek(currentMonday());
    setWeek(currentMonday());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  const {
    data: summary,
    error,
    mutate: retrySummary,
  } = useSWR<Summary>(week ? `/api/v1/summary?week=${week}` : null, fetcher);
  const { data: review, mutate: mutateReview } = useSWR<Review | null>(
    week ? `/api/v1/review?week=${week}` : null,
    fetcher,
  );
  const { busy, error: actionError, run } = useBusy();
  const [saved, setSaved] = useState("");

  function move(days: number) {
    setSaved("");
    setWeek(addDays(week, days));
  }

  async function saveReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaved("");
    await run("review", async () => {
      await api("/api/v1/review", {
        method: "POST",
        body: JSON.stringify({
          weekStart: week,
          ...Object.fromEntries(questions.map(([key]) => [key, form.get(key)])),
        }),
      });
      await mutateReview();
      setSaved("Saved.");
    });
  }

  return (
    <>
      <PageHeader
        title="Week"
        note="Where did the time actually go?"
        aside={
          <div className="flex items-center gap-2">
            <button
              className={`${btnGhost} px-2.5!`}
              aria-label="Previous week"
              disabled={!week}
              onClick={() => move(-7)}
            >
              <Icon name="back" className="h-5 w-5" />
            </button>
            <p
              aria-live="polite"
              className="min-w-36 text-center font-semibold tabular-nums"
            >
              {week
                ? `${dateWords(week, short)} to ${dateWords(addDays(week, 6), short)}`
                : ""}
            </p>
            <button
              className={`${btnGhost} px-2.5!`}
              aria-label="Next week"
              disabled={!week || week >= thisWeek}
              onClick={() => move(7)}
            >
              <Icon name="forward" className="h-5 w-5" />
            </button>
          </div>
        }
      >
        <div className="mt-9 min-h-64 sm:mt-12 lg:min-h-36">
          {summary ? (
            <dl className="grid grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-8 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] lg:items-end">
              <Fact
                big
                value={duration(summary.sprintMinutes)}
                name={`of focus, in ${summary.sprints} ${summary.sprints === 1 ? "timer" : "timers"}`}
                hint="weekFocus"
              />
              <Fact
                value={String(summary.highlightsDone)}
                name={`of ${summary.highlightsSet} highlights done`}
                hint="weekHighlights"
              />
              <Fact
                value={String(summary.tasksDone)}
                name={summary.tasksDone === 1 ? "task done" : "tasks done"}
              />
              <Fact
                value={String(summary.microDone)}
                name={
                  summary.microDone === 1
                    ? "two-minute habit"
                    : "two-minute habits"
                }
                hint="weekMicro"
              />
            </dl>
          ) : error ? (
            <LoadError
              message="Could not load this week."
              onRetry={() => retrySummary()}
            />
          ) : null}
        </div>
      </PageHeader>

      <Below>
        {summary ? (
          <>
            <Section title="What helped">
              {summary.helped.length ? (
                <ul className="-mt-2.5 divide-y divide-rule text-lg">
                  {summary.helped.map((entry) => (
                    <li key={entry.date} className="flex gap-4 py-2.5">
                      <span className="w-10 shrink-0 text-muted">
                        {dateWords(entry.date, { weekday: "short" })}
                      </span>
                      <span className="min-w-0 break-words">{entry.text}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">
                  Close a day on Today, and what helped shows up here.
                </p>
              )}
            </Section>

            <Section title="Good to know">
              <div className="max-w-2xl space-y-3 text-lg">
                <p>
                  {summary.estimateMin && summary.actualMin
                    ? `You guessed ${duration(summary.estimateMin)} for finished tasks and spent ${duration(summary.actualMin)}.`
                    : "Add a guess in minutes to a task, and compare it here with the time it took."}
                  <Hint k="weekEstimate" />
                </p>
                {summary.urgentShare ? (
                  <p>
                    {Math.round(summary.urgentShare * 100)}% of what you
                    finished was a must.
                    {summary.urgentShare > 0.6
                      ? " Try keeping one small slot for something you want to do."
                      : ""}
                    <Hint k="weekUrgent" />
                  </p>
                ) : null}
              </div>
            </Section>
          </>
        ) : null}

        <Section title="Look back" hint={<Hint k="review" />}>
          <form
            key={`${week}-${review?.id ?? "new"}`}
            onSubmit={saveReview}
            onChange={() => setSaved("")}
            className="max-w-2xl space-y-5"
          >
            {questions.map(([key, question]) => (
              <label key={key} className="block space-y-1.5">
                <span className={label}>{question}</span>
                <textarea
                  name={key}
                  rows={2}
                  defaultValue={review?.[key] ?? ""}
                  className={`${input} resize-y`}
                />
              </label>
            ))}
            <div className="flex items-center gap-3">
              <BusyButton
                busy={busy === "review"}
                disabled={!week}
                type="submit"
              >
                Save
              </BusyButton>
              <span role="status" className="text-muted">
                {saved}
              </span>
            </div>
            <ErrorText>{actionError}</ErrorText>
          </form>
        </Section>
      </Below>
    </>
  );
}

function Fact({
  value,
  name,
  hint,
  big = false,
}: {
  value: string;
  name: string;
  hint?: HintKey;
  /** The one figure that leads. */
  big?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col-reverse justify-end ${big ? "max-lg:col-span-3" : ""}`}
    >
      <dt className={`mt-1 ${big ? "text-lg" : "leading-snug"}`}>
        {name}
        {hint ? <Hint k={hint} /> : null}
      </dt>
      <dd
        className={`display leading-none ${big ? "text-7xl sm:text-8xl" : "text-5xl"}`}
      >
        {value}
      </dd>
    </div>
  );
}
