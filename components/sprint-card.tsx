"use client";

import { useEffect, useState } from "react";
import type { Task } from "@/lib/client";
import { LONG_SPRINT_MINUTES, sprintMinutes } from "@/lib/sprints";
import { Hint } from "@/components/hint";
import { SavedInput, toMinutes } from "@/components/saved-input";
import {
  BusyButton,
  Card,
  btn,
  btnGhost,
  input,
  label,
} from "@/components/ui";
import type { useBusy } from "@/components/use-busy";
import type { useSprint } from "@/components/use-sprint";

const pad = (n: number) => String(n).padStart(2, "0");

function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

export function SprintCard({
  sprint,
  tasks,
  highlight,
  busy,
  run,
}: {
  sprint: ReturnType<typeof useSprint>;
  tasks: Task[];
  highlight: Task | undefined;
  busy: string | null;
  run: ReturnType<typeof useBusy>["run"];
}) {
  const [now, setNow] = useState<number | null>(null);
  const [realMinutes, setRealMinutes] = useState("");
  const { active, ended } = sprint;

  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [active]);

  const elapsed = active && now ? now - new Date(active.startedAt).getTime() : 0;
  const isLong = elapsed >= LONG_SPRINT_MINUTES * 60_000;
  const recorded = ended
    ? sprintMinutes(
        new Date(ended.startedAt),
        ended.endedAt ? new Date(ended.endedAt) : null,
      )
    : 0;

  // Time goes to the task the sprint began with, even if the highlight changed.
  const current = active ?? ended;
  const task = current
    ? tasks.find((item) => item.id === current.taskId)
    : highlight;

  async function correct(text: string) {
    let saved = false;
    await run("correct", async () => {
      await sprint.correct(toMinutes(text) ?? 0);
      saved = true;
    });
    return saved;
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={`${label} flex items-center`}>
            Sprint <Hint k="sprint" />
          </p>
          <p className="mt-1 font-mono text-3xl tabular-nums">
            {active ? clock(elapsed) : ended ? `${recorded} min` : "ready"}
          </p>
          <p className="mt-1 text-xs text-muted">
            {task?.title ?? "No task chosen"}
          </p>
        </div>
        {active && !isLong ? (
          <BusyButton
            busy={busy === "stop"}
            onClick={() => run("stop", () => sprint.stop())}
          >
            Stop
          </BusyButton>
        ) : null}
        {!active && !ended ? (
          <BusyButton
            busy={busy === "start"}
            disabled={!highlight || highlight.status === "done"}
            onClick={() =>
              run("start", () => sprint.start(highlight?.id ?? null))
            }
          >
            Start focus
          </BusyButton>
        ) : null}
      </div>

      {active && isLong ? (
        <form
          className="mt-4 border-t border-border pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            const minutes = toMinutes(realMinutes);
            if (minutes === null) return;
            run("stop", async () => {
              await sprint.stop(minutes);
              setRealMinutes("");
            });
          }}
        >
          <p className="text-sm">
            Still going? If the timer ran on without you, enter the time you
            really focused.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="number"
              min={0}
              required
              value={realMinutes}
              onChange={(event) => setRealMinutes(event.target.value)}
              placeholder="Minutes"
              aria-label="Minutes you really focused"
              className={`${input} w-28!`}
            />
            <BusyButton busy={busy === "stop"} className={btn}>
              Save time
            </BusyButton>
            <button
              type="button"
              disabled={busy === "stop"}
              className={btnGhost}
              onClick={() => run("stop", () => sprint.stop())}
            >
              Stop, it was all focus
            </button>
          </div>
        </form>
      ) : null}

      {ended ? (
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-border pt-4">
          <label>
            <span className={label}>Fix minutes</span>
            <SavedInput
              key={ended.id}
              type="number"
              min={0}
              value={String(recorded)}
              onSave={correct}
              className={`${input} mt-1 block w-24!`}
            />
          </label>
          <div>
            <p className={label}>How focused were you? (optional)</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  className={btnGhost}
                  disabled={busy === "rate"}
                  aria-label={`Focus ${score} of 5`}
                  onClick={() => run("rate", () => sprint.rate(score))}
                >
                  {score}
                </button>
              ))}
              <button
                type="button"
                className={btnGhost}
                onClick={sprint.dismiss}
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
