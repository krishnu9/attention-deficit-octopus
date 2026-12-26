import type { TaskRow } from "../data";
import { addDays } from "../time";

/** A task without empty fields, so a long list stays cheap for the model to read. */
export function compactTask(task: TaskRow) {
  const { id, title, status, bucket, energy, completedAt, ...rest } = task;
  const optional = {
    firstStep: rest.firstStep,
    notes: rest.notes,
    due: rest.due,
    estimateMin: rest.estimateMin,
    actualMin: rest.actualMin,
    projectId: rest.projectId,
    completedAt: completedAt?.toISOString() ?? null,
  };
  return {
    id,
    title,
    status,
    bucket,
    energy,
    ...Object.fromEntries(
      Object.entries(optional).filter(([, value]) => value !== null),
    ),
  };
}

/** Monday of the week that holds a calendar date. */
export function mondayOf(date: string) {
  const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();
  return addDays(date, -((day + 6) % 7));
}
