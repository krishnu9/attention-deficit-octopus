"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import {
  api,
  fetcher,
  today,
  type DailyPlan,
  type Task,
} from "@/lib/client";
import {
  BusyButton,
  Card,
  LoadError,
  Skeleton,
  Spinner,
  btn,
  btnGhost,
  input,
  label,
} from "@/components/ui";
import { Hint } from "@/components/hint";
import { SprintCard } from "@/components/sprint-card";
import { useBusy } from "@/components/use-busy";
import { useSprint } from "@/components/use-sprint";
import { LONG_SPRINT_MINUTES } from "@/lib/sprints";

export default function TodayPage() {
  const [date, setDate] = useState("");
  const {
    data: plan,
    mutate: mutatePlan,
    isLoading,
    error: planError,
  } = useSWR<DailyPlan>(date ? `/api/v1/daily?date=${date}` : null, fetcher);
  const {
    data: tasks = [],
    mutate: mutateTasks,
    error: tasksError,
  } = useSWR<Task[]>("/api/v1/tasks", fetcher);
  const sprint = useSprint();

  const [overwhelm, setOverwhelm] = useState(false);
  const [dateLabel, setDateLabel] = useState("");
  const { busy, error, run } = useBusy();

  useEffect(() => {
    // Next 16 rejects new Date() during prerender, so defer the clock until mount.
    const syncDate = () => {
      setDate(today());
      setDateLabel(
        new Date().toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
      );
    };
    syncDate();
    // An installed app can stay open overnight. Move to the new day on return.
    document.addEventListener("visibilitychange", syncDate);
    return () => {
      document.removeEventListener("visibilitychange", syncDate);
    };
  }, []);

  const open = tasks.filter(
    (task) => task.status === "inbox" || task.status === "active",
  );
  const highlight = tasks.find((task) => task.id === plan?.highlightTaskId);
  const highlightDone = highlight?.status === "done";

  async function savePlan(patch: Partial<DailyPlan>) {
    if (!plan) return;
    mutatePlan({ ...plan, ...patch }, false);
    try {
      await api("/api/v1/daily", {
        method: "POST",
        body: JSON.stringify({ date, ...patch }),
      });
      mutatePlan();
    } catch (caught) {
      mutatePlan();
      throw caught;
    }
  }

  const dumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const microTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleSave(
    timer: typeof dumpTimer,
    kind: "dump" | "micro",
    patch: Partial<DailyPlan>,
  ) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => run(kind, () => savePlan(patch)), 600);
  }

  function flushSave(
    timer: typeof dumpTimer,
    kind: "dump" | "micro",
    patch: Partial<DailyPlan>,
  ) {
    if (timer.current) clearTimeout(timer.current);
    run(kind, () => savePlan(patch));
  }

  async function pickForMe() {
    await run("pick", async () => {
      const task = await api<Task | null>(
        `/api/v1/pick${plan?.energy ? `?energy=${plan.energy}` : ""}`,
      );
      if (task) await savePlan({ highlightTaskId: task.id });
    });
  }

  async function completeHighlight() {
    if (!highlight) return;
    await run("done", async () => {
      // A long sprint may be a forgotten one, so leave it to ask for the real time.
      const { active } = sprint;
      if (
        active?.taskId === highlight.id &&
        Date.now() - new Date(active.startedAt).getTime() <
          LONG_SPRINT_MINUTES * 60_000
      ) {
        await sprint.stop();
      }
      await api(`/api/v1/tasks/${highlight.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "done" }),
      });
      // Keep the completed task visible so the picker cannot overwrite the day.
      mutateTasks(
        (list = []) =>
          list.map((task) =>
            task.id === highlight.id ? { ...task, status: "done" } : task,
          ),
        false,
      );
      mutateTasks();
      mutatePlan();
    });
  }

  if (!date || (isLoading && !plan)) return <TodaySkeleton />;
  if (!plan) {
    return (
      <LoadError
        message={
          planError ? "Could not load today's plan." : "Today's plan is empty."
        }
        onRetry={() => mutatePlan()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted sm:hidden">
            {dateLabel}
          </p>
          <h1 className="text-2xl font-semibold">Today</h1>
        </div>
        <div className="flex items-center">
          <button className={btnGhost} onClick={() => setOverwhelm((v) => !v)}>
            {overwhelm ? "Exit overwhelm" : "Overwhelm mode"}
          </button>
          <Hint k="overwhelm" />
        </div>
      </header>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Card>
        <div className="flex items-center justify-between gap-1">
          <div className={`${label} flex items-center`}>
            {overwhelm ? "One thing" : "1 · Today's highlight"}
            <Hint k="highlight" />
          </div>
          {!highlight ? (
            <div className="flex items-center">
              <BusyButton
                busy={busy === "pick"}
                className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-fg"
                onClick={pickForMe}
              >
                {busy === "pick" ? "Picking" : "Pick for me"}
              </BusyButton>
              <Hint k="pickForMe" />
            </div>
          ) : null}
        </div>

        {!highlight && !tasksError && !overwhelm ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-border pb-3">
            <span className={`${label} flex items-center`}>
              Energy <Hint k="energy" />
            </span>
            {(["low", "med", "high"] as const).map((energy) => (
              <button
                key={energy}
                disabled={busy === "energy"}
                onClick={() => run("energy", () => savePlan({ energy }))}
                className={`${plan.energy === energy ? btn : btnGhost} disabled:opacity-40`}
              >
                {energy}
              </button>
            ))}
            {busy === "energy" ? <Spinner className="text-muted" /> : null}
          </div>
        ) : null}

        {highlightDone && highlight ? (
          <div className="mt-3">
            <p className="text-lg font-medium text-muted">{highlight.title}</p>
            <p className="mt-1 text-xs uppercase tracking-wide text-muted">
              Done today
            </p>
            <div className="mt-4">
              <BusyButton
                className={btnGhost}
                busy={busy === "change"}
                onClick={() =>
                  run("change", () => savePlan({ highlightTaskId: null }))
                }
              >
                Change highlight
              </BusyButton>
            </div>
          </div>
        ) : highlight ? (
          <div className="mt-3">
            <p className="text-lg font-medium">{highlight.title}</p>
            {highlight.firstStep ? (
              <p className="mt-1 text-sm text-muted">
                First step: {highlight.firstStep}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <BusyButton busy={busy === "done"} onClick={completeHighlight}>
                {busy === "done" ? "Saving" : "Mark done"}
              </BusyButton>
              <BusyButton
                className={btnGhost}
                busy={busy === "change"}
                onClick={() =>
                  run("change", () => savePlan({ highlightTaskId: null }))
                }
              >
                Change
              </BusyButton>
            </div>
          </div>
        ) : tasksError ? (
          <div className="mt-3">
            <LoadError
              message="Could not load tasks."
              onRetry={() => mutateTasks()}
            />
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {open.slice(0, 6).map((task) => (
              <button
                key={task.id}
                disabled={busy === "pick"}
                onClick={() =>
                  run("pick", () => savePlan({ highlightTaskId: task.id }))
                }
                className="block w-full rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors hover:border-fg/40 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
              >
                <span className="mr-2 text-xs uppercase text-muted">
                  {task.bucket}
                </span>
                {task.title}
              </button>
            ))}
            {open.length === 0 ? (
              <p className="text-sm text-muted">
                No open tasks. Capture some in Inbox.
              </p>
            ) : null}
          </div>
        )}
      </Card>

      {!overwhelm ? (
        <>
          <Card>
            <div className={`${label} flex items-center`}>
              2 · Brain dump <Hint k="brainDump" />
              {busy === "dump" ? (
                <span className="ml-2 normal-case tracking-normal">Saving…</span>
              ) : null}
            </div>
            <textarea
              aria-label="Brain dump"
              key={`${plan.id}-dump`}
              defaultValue={plan.brainDump ?? ""}
              onChange={(event) =>
                scheduleSave(dumpTimer, "dump", {
                  brainDump: event.target.value,
                })
              }
              onBlur={(event) =>
                flushSave(dumpTimer, "dump", {
                  brainDump: event.target.value,
                })
              }
              rows={4}
              placeholder="Empty your head. No order needed."
              className={`${input} mt-2 resize-y`}
            />
          </Card>

          <Card>
            <div className={`${label} flex items-center`}>
              3 · Micro-commitment (2 minutes) <Hint k="micro" />
            </div>
            <div className="mt-2 flex gap-2">
              <input
                aria-label="Micro-commitment"
                key={`${plan.id}-micro`}
                defaultValue={plan.microCommitment ?? ""}
                onChange={(event) =>
                  scheduleSave(microTimer, "micro", {
                    microCommitment: event.target.value,
                  })
                }
                onBlur={(event) =>
                  flushSave(microTimer, "micro", {
                    microCommitment: event.target.value,
                  })
                }
                placeholder="One tiny step toward a habit"
                className={input}
              />
              <BusyButton
                className={plan.microDone ? btn : btnGhost}
                busy={busy === "micro" || busy === "microDone"}
                onClick={() =>
                  run("microDone", () => savePlan({ microDone: !plan.microDone }))
                }
              >
                {plan.microDone ? "Done" : "Not yet"}
              </BusyButton>
            </div>
          </Card>
        </>
      ) : null}

      <SprintCard
        sprint={sprint}
        tasks={tasks}
        highlight={highlight}
        busy={busy}
        run={run}
      />
    </div>
  );
}

function TodaySkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  );
}
