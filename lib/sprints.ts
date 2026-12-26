const MINUTE = 60_000;

/** Past this, ask how long the focus really lasted instead of trusting the clock. */
export const LONG_SPRINT_MINUTES = 120;

/** The longest countdown a sprint can have. */
export const MAX_PLANNED_MIN = 24 * 60;

/** Whole focus minutes in a sprint. A running sprint counts as zero. */
export function sprintMinutes(startedAt: Date, endedAt: Date | null) {
  if (!endedAt) return 0;
  return Math.round((endedAt.getTime() - startedAt.getTime()) / MINUTE);
}

/** The most minutes a sprint can hold: it cannot be longer than the time since it began. */
export function maxSprintMinutes(startedAt: Date, now: Date) {
  return Math.max(0, Math.ceil((now.getTime() - startedAt.getTime()) / MINUTE));
}

/** End time after a stop or a correction. Without `minutes`, an ended sprint keeps its end. */
export function resolveSprintEnd(
  sprint: { startedAt: Date; endedAt: Date | null },
  minutes: number | undefined,
  now: Date,
) {
  if (minutes === undefined) return sprint.endedAt ?? now;
  return new Date(sprint.startedAt.getTime() + minutes * MINUTE);
}
