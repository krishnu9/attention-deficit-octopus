import { addDays, localDateInZone } from "./time";

type Bucket = "must" | "should" | "could";
type Energy = "low" | "med" | "high";

const ENERGY_RANK = { low: 0, med: 1, high: 2 };

export type Scorable = {
  bucket: Bucket;
  energy: Energy;
  due: string | null;
  estimateMin: number | null;
  firstStep: string | null;
};

export function scoreTasks<T extends Scorable>(
  tasks: T[],
  energy?: Energy,
  now = new Date(),
) {
  const bucketWeight = { must: 6, should: 4, could: 2 };
  return tasks
    .map((task) => {
      let score = bucketWeight[task.bucket];
      if (energy) {
        const gap = ENERGY_RANK[task.energy] - ENERGY_RANK[energy];
        if (gap === 0) score += 5;
        // A task that needs more than the person has is a poor suggestion.
        else if (gap > 0) score -= gap === 1 ? 2 : 8;
      }
      if (task.due && new Date(task.due) <= now) score += 4;
      if (task.estimateMin && task.estimateMin <= 15) score += 1;
      if (task.firstStep) score += 1;
      return { task, score };
    })
    .sort((a, b) => b.score - a.score);
}

type Plan = {
  date: string;
  highlightTaskId: string | null;
  microCommitment: string | null;
  microDone: boolean;
  brainDump: string | null;
  energy: Energy | null;
  whatHelped: string | null;
  closedAt: Date | null;
};

// Opening the app creates an empty plan, which is not a day of activity.
function hasActivity(plan: Plan) {
  return Boolean(
    plan.highlightTaskId ||
      plan.microDone ||
      plan.microCommitment?.trim() ||
      plan.brainDump?.trim() ||
      plan.energy ||
      plan.closedAt,
  );
}

type DoneTask = {
  id: string;
  bucket: Bucket;
  estimateMin: number | null;
  actualMin: number | null;
};

type Session = {
  startedAt: Date;
  endedAt: Date | null;
  kind: "focus" | "break";
};

export function focusMinutes(sessions: Session[]) {
  const total = sessions.reduce((sum, session) => {
    if (session.kind !== "focus" || !session.endedAt) return sum;
    return sum + (session.endedAt.getTime() - session.startedAt.getTime()) / 60000;
  }, 0);
  return Math.round(total);
}

export function summarizeWeek(
  weekStart: string,
  plans: Plan[],
  done: DoneTask[],
  sessions: Session[],
  doneHighlights: { id: string }[],
  timeZone = "UTC",
) {
  const highlightIds = new Set(doneHighlights.map((task) => task.id));
  const highlightPlans = plans.filter((plan) => plan.highlightTaskId);
  const focus = sessions.filter((session) => session.kind === "focus");
  const byBucket = { must: 0, should: 0, could: 0 };
  for (const task of done) byBucket[task.bucket] += 1;

  return {
    weekStart,
    daysTracked: plans.filter(hasActivity).length,
    highlightsSet: highlightPlans.length,
    highlightsDone: highlightPlans.filter((plan) =>
      highlightIds.has(plan.highlightTaskId!),
    ).length,
    microDone: plans.filter((plan) => plan.microDone).length,
    tasksDone: done.length,
    byBucket,
    urgentShare: done.length ? byBucket.must / done.length : 0,
    estimateMin: done.reduce((sum, task) => sum + (task.estimateMin ?? 0), 0),
    actualMin: done.reduce((sum, task) => sum + (task.actualMin ?? 0), 0),
    sprints: focus.length,
    sprintMinutes: focusMinutes(focus),
    /** Monday to Sunday. A sprint belongs to the day it started on. */
    days: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      return {
        date,
        minutes: focusMinutes(
          focus.filter(
            (session) => localDateInZone(session.startedAt, timeZone) === date,
          ),
        ),
      };
    }),
    helped: plans
      .filter((plan) => plan.whatHelped?.trim())
      .map((plan) => ({ date: plan.date, text: plan.whatHelped!.trim() }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}
