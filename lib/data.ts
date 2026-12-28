import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  sql,
} from "drizzle-orm";
import { getDb } from "./db";
import {
  addDays,
  currentMonday,
  localDateInZone,
  zonedMidnightToUtc,
} from "./time";
import { maxSprintMinutes, resolveSprintEnd, sprintMinutes } from "./sprints";
import { focusMinutes, scoreTasks, summarizeWeek } from "./statistics";
import {
  dailyPlans,
  goals,
  projects,
  sprints,
  tasks,
  user,
  weeklyReviews,
} from "./db/schema";

export type TaskRow = typeof tasks.$inferSelect;
export const DEFAULT_TIMEZONE = "Asia/Kolkata";

type TaskStatus = TaskRow["status"];
type TaskEnergy = TaskRow["energy"];

export async function getUserSettings(userId: string) {
  const [row] = await getDb()
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return row ?? null;
}

export async function getTask(userId: string, id: string) {
  const [row] = await getDb()
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function listTasks(
  userId: string,
  opts: {
    status?: TaskStatus | "open";
    energy?: TaskEnergy;
    projectId?: string;
  } = {},
) {
  const where = [eq(tasks.userId, userId)];
  if (opts.status === "open") {
    where.push(inArray(tasks.status, ["inbox", "active"]));
  } else if (opts.status) {
    where.push(eq(tasks.status, opts.status));
  }
  if (opts.energy) where.push(eq(tasks.energy, opts.energy));
  if (opts.projectId) where.push(eq(tasks.projectId, opts.projectId));
  return getDb()
    .select()
    .from(tasks)
    .where(and(...where))
    .orderBy(desc(tasks.createdAt));
}

export async function createTask(
  userId: string,
  input: {
    title: string;
    notes?: string | null;
    projectId?: string | null;
    bucket?: "must" | "should" | "could";
    energy?: TaskEnergy;
    estimateMin?: number | null;
    firstStep?: string | null;
    status?: TaskStatus;
    due?: string | null;
    createdBy?: "human" | "agent";
  },
) {
  const [row] = await getDb()
    .insert(tasks)
    .values({
      userId,
      title: input.title,
      notes: input.notes ?? null,
      projectId: input.projectId ?? null,
      bucket: input.bucket ?? "should",
      energy: input.energy ?? "med",
      estimateMin: input.estimateMin ?? null,
      firstStep: input.firstStep ?? null,
      status: input.status ?? "inbox",
      due: input.due ?? null,
      createdBy: input.createdBy ?? "human",
      completedAt: input.status === "done" ? new Date() : null,
    })
    .returning();
  return row;
}

export async function updateTask(
  userId: string,
  id: string,
  patch: Partial<typeof tasks.$inferInsert>,
) {
  const values: Partial<typeof tasks.$inferInsert> = { ...patch };
  if (patch.status === "done") values.completedAt = new Date();
  else if (patch.status) values.completedAt = null;

  const [row] = await getDb()
    .update(tasks)
    .set(values)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .returning();
  return row ?? null;
}

export async function deleteTask(userId: string, id: string) {
  const [row] = await getDb()
    .delete(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    .returning();
  return row ?? null;
}

/** Dates from `from` onward whose highlight is this task. */
export async function highlightDates(
  userId: string,
  taskId: string,
  from: string,
) {
  const rows = await getDb()
    .select({ date: dailyPlans.date })
    .from(dailyPlans)
    .where(
      and(
        eq(dailyPlans.userId, userId),
        eq(dailyPlans.highlightTaskId, taskId),
        gte(dailyPlans.date, from),
      ),
    );
  return rows.map((row) => row.date);
}

export async function ownsProject(userId: string, id: string) {
  const [row] = await getDb()
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .limit(1);
  return Boolean(row);
}

/** Reads a daily plan without creating one, so a look never counts as a tracked day. */
export async function findDaily(userId: string, date: string) {
  const [row] = await getDb()
    .select()
    .from(dailyPlans)
    .where(and(eq(dailyPlans.userId, userId), eq(dailyPlans.date, date)))
    .limit(1);
  return row ?? null;
}

export async function getDaily(userId: string, date: string) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(dailyPlans)
    .where(and(eq(dailyPlans.userId, userId), eq(dailyPlans.date, date)))
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(dailyPlans)
    .values({ userId, date })
    .onConflictDoNothing()
    .returning();
  if (created) return created;

  const [again] = await db
    .select()
    .from(dailyPlans)
    .where(and(eq(dailyPlans.userId, userId), eq(dailyPlans.date, date)))
    .limit(1);
  return again;
}

export async function upsertDaily(
  userId: string,
  date: string,
  patch: Partial<typeof dailyPlans.$inferInsert>,
) {
  const [row] = await getDb()
    .insert(dailyPlans)
    .values({ userId, date, ...patch })
    .onConflictDoUpdate({
      target: [dailyPlans.userId, dailyPlans.date],
      set: patch,
    })
    .returning();
  return row;
}

export async function startSprint(
  userId: string,
  input: {
    taskId?: string | null;
    kind?: "focus" | "break";
    plannedMin?: number | null;
  },
) {
  if (await activeSprint(userId)) return null;
  const [row] = await getDb()
    .insert(sprints)
    .values({
      userId,
      taskId: input.taskId ?? null,
      kind: input.kind ?? "focus",
      plannedMin: input.plannedMin ?? null,
    })
    .returning();
  return row;
}

/** Ends a running sprint, or corrects or rates one that already ended. */
export async function updateSprint(
  userId: string,
  id: string,
  input: {
    minutes?: number;
    focusRating?: number | null;
    notes?: string | null;
  },
) {
  return getDb().transaction(async (tx) => {
    const [sprint] = await tx
      .select()
      .from(sprints)
      .where(and(eq(sprints.id, id), eq(sprints.userId, userId)))
      .for("update");
    if (!sprint) return { error: "not found" as const };

    const now = new Date();
    const { minutes } = input;
    if (
      minutes !== undefined &&
      minutes > maxSprintMinutes(sprint.startedAt, now)
    ) {
      return { error: "too long" as const };
    }

    const endedAt = resolveSprintEnd(sprint, minutes, now);
    const [row] = await tx
      .update(sprints)
      .set({ endedAt, focusRating: input.focusRating, notes: input.notes })
      .where(eq(sprints.id, id))
      .returning();

    // Add only the change, so a correction never counts the sprint twice.
    const added =
      sprintMinutes(sprint.startedAt, endedAt) -
      sprintMinutes(sprint.startedAt, sprint.endedAt);
    if (sprint.kind === "focus" && sprint.taskId && added !== 0) {
      await tx
        .update(tasks)
        .set({
          actualMin: sql`greatest(0, coalesce(${tasks.actualMin}, 0) + ${added}::int)`,
        })
        .where(and(eq(tasks.id, sprint.taskId), eq(tasks.userId, userId)));
    }
    return { row };
  });
}

/** Changes the countdown of a running sprint without ending it. */
export async function setSprintLength(
  userId: string,
  id: string,
  plannedMin: number | null,
) {
  const [row] = await getDb()
    .update(sprints)
    .set({ plannedMin })
    .where(
      and(
        eq(sprints.id, id),
        eq(sprints.userId, userId),
        isNull(sprints.endedAt),
      ),
    )
    .returning();
  return row ?? null;
}

export async function activeSprint(userId: string) {
  const [row] = await getDb()
    .select()
    .from(sprints)
    .where(and(eq(sprints.userId, userId), isNull(sprints.endedAt)))
    .orderBy(desc(sprints.startedAt))
    .limit(1);
  return row ?? null;
}

/** How far back Today looks for something left unfinished. */
const LOOKBACK_DAYS = 7;

/** What happened on a day, and what earlier days left behind. Never writes. */
export async function dayContext(
  userId: string,
  date: string,
  zone?: string,
) {
  const db = getDb();
  const timeZone =
    zone ?? ((await getUserSettings(userId))?.timezone || DEFAULT_TIMEZONE);
  const start = zonedMidnightToUtc(date, timeZone);
  const end = zonedMidnightToUtc(addDays(date, 1), timeZone);

  const tasksDone = await db
    .select({ id: tasks.id, title: tasks.title })
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, userId),
        eq(tasks.status, "done"),
        gte(tasks.completedAt, start),
        lt(tasks.completedAt, end),
      ),
    )
    .orderBy(tasks.completedAt);
  const sessions = await db
    .select()
    .from(sprints)
    .where(
      and(
        eq(sprints.userId, userId),
        eq(sprints.kind, "focus"),
        isNotNull(sprints.endedAt),
        gte(sprints.startedAt, start),
        lt(sprints.startedAt, end),
      ),
    );

  const earlier = [
    eq(dailyPlans.userId, userId),
    gte(dailyPlans.date, addDays(date, -LOOKBACK_DAYS)),
    lt(dailyPlans.date, date),
  ];
  // Only the latest highlight counts. Older ones were already replaced.
  const [previous] = await db
    .select({ date: dailyPlans.date, task: tasks })
    .from(dailyPlans)
    .innerJoin(tasks, eq(tasks.id, dailyPlans.highlightTaskId))
    .where(and(...earlier, eq(tasks.userId, userId)))
    .orderBy(desc(dailyPlans.date))
    .limit(1);
  const [dump] = await db
    .select({ date: dailyPlans.date, text: dailyPlans.brainDump })
    .from(dailyPlans)
    .where(and(...earlier, sql`${dailyPlans.brainDump} ~ '[^[:space:]]'`))
    .orderBy(desc(dailyPlans.date))
    .limit(1);

  const unfinished =
    previous && ["inbox", "active"].includes(previous.task.status);
  return {
    date,
    focusMinutes: focusMinutes(sessions),
    tasksDone,
    carryover: unfinished ? previous : null,
    leftoverDump: dump ? { date: dump.date, text: dump.text ?? "" } : null,
  };
}

