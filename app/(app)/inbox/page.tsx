"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, type Project, type Task } from "@/lib/client";
import { CaptureForm } from "@/components/capture-form";
import { Hint } from "@/components/hint";
import { Icon } from "@/components/icons";
import { Octopus } from "@/components/octopus";
import { TaskEditor } from "@/components/task-editor";
import {
  Below,
  ErrorText,
  LoadError,
  PageHeader,
  Section,
  Skeleton,
  btn,
  btnGhost,
  btnQuiet,
  sectionTitle,
} from "@/components/ui";
import { usePendingCaptures } from "@/components/use-offline";
import { useTasks } from "@/components/use-tasks";
import { useWide } from "@/components/use-wide";

export default function InboxPage() {
  const {
    inbox,
    active,
    someday,
    isLoading,
    loadError,
    error,
    refresh,
    save,
    remove,
  } = useTasks();
  const pending = usePendingCaptures();
  const wide = useWide();
  const [editing, setEditing] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Task | null>(null);

  async function complete(task: Task) {
    if (await save(task.id, { status: "done" })) setCompleted(task);
  }

  async function undoComplete(task: Task) {
    if (await save(task.id, { status: task.status })) setCompleted(null);
  }

  // A wide screen keeps one task open beside the list, so sorting is one press
  // for each. When a task moves on, the next in line takes its place.
  const everything = [...inbox, ...active, ...someday];
  const shown = wide
    ? (everything.find((task) => task.id === editing) ?? inbox[0] ?? active[0])
    : undefined;

  function setStatus(task: Task, status: Task["status"]) {
    if (task.id === editing) {
      const next = inbox[inbox.indexOf(task) + 1];
      setEditing(task.status === "inbox" && next ? next.id : null);
    }
    void save(task.id, { status });
  }

  const move = (task: Task, status: Task["status"], name: string) => (
    <button
      type="button"
      className={
        status === "someday"
          ? btnQuiet
          : wide && status === "active"
            ? btn
            : btnGhost
      }
      aria-label={`${name}: ${task.title}`}
      onClick={() => setStatus(task, status)}
    >
      {name}
    </button>
  );

  const actions = (task: Task) =>
    task.status === "inbox" ? (
      <>
        {move(task, "active", "I'll do this")}
        {move(task, "someday", "Someday")}
      </>
    ) : task.status === "someday" ? (
      move(task, "inbox", "Bring back")
    ) : null;

  const rows = (tasks: Task[]) => (
    <ul>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          chosen={shown?.id === task.id}
          open={!wide && editing === task.id}
          onToggle={() =>
            setEditing(!wide && editing === task.id ? null : task.id)
          }
          onComplete={() => complete(task)}
          onSave={save}
          onDelete={remove}
        >
          {wide ? null : actions(task)}
        </TaskRow>
      ))}
    </ul>
  );

  const empty = !isLoading && !loadError && !inbox.length && !active.length;

  return (
    <>
      <PageHeader
        title="Inbox"
        note="Catch it now. Decide later."
        hint={<Hint k="inbox" />}
      >
        <div className="mt-7 max-w-3xl">
          <CaptureForm />
        </div>
      </PageHeader>

      <Below>
        {loadError ? (
          <LoadError message="Could not load tasks." onRetry={refresh} />
        ) : null}
        <ErrorText>{error}</ErrorText>

        {completed ? (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl bg-wash py-1.5 pl-4 pr-1.5"
          >
            <span className="min-w-0 break-words">Done: {completed.title}</span>
            <button
              type="button"
              className={btnQuiet}
              onClick={() => undoComplete(completed)}
            >
              Undo
            </button>
          </div>
        ) : null}

        {pending.length > 0 ? (
          <Section title="Saved on this device">
            <ul className="space-y-2 text-lg">
              {pending.map((item) => (
                <li key={item.id}>{item.title}</li>
              ))}
            </ul>
            <p className="mt-3 text-muted">
              These go to your inbox when you are back online.
            </p>
          </Section>
        ) : null}

        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : null}

        {empty ? (
          <section className="flex items-center gap-6 py-6">
            <Octopus mood="happy" className="h-28 w-28 shrink-0" />
            <p className="max-w-sm text-xl">
              Nothing waiting. Write down whatever pops up.
            </p>
          </section>
        ) : null}

        <div className="grid items-start gap-x-14 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div className="space-y-12">
            {inbox.length ? (
              <section>
                <h2 className={`${sectionTitle} mb-2`}>New</h2>
                {rows(inbox)}
              </section>
            ) : null}

            {active.length ? (
              <section>
                <h2 className={`${sectionTitle} mb-2`}>
                  Ready
                  <Hint k="activate" />
                </h2>
                {rows(active)}
              </section>
            ) : null}

            {someday.length ? (
              <details>
                <summary className={sectionTitle}>Someday</summary>
                <p className="mb-2 mt-1 text-muted">
                  Parked here so you don&apos;t have to hold on to it.
                </p>
                {rows(someday)}
              </details>
            ) : null}
          </div>

          {shown ? (
            <section
              aria-label="Chosen task"
              className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[1.25rem] bg-wash p-6"
            >
              <h2 className="display text-3xl leading-tight">{shown.title}</h2>
              <div className="mb-6 mt-4 flex flex-wrap gap-2 empty:hidden">
                {actions(shown)}
              </div>
              <TaskEditor
                key={shown.id}
                task={shown}
                onSave={save}
                onDelete={remove}
              />
            </section>
          ) : null}
        </div>
      </Below>
    </>
  );
}

