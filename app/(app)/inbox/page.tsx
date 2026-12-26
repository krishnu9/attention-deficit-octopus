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
  ErrorText,
  LoadError,
  PageHeader,
  Skeleton,
  btnGhost,
  btnQuiet,
  card,
  sectionTitle,
} from "@/components/ui";
import { usePendingCaptures } from "@/components/use-offline";
import { useTasks } from "@/components/use-tasks";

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
  const [editing, setEditing] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Task | null>(null);

  async function complete(task: Task) {
    if (await save(task.id, { status: "done" })) setCompleted(task);
  }

  async function undoComplete(task: Task) {
    if (await save(task.id, { status: task.status })) setCompleted(null);
  }

  const rows = (tasks: Task[], actions: (task: Task) => React.ReactNode) => (
    <ul className="mt-2 divide-y divide-border">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          open={editing === task.id}
          onToggle={() => setEditing(editing === task.id ? null : task.id)}
          onComplete={() => complete(task)}
          onSave={save}
          onDelete={remove}
        >
          {actions(task)}
        </TaskRow>
      ))}
    </ul>
  );

  const move = (task: Task, status: Task["status"], name: string) => (
    <button
      type="button"
      className={status === "active" ? btnGhost : btnQuiet}
      aria-label={`${name}: ${task.title}`}
      onClick={() => save(task.id, { status })}
    >
      {name}
    </button>
  );

  const empty =
    !isLoading && !loadError && !inbox.length && !active.length;

  return (
    <div className="space-y-5">
      <PageHeader title="Inbox" hint={<Hint k="inbox" />}>
        Catch it now. Decide later.
      </PageHeader>

      <CaptureForm />

      {loadError ? (
        <LoadError message="Could not load tasks." onRetry={refresh} />
      ) : null}
      <ErrorText>{error}</ErrorText>

      {completed ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-tint py-1.5 pl-4 pr-1.5"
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
        <section className={card}>
          <h2 className={sectionTitle}>Saved on this device</h2>
          <ul className="mt-2 space-y-2">
            {pending.map((item) => (
              <li key={item.id}>{item.title}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">
            These go to your inbox when you are back online.
          </p>
        </section>
      ) : null}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : null}

      {empty ? (
        <section className="flex flex-col items-center gap-3 py-12 text-center">
          <Octopus mood="happy" className="h-20 w-20" />
          <p className="text-lg text-muted">
            Nothing waiting. Write down whatever pops up.
          </p>
        </section>
      ) : null}

      {inbox.length ? (
        <section className={card}>
          <h2 className={sectionTitle}>New</h2>
          {rows(inbox, (task) => (
            <>
              {move(task, "active", "I'll do this")}
              {move(task, "someday", "Someday")}
            </>
          ))}
        </section>
      ) : null}

      {active.length ? (
        <section className={card}>
          <h2 className={`${sectionTitle} flex items-center`}>
            Ready <Hint k="activate" />
          </h2>
          {rows(active, () => null)}
        </section>
      ) : null}

      {someday.length ? (
        <details className={card}>
          <summary className={sectionTitle}>Someday</summary>
          <p className="mt-1 text-muted">
            Parked here so you don&apos;t have to hold on to it.
          </p>
          {rows(someday, (task) => move(task, "inbox", "Bring back"))}
        </details>
      ) : null}
    </div>
  );
}

function TaskRow({
  task,
  open,
  children,
  onToggle,
  onComplete,
  onSave,
  onDelete,
}: {
  task: Task;
  open: boolean;
  children: React.ReactNode;
  onToggle: () => void;
  onComplete: () => void;
  onSave: (id: string, patch: Partial<Task>) => Promise<boolean>;
  onDelete: (id: string) => void;
}) {
  return (
    <li className="py-2">
      <div className="flex flex-wrap items-center gap-x-1">
        <button
          type="button"
          onClick={onComplete}
          aria-label={`Complete ${task.title}`}
          className="group -ml-2.5 grid h-11 w-11 shrink-0 place-items-center self-start rounded-full"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-field text-transparent transition-colors group-hover:border-accent group-hover:text-accent">
            <Icon name="check" className="h-4 w-4" />
          </span>
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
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
            className={`h-5 w-5 shrink-0 text-muted ${open ? "rotate-180" : ""}`}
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
    <span className="block break-words text-sm text-muted">
      {parts.join(" · ")}
    </span>
  );
}
