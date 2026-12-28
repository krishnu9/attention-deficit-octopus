import assert from "node:assert/strict";
import test from "node:test";
import { scoreTasks, summarizeWeek } from "./statistics";

const plan = (over: Partial<Parameters<typeof summarizeWeek>[1][number]>) => ({
  date: "2026-11-09",
  highlightTaskId: null,
  microCommitment: null,
  microDone: false,
  brainDump: null,
  energy: null,
  whatHelped: null,
  closedAt: null,
  ...over,
});

test("due must beats a future could", () => {
  const now = new Date("2026-11-11T12:00:00.000Z");
  const tasks = [
    {
      bucket: "could" as const,
      energy: "low" as const,
      due: null,
      estimateMin: null,
      firstStep: null,
    },
    {
      bucket: "must" as const,
      energy: "low" as const,
      due: "2026-11-11",
      estimateMin: null,
      firstStep: "Open it",
    },
  ];
  assert.equal(scoreTasks(tasks, undefined, now)[0].task.bucket, "must");
});

test("matching energy adds weight", () => {
  const tasks = [
    {
      bucket: "should" as const,
      energy: "high" as const,
      due: null,
      estimateMin: null,
      firstStep: null,
    },
    {
      bucket: "should" as const,
      energy: "low" as const,
      due: null,
      estimateMin: null,
      firstStep: null,
    },
  ];
  assert.equal(scoreTasks(tasks, "low")[0].task.energy, "low");
});

test("summary ignores break sprints and counts finished highlights", () => {
  const plans = [
    plan({ highlightTaskId: "t1", microDone: true }),
    plan({ highlightTaskId: "t2" }),
  ];
  const done = [
    { id: "t1", bucket: "must" as const, estimateMin: 10, actualMin: 20 },
    { id: "t3", bucket: "should" as const, estimateMin: 5, actualMin: 5 },
  ];
  const sessions = [
    {
      startedAt: new Date("2026-11-09T10:00:00.000Z"),
      endedAt: new Date("2026-11-09T10:30:00.000Z"),
      kind: "focus" as const,
    },
    {
      startedAt: new Date("2026-11-09T10:30:00.000Z"),
      endedAt: new Date("2026-11-09T10:40:00.000Z"),
      kind: "break" as const,
    },
  ];

  const summary = summarizeWeek("2026-11-09", plans, done, sessions, [
    { id: "t1" },
  ]);

  assert.equal(summary.sprints, 1);
  assert.equal(summary.sprintMinutes, 30);
  assert.equal(summary.highlightsSet, 2);
  assert.equal(summary.highlightsDone, 1);
  assert.equal(summary.tasksDone, 2);
  assert.equal(summary.estimateMin, 15);
  assert.equal(summary.actualMin, 25);
  assert.equal(summary.urgentShare, 0.5);
});

test("a low-energy day avoids a high-energy task", () => {
  const base = { due: null, estimateMin: null, firstStep: null };
  const tasks = [
    { ...base, bucket: "must" as const, energy: "high" as const },
    { ...base, bucket: "could" as const, energy: "med" as const },
  ];
  assert.equal(scoreTasks(tasks, "low")[0].task.energy, "med");
  assert.equal(scoreTasks(tasks)[0].task.energy, "high");
});

test("an opened but empty day is not tracked", () => {
  const plans = [
    plan({ brainDump: "  " }),
    plan({ date: "2026-11-11", whatHelped: "Music", closedAt: new Date() }),
    plan({ date: "2026-11-10", energy: "low", whatHelped: " Short timer " }),
  ];
  const summary = summarizeWeek("2026-11-09", plans, [], [], []);
  assert.equal(summary.daysTracked, 2);
  assert.deepEqual(summary.helped, [
    { date: "2026-11-10", text: "Short timer" },
    { date: "2026-11-11", text: "Music" },
  ]);
});

test("focus minutes land on the day the sprint started, in the person's zone", () => {
  const session = (from: string, to: string, kind: "focus" | "break") => ({
    startedAt: new Date(from),
    endedAt: new Date(to),
    kind,
  });
  const sessions = [
    // 23:50 on Monday in Kolkata, and over midnight.
    session("2026-11-09T18:20:00Z", "2026-11-09T18:40:00Z", "focus"),
    // 00:30 on Tuesday in Kolkata, still Monday in UTC.
    session("2026-11-09T19:00:00Z", "2026-11-09T19:15:00Z", "focus"),
    session("2026-11-09T19:15:00Z", "2026-11-09T19:20:00Z", "break"),
  ];
  const { days, sprintMinutes } = summarizeWeek(
    "2026-11-09",
    [],
    [],
    sessions,
    [],
    "Asia/Kolkata",
  );
  assert.deepEqual(
    days.map((day) => day.minutes),
    [20, 15, 0, 0, 0, 0, 0],
  );
  assert.equal(days[6].date, "2026-11-15");
  assert.equal(sprintMinutes, 35);
});