export async function pickTask(
  userId: string,
  energy?: TaskEnergy,
  exclude: string[] = [],
) {
  const rows = await getDb()
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, userId),
        inArray(tasks.status, ["inbox", "active"]),
      ),
    );
  const left = rows.filter((row) => !exclude.includes(row.id));
  return scoreTasks(left, energy)[0]?.task ?? null;
}

export async function weekSummary(userId: string, weekStart?: string) {
  const db = getDb();
  const timeZone =
    (await getUserSettings(userId))?.timezone || DEFAULT_TIMEZONE;
  const startDate = weekStart ?? currentMonday(timeZone);
  const endDate = addDays(startDate, 7);
  const start = zonedMidnightToUtc(startDate, timeZone);
  const end = zonedMidnightToUtc(endDate, timeZone);

  const plans = await db
    .select()
    .from(dailyPlans)
    .where(
      and(
        eq(dailyPlans.userId, userId),
        gte(dailyPlans.date, startDate),
        lt(dailyPlans.date, endDate),
        // Closing a day can plan tomorrow. That is not part of the week yet.
        lte(dailyPlans.date, localDateInZone(new Date(), timeZone)),
      ),
    );
  const done = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, userId),
        eq(tasks.status, "done"),
        gte(tasks.completedAt, start),
        lt(tasks.completedAt, end),
      ),
    );
  const sessions = await db
    .select()
    .from(sprints)
    .where(
      and(
        eq(sprints.userId, userId),
        gte(sprints.startedAt, start),
        lt(sprints.startedAt, end),
      ),
    );

  // A highlight can be finished after its week ends. Count it by task, not by date.
  const highlightIds = plans
    .map((plan) => plan.highlightTaskId)
    .filter((id): id is string => Boolean(id));
  const doneHighlights = highlightIds.length
    ? await db
        .select({ id: tasks.id })
        .from(tasks)
        .where(
          and(
            eq(tasks.userId, userId),
            eq(tasks.status, "done"),
            inArray(tasks.id, highlightIds),
          ),
        )
    : [];

  return summarizeWeek(
    startDate,
    plans,
    done,
    sessions,
    doneHighlights,
    timeZone,
  );
}

