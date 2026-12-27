"use client";

import { useRef, useState } from "react";
import { mutate } from "swr";
import {
  api,
  dayPath,
  type DailyPlan,
  type DayContext,
  type Task,
} from "@/lib/client";
import { dumpLines, insertLine, joinDumps, removeLine } from "@/lib/dump";
import { Hint } from "@/components/hint";
import {
  ErrorText,
  btnGhost,
  btnQuiet,
  input,
  sectionTitle,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { dateWords } from "@/components/use-today";

type Undo = { text: string; index: number; raw: string; taskId?: string };

const refreshTasks = () =>
  mutate((key) => typeof key === "string" && key.startsWith("/api/v1/tasks"));

export function BrainDump({
  plan,
  leftover,
  savePlan,
}: {
  plan: DailyPlan;
  leftover: DayContext["leftoverDump"];
  savePlan: (patch: Partial<DailyPlan>) => Promise<void>;
}) {
  // Null means nothing unsaved, so text written elsewhere can show.
  const [draft, setDraft] = useState<string | null>(null);
  const [sorting, setSorting] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { busy, error, run } = useBusy();

  // Leaving the field saves it. That must not swallow the click that left it.
  const blocked = busy !== null && busy !== "save";
  const text = draft ?? plan.brainDump ?? "";
  const lines = dumpLines(text);

  async function store(next: string) {
    if (timer.current) clearTimeout(timer.current);
    setDraft(next);
    await savePlan({ brainDump: next });
    // Keep anything typed while this was saving.
    setDraft((current) => (current === next ? null : current));
  }

  function type(next: string) {
    setDraft(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => run("save", () => store(next)), 600);
  }

  const makeTask = (index: number, title: string) =>
    run(`line-${index}`, async () => {
      const task = await api<Task>("/api/v1/tasks", {
        method: "POST",
        body: JSON.stringify({ title, status: "inbox", createdBy: "human" }),
      });
      const raw = text.split("\n")[index];
      await store(removeLine(text, index));
      setUndo({
        text: `“${title}” is in your inbox.`,
        index,
        raw,
        taskId: task.id,
      });
      void refreshTasks();
    });

  const letGo = (index: number, title: string) =>
    run(`line-${index}`, async () => {
      const raw = text.split("\n")[index];
      await store(removeLine(text, index));
      setUndo({ text: `Let go of “${title}”.`, index, raw });
    });

  const takeBack = () =>
    run("undo", async () => {
      if (!undo) return;
      // Restore the words first, so a failure can never lose them.
      await store(insertLine(text, undo.index, undo.raw));
      setUndo(null);
      if (undo.taskId) {
        await api(`/api/v1/tasks/${undo.taskId}`, { method: "DELETE" });
        void refreshTasks();
      }
    });

  const bringForward = () =>
    run("leftover", async () => {
      if (!leftover) return;
      await store(joinDumps(text, leftover.text));
      // Only clear the earlier day once today has the text.
      await api("/api/v1/daily", {
        method: "POST",
        body: JSON.stringify({ date: leftover.date, brainDump: null }),
      });
      await mutate(dayPath(plan.date));
    });

  const showSorting = sorting && (lines.length > 0 || undo);
  const count = dumpLines(leftover?.text).length;

  return (
    <section>
      <div className="flex min-h-11 items-center justify-between gap-2">
        <h2 className={sectionTitle}>
          Brain dump <Hint k="brainDump" />
        </h2>
        {showSorting ? (
          <button
            className={`${btnGhost} shrink-0 whitespace-nowrap`}
            onClick={() => setSorting(false)}
          >
            Back to writing
          </button>
        ) : lines.length ? (
          <button
            className={`${btnGhost} shrink-0 whitespace-nowrap`}
            onClick={() => setSorting(true)}
          >
            Sort it
          </button>
        ) : null}
      </div>

      {showSorting ? (
        <ul className="mt-3 divide-y divide-rule">
          {lines.map((line) => (
            <li
              key={`${line.index}-${line.text}`}
              className="flex flex-wrap items-center gap-x-2 py-2"
            >
              <span className="min-w-40 flex-1 py-1 break-words">
                {line.text}
              </span>
              <span className="flex shrink-0">
                <button
                  className={btnGhost}
                  disabled={blocked}
                  aria-label={`Make “${line.text}” a task`}
                  onClick={() => makeTask(line.index, line.text)}
                >
                  Make a task
                </button>
                <button
                  className={btnQuiet}
                  disabled={blocked}
                  aria-label={`Let go of “${line.text}”`}
                  onClick={() => letGo(line.index, line.text)}
                >
                  Let go
                </button>
              </span>
            </li>
          ))}
          {lines.length === 0 ? (
            <li className="py-3 text-muted">All sorted. Your head is clear.</li>
          ) : null}
        </ul>
      ) : (
        <textarea
          aria-label="Brain dump"
          value={text}
          onChange={(event) => type(event.target.value)}
          onBlur={() => {
            if (draft !== null) void run("save", () => store(draft));
          }}
          rows={6}
          placeholder="Empty your head, one thought per line. Order doesn't matter."
          className={`${input} lined mt-3 resize-y`}
        />
      )}

      <div role="status" className="empty:hidden">
        {undo && showSorting ? (
          <p className="mt-2 flex flex-wrap items-center text-muted">
            {undo.text}
            <button className={btnQuiet} disabled={blocked} onClick={takeBack}>
              Undo
            </button>
          </p>
        ) : null}
      </div>
      {leftover && count && !showSorting ? (
        <button
          className={`${btnQuiet} -ml-2.5 mt-1 text-left`}
          disabled={blocked}
          onClick={bringForward}
        >
          Bring over {count} {count === 1 ? "line" : "lines"} from{" "}
          {dateWords(leftover.date, { weekday: "long" })}
        </button>
      ) : null}
      <ErrorText>{error}</ErrorText>
    </section>
  );
}
