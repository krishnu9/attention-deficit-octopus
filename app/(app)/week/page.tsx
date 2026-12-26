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
  BusyButton,
  ErrorText,
  LoadError,
  PageHeader,
  Skeleton,
  btnGhost,
  card,
  input,
  label,
  sectionTitle,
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <PageHeader title="Week">Where did the time actually go?</PageHeader>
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
              ? `${dateWords(week, short)} – ${dateWords(addDays(week, 6), short)}`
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
      </div>

      {error ? (
        <LoadError
          message="Could not load this week."
          onRetry={() => retrySummary()}
        />
      ) : null}

      {summary ? (
        <>
          <dl className="grid gap-x-8 gap-y-6 rounded-3xl bg-tint p-6 sm:grid-cols-2 sm:p-8">
            <Fact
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
              name={summary.microDone === 1 ? "two-minute habit" : "two-minute habits"}
              hint="weekMicro"
            />
          </dl>

          <div className="grid items-start gap-5 md:grid-cols-2">
            <section className={card}>
              <h2 className={sectionTitle}>What helped</h2>
              {summary.helped.length ? (
                <ul className="mt-2 divide-y divide-border">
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
                <p className="mt-2 text-muted">
                  Close a day on Today, and what helped shows up here.
                </p>
              )}
            </section>

            <section className={card}>
              <h2 className={sectionTitle}>Good to know</h2>
              <div className="mt-2 space-y-3">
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
            </section>
          </div>
        </>
      ) : error ? null : (
        <Skeleton className="h-64 w-full rounded-3xl!" />
      )}

      <section className={card}>
        <h2 className={`${sectionTitle} flex items-center`}>
          Look back <Hint k="review" />
        </h2>
        <form
          key={`${week}-${review?.id ?? "new"}`}
          onSubmit={saveReview}
          onChange={() => setSaved("")}
          className="mt-3 space-y-4"
        >
          {questions.map(([key, question]) => (
            <label key={key} className="block space-y-1">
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
            <BusyButton busy={busy === "review"} disabled={!week} type="submit">
              Save
            </BusyButton>
            <span role="status" className="text-muted">
              {saved}
            </span>
          </div>
          <ErrorText>{actionError}</ErrorText>
        </form>
      </section>
    </div>
  );
}

function Fact({
  value,
  name,
  hint,
}: {
  value: string;
  name: string;
  hint?: HintKey;
}) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="flex items-center">
        {name}
        {hint ? <Hint k={hint} /> : null}
      </dt>
      <dd className="font-display text-4xl font-bold tracking-tight">
        {value}
      </dd>
    </div>
  );
}
