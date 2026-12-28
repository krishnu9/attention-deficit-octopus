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
  Skeleton,
  bigTitle,
  btnGhost,
  input,
  label,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { dateWords, useToday } from "@/components/use-today";
import { WeekChart } from "@/components/week-chart";

const short = { month: "short", day: "numeric" } as const;

const questions = [
  ["wentWell", "What went well?"],
  ["didntGoWell", "What got in the way?"],
  ["nextFocus", "One thing to focus on next week"],
] as const;

export default function WeekPage() {
  const date = useToday();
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
        <div className="mt-8 min-h-[30rem] sm:mt-10">
          {summary ? (
            <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
              <div className="lg:order-last lg:self-end">
                <p className={bigTitle}>{duration(summary.sprintMinutes)}</p>
                <p className="mt-2 text-lg">
                  {summary.sprints
                    ? `of real focus, in ${summary.sprints} ${summary.sprints === 1 ? "timer" : "timers"}`
                    : "of focus. A week can go like that."}
                  <Hint k="weekFocus" />
                </p>
                <ul className="mt-6 space-y-2 text-lg empty:hidden">
                  {summary.tasksDone ? (
                    <li>
                      {summary.tasksDone}{" "}
                      {summary.tasksDone === 1 ? "task" : "tasks"} done
                    </li>
                  ) : null}
                  {summary.highlightsDone ? (
                    <li>
                      {summary.highlightsDone} of {summary.highlightsSet}{" "}
                      {summary.highlightsSet === 1 ? "highlight" : "highlights"}{" "}
                      done
                      <Hint k="weekHighlights" />
                    </li>
                  ) : null}
                  {summary.microDone ? (
                    <li>
                      {summary.microDone}{" "}
                      {summary.microDone === 1
                        ? "two-minute habit"
                        : "two-minute habits"}
                      <Hint k="weekMicro" />
                    </li>
                  ) : null}
                </ul>
              </div>
              <WeekChart days={summary.days} today={date} />
            </div>
          ) : error ? (
            <LoadError
              message="Could not load this week."
              onRetry={() => retrySummary()}
            />
          ) : (
            <Skeleton className="h-72 w-full sm:h-96" />
          )}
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