function TaskRow({
  task,
  open,
  chosen,
  children,
  onToggle,
  onComplete,
  onSave,
  onDelete,
}: {
  task: Task;
  open: boolean;
  /** Shown beside the list, on a wide screen. */
  chosen: boolean;
  children: React.ReactNode;
  onToggle: () => void;
  onComplete: () => void;
  onSave: (id: string, patch: Partial<Task>) => Promise<boolean>;
  onDelete: (id: string) => void;
}) {
  return (
    <li
      className={`-mx-3 rounded-xl px-3 py-1.5 ${chosen ? "bg-wash-strong" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-x-1">
        <button
          type="button"
          onClick={onComplete}
          aria-label={`Complete ${task.title}`}
          className="group -ml-2.5 grid h-11 w-11 shrink-0 place-items-center self-start rounded-full"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-field text-transparent transition-colors group-hover:border-fg group-hover:bg-fg group-hover:text-paper">
            <Icon name="check" className="h-4 w-4" />
          </span>
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={chosen || open}
          aria-label={`${open ? "Close" : "Edit"} ${task.title}`}
          className="flex min-h-11 min-w-48 flex-1 items-center gap-2 rounded-xl py-1.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block break-words text-lg font-medium leading-snug">
              {task.title}
            </span>
            <TaskMeta task={task} />
          </span>
          <Icon
            name="chevron"
            className={`h-5 w-5 shrink-0 text-muted lg:-rotate-90 ${open ? "rotate-180" : ""}`}
          />
        </button>
        <span className="flex max-sm:w-full max-sm:pl-8.5">{children}</span>
      </div>
      {open ? (
        <div className="py-4 sm:pl-8.5">
          <TaskEditor task={task} onSave={onSave} onDelete={onDelete} />
        </div>
      ) : null}
    </li>
  );
}

/** First step, due date, project, and time spent, when a task has them. */
function TaskMeta({ task }: { task: Task }) {
  const { data: projects = [] } = useSWR<Project[]>(
    "/api/v1/projects",
    fetcher,
  );
  const project = projects.find((item) => item.id === task.projectId);
  const parts = [
    task.firstStep ? `Starts with: ${task.firstStep}` : null,
    task.due
      ? `Due ${new Date(`${task.due}T00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
      : null,
    project?.title,
    task.actualMin ? `${task.actualMin} min spent` : null,
  ].filter(Boolean);
  if (!parts.length) return null;
  return (
    <span className="mt-0.5 flex flex-wrap gap-x-5 text-[0.9375rem] text-muted">
      {parts.map((part) => (
        <span key={part} className="min-w-0 break-words">
          {part}
        </span>
      ))}
    </span>
  );
}
