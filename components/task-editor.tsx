"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher, type Project, type Task } from "@/lib/client";
import { SavedInput, toMinutes } from "@/components/saved-input";
import { btnGhost, btnQuiet, label, select } from "@/components/ui";

const buckets = [
  ["must", "Must"],
  ["should", "Should"],
  ["could", "Could"],
] as const;
const energies = [
  ["low", "Low"],
  ["med", "Medium"],
  ["high", "High"],
] as const;

export type SaveTask = (id: string, patch: Partial<Task>) => Promise<boolean>;

/** A field with its label above it. */
function Field({
  name,
  wide = false,
  children,
}: {
  name: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={label}>{name}</span>
      {children}
    </label>
  );
}

/** Everything that can change about a task. Each field saves on its own. */
export function TaskEditor({
  task,
  onSave,
  onDelete,
}: {
  task: Task;
  onSave: SaveTask;
  onDelete: (id: string) => void;
}) {
  const { data: projects = [] } = useSWR<Project[]>(
    "/api/v1/projects",
    fetcher,
  );
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">
      <Field name="Name" wide>
        <SavedInput
          required
          value={task.title}
          onSave={(title) => onSave(task.id, { title })}
        />
      </Field>
      <Field name="Tiny first step" wide>
        <SavedInput
          value={task.firstStep ?? ""}
          onSave={(firstStep) => onSave(task.id, { firstStep })}
          placeholder="Two minutes or less"
        />
      </Field>
      <Field name="Importance">
        <select
          value={task.bucket}
          onChange={(event) =>
            onSave(task.id, { bucket: event.target.value as Task["bucket"] })
          }
          className={select}
        >
          {buckets.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="Energy it takes">
        <select
          value={task.energy}
          onChange={(event) =>
            onSave(task.id, { energy: event.target.value as Task["energy"] })
          }
          className={select}
        >
          {energies.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="Guess, in minutes">
        <SavedInput
          type="number"
          min={0}
          value={String(task.estimateMin ?? "")}
          onSave={(text) => onSave(task.id, { estimateMin: toMinutes(text) })}
        />
      </Field>
      <Field name="Spent, in minutes">
        <SavedInput
          type="number"
          min={0}
          value={String(task.actualMin ?? "")}
          onSave={(text) => onSave(task.id, { actualMin: toMinutes(text) })}
          placeholder="Focus time adds to this"
        />
      </Field>
      <Field name="Due">
        <SavedInput
          type="date"
          value={task.due ?? ""}
          onSave={(due) => onSave(task.id, { due: due || null })}
        />
      </Field>
      <Field name="Project">
        <select
          value={task.projectId ?? ""}
          onChange={(event) =>
            onSave(task.id, { projectId: event.target.value || null })
          }
          className={select}
        >
          <option value="">No project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </Field>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        {confirming ? (
          <>
            <span>Delete this task for good?</span>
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
            className={`${btnQuiet} -ml-2.5 text-danger!`}
            onClick={() => setConfirming(true)}
          >
            Delete task
          </button>
        )}
      </div>
    </div>
  );
}
