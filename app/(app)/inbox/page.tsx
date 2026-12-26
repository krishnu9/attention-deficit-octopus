"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, type Project, type Task } from "@/lib/client";
import {
  Card,
  LoadError,
  Skeleton,
  btn,
  btnGhost,
  input,
  label,
} from "@/components/ui";
import { Hint } from "@/components/hint";
import { CaptureForm } from "@/components/capture-form";
import { SavedInput, toMinutes } from "@/components/saved-input";
import { TaskDetails, TaskFields } from "@/components/task-editor";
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
    if (await save(task.id, { status: "active" })) setCompleted(null);
  }

  function editButton(task: Task) {
    const isOpen = editing === task.id;
    return (
      <button
        type="button"
        className={btnGhost}
        aria-expanded={isOpen}
        aria-label={`${isOpen ? "Close" : "Edit"} ${task.title}`}
        onClick={() => setEditing(isOpen ? null : task.id)}
      >
        {isOpen ? "Close" : "Edit"}
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">Inbox</h1>
          <Hint k="inbox" />
        </div>
        <p className="text-sm text-muted">Capture first. Decide later.</p>
      </header>

      {loadError ? (
        <LoadError message="Could not load tasks." onRetry={refresh} />
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      {completed ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm"
        >
          <span className="min-w-0 break-words">Done: {completed.title}</span>
          <button
            type="button"
            className={btnGhost}
            onClick={() => undoComplete(completed)}
          >
            Undo
          </button>
        </div>
      ) : null}

      <CaptureForm />

      {pending.length > 0 ? (
        <Card>
          <p className={label}>Saved on this device</p>
          <ul className="mt-2 space-y-2 text-sm">
            {pending.map((item) => (
              <li key={item.id}>{item.title}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">
            These go to your inbox when you are back online.
          </p>
        </Card>
      ) : null}

      <Card>
        <p className={`${label} flex items-center`}>
          Need to decide · {inbox.length} <Hint k="bucket" />
        </p>
        <div className="mt-3 space-y-3" aria-busy={isLoading}>
          {isLoading ? (
            <>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          ) : null}
          {inbox.map((task) => (
            <div
              key={task.id}
              className="space-y-3 rounded-xl border border-border p-3"
            >
              <div>
                <p className="break-words font-medium">{task.title}</p>
                <TaskMeta task={task} />
              </div>
              <TaskFields task={task} onSave={save} />
              {editing === task.id ? (
                <TaskDetails task={task} onSave={save} onDelete={remove} />
              ) : null}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={btn}
                  onClick={() => save(task.id, { status: "active" })}
                >
                  Activate
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => save(task.id, { status: "someday" })}
                >
                  Someday
                </button>
                {editButton(task)}
              </div>
            </div>
          ))}
          {!isLoading && !loadError && inbox.length === 0 ? (
            <p className="text-sm text-muted">Inbox zero. Nice.</p>
          ) : null}
        </div>
      </Card>

      <Card>
        <p className={`${label} flex items-center`}>
          Active · {active.length} <Hint k="activate" />
        </p>
        <div className="mt-2 space-y-3" aria-busy={isLoading}>
          {isLoading ? <Skeleton className="h-10 w-full" /> : null}
          {active.map((task) => (
            <div
              key={task.id}
              className="flex items-start gap-1 text-sm sm:gap-3"
            >
              <label className="-ml-3 grid h-11 w-11 shrink-0 place-items-center sm:ml-0 sm:mt-1 sm:h-auto sm:w-auto">
                <input
                  type="checkbox"
                  className="h-5 w-5 sm:h-3.5 sm:w-3.5"
                  checked={false}
                  onChange={() => complete(task)}
                  aria-label={`Complete ${task.title}`}
                />
              </label>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 max-sm:pt-3">
                    <p className="break-words font-medium">{task.title}</p>
                    <TaskMeta task={task} />
                  </div>
                  {editButton(task)}
                </div>
                {editing === task.id ? (
                  <>
                    <TaskFields task={task} onSave={save} />
                    <label className="block">
                      <span className={label}>Actual minutes</span>
                      <SavedInput
                        type="number"
                        min={0}
                        value={String(task.actualMin ?? "")}
                        onSave={(text) =>
                          save(task.id, { actualMin: toMinutes(text) })
                        }
                        placeholder="Focus sprints add to this"
                        className={`${input} mt-1`}
                      />
                    </label>
                    <TaskDetails task={task} onSave={save} onDelete={remove} />
                  </>
                ) : (
                  <div className="flex items-center gap-1">
                    <span aria-hidden="true" className="text-xs text-muted">
                      ↳
                    </span>
                    <SavedInput
                      value={task.firstStep ?? ""}
                      onSave={(firstStep) => save(task.id, { firstStep })}
                      placeholder="Next step"
                      aria-label={`First step for ${task.title}`}
                      className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-2 text-muted outline-none max-sm:text-base! sm:py-0.5 sm:text-xs transition-colors hover:border-border focus:border-accent focus:bg-card focus:text-fg focus-visible:outline-2 focus-visible:outline-accent"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          {!isLoading && !loadError && active.length === 0 ? (
            <p className="text-sm text-muted">Nothing active.</p>
          ) : null}
        </div>
      </Card>

      <Card>
        <p className={`${label} flex items-center`}>
          Someday · {someday.length} <Hint k="someday" />
        </p>
        <div className="mt-2 space-y-3">
          {someday.map((task) => (
            <div key={task.id} className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="break-words">{task.title}</p>
                  <TaskMeta task={task} />
                </div>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => save(task.id, { status: "inbox" })}
                >
                  Bring back
                </button>
                {editButton(task)}
              </div>
              {editing === task.id ? (
                <>
                  <TaskFields task={task} onSave={save} />
                  <TaskDetails task={task} onSave={save} onDelete={remove} />
                </>
              ) : null}
            </div>
          ))}
          {someday.length === 0 ? (
            <p className="text-sm text-muted">Nothing parked.</p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

/** Due date, project, and time spent, when a task has them. */
function TaskMeta({ task }: { task: Task }) {
  const { data: projects = [] } = useSWR<Project[]>(
    "/api/v1/projects",
    fetcher,
  );
  const project = projects.find((item) => item.id === task.projectId);
  const parts = [
    task.due
      ? `Due ${new Date(`${task.due}T00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
      : null,
    project?.title,
    task.actualMin ? `${task.actualMin} min spent` : null,
  ].filter(Boolean);
  if (!parts.length) return null;
  return <p className="text-xs text-muted">{parts.join(" · ")}</p>;
}