export async function getReview(userId: string, weekStart: string) {
  const [row] = await getDb()
    .select()
    .from(weeklyReviews)
    .where(
      and(
        eq(weeklyReviews.userId, userId),
        eq(weeklyReviews.weekStart, weekStart),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function upsertReview(
  userId: string,
  weekStart: string,
  patch: {
    wentWell?: string | null;
    didntGoWell?: string | null;
    nextFocus?: string | null;
    stats?: unknown;
  },
) {
  const [row] = await getDb()
    .insert(weeklyReviews)
    .values({ userId, weekStart, ...patch })
    .onConflictDoUpdate({
      target: [weeklyReviews.userId, weeklyReviews.weekStart],
      set: patch,
    })
    .returning();
  return row;
}

export async function listGoals(userId: string) {
  return getDb()
    .select()
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(desc(goals.createdAt));
}

export async function createGoal(
  userId: string,
  input: { title: string; why?: string | null; targetDate?: string | null },
) {
  const [row] = await getDb()
    .insert(goals)
    .values({
      userId,
      title: input.title,
      why: input.why ?? null,
      targetDate: input.targetDate ?? null,
    })
    .returning();
  return row;
}

export async function listProjects(userId: string) {
  return getDb()
    .select({
      id: projects.id,
      title: projects.title,
      goalId: projects.goalId,
      status: projects.status,
      createdAt: projects.createdAt,
      total: sql<number>`count(${tasks.id})`.mapWith(Number),
      done: sql<number>`count(${tasks.id}) filter (where ${tasks.status} = 'done')`.mapWith(
        Number,
      ),
    })
    .from(projects)
    .leftJoin(
      tasks,
      and(eq(tasks.projectId, projects.id), eq(tasks.userId, userId)),
    )
    .where(eq(projects.userId, userId))
    .groupBy(projects.id)
    .orderBy(desc(projects.createdAt));
}

export async function createProject(
  userId: string,
  input: { title: string; goalId?: string | null },
) {
  const [row] = await getDb()
    .insert(projects)
    .values({ userId, title: input.title, goalId: input.goalId ?? null })
    .returning();
  return row;
}
