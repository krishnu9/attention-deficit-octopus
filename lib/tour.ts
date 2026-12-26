/**
 * Where a person is in the tour, kept on the device as `step:taskId`.
 * It survives a reload, because phones often drop an app in the background.
 */
export const TOUR_KEY = "tour";
export const TOUR_DONE = "done";
export const TOUR_START = "0:";
/** Questions after the welcome. */
export const TOUR_STEPS = 5;

export function tourAt(step: number, taskId?: string | null) {
  return `${step}:${taskId ?? ""}`;
}

/** Null means no tour. An account with no tasks yet counts as new. */
export function readTour(stored: string | null, taskCount: number) {
  if (stored === TOUR_DONE) return null;
  if (stored === null) return taskCount === 0 ? { step: 0, taskId: null } : null;
  const [step, taskId] = stored.split(":");
  const at = Number(step);
  return {
    step: Number.isInteger(at) && at >= 0 && at <= TOUR_STEPS ? at : 0,
    taskId: taskId || null,
  };
}
