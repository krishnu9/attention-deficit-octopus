"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, type Project, type Task } from "@/lib/client";
import { SavedInput, toMinutes } from "@/components/saved-input";
import { btnGhost, input, label } from "@/components/ui";

const buckets = ["must", "should", "could"] as const;
const energies = ["low", "med", "high"] as const;

export type SaveTask = (id: string, patch: Partial<Task>) => Promise<boolean>;

type EditorProps = { task: Task; onSave: SaveTask };

/** The quick decisions: importance, energy, first step, and size. */
export function TaskFields({ task, onSave }: EditorProps) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <select
        value={task.bucket}
        onChange={(event) =>
          onSave(task.id, { bucket: event.target.value as Task["bucket"] })
        }
        className={input}
        aria-label="Bucket"
      >
        {buckets.map((bucket) => (
          <option key={bucket} value={bucket}>
            {bucket}
          </option>
        ))}
      </select>
      <select
        value={task.energy}
        onChange={(event) =>
          onSave(task.id, { energy: event.target.value as Task["energy"] })
        }
        className={input}
        aria-label="Energy"
      >
        {energies.map((energy) => (
          <option key={energy} value={energy}>
            {energy} energy
          </option>
        ))}
      </select>
      <SavedInput
        value={task.firstStep ?? ""}
        onSave={(firstStep) => onSave(task.id, { firstStep })}
        placeholder="First 2-min step"
        aria-label="First step"
      />
      <SavedInput
        type="number"
        min={0}
        value={String(task.estimateMin ?? "")}
        onSave={(text) => onSave(task.id, { estimateMin: toMinutes(text) })}
        placeholder="Estimate (min)"
        aria-label="Estimate in minutes"
      />
    </div>
  );
}

/** Name, due date, project, and delete. */
export function TaskDetails({
  task,
  onSave,
  onDelete,
}: EditorProps & { onDelete: (id: string) => void }) {
  const { data: projects = [] } = useSWR<Project[]>(
    "/api/v1/projects",
    fetcher,
  );
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className={label}>Name</span>
        <SavedInput
          required
          value={task.title}
          onSave={(title) => onSave(task.id, { title })}
          className={`${input} mt-1`}
        />
      </label>
      <label>
        <span className={label}>Due</span>
        <SavedInput
          type="date"
          value={task.due ?? ""}
          onSave={(due) => onSave(task.id, { due: due || null })}
          className={`${input} mt-1`}
        />
      </label>
      <label>
        <span className={label}>Project</span>
        <select
          value={task.projectId ?? ""}
          onChange={(event) =>
            onSave(task.id, { projectId: event.target.value || null })
          }
          className={`${input} mt-1`}
        >
          <option value="">No project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        {confirming ? (
          <>
            <span className="text-sm">Delete this task for good?</span>
            <button
              type="button"
              className={`${btnGhost} text-danger`}
              onClick={() => onDelete(task.id)}
            >
              Delete
            </button>
            <button
              type="button"
              autoFocus
              className={btnGhost}
              onClick={() => setConfirming(false)}
            >
              Keep
            </button>
          </>
        ) : (
          <button
            type="button"
            className="min-h-11 text-sm text-danger hover:underline focus-visible:outline-2 focus-visible:outline-accent sm:min-h-0"
            onClick={() => setConfirming(true)}
          >
            Delete task
          </button>
        )}
      </div>
    </div>
  );
}
