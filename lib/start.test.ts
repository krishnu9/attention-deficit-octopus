import assert from "node:assert/strict";
import test from "node:test";
import { clock, countdown, duration } from "./countdown";
import { dumpLines, insertLine, joinDumps, removeLine } from "./dump";
import { suggestSteps } from "./steps";

const startedAt = "2026-12-26T10:00:00.000Z";
const after = (min: number) => new Date(startedAt).getTime() + min * 60_000;

test("countdown shrinks, finishes, then asks if it was forgotten", () => {
  const sprint = { startedAt, plannedMin: 15 };
  assert.equal(countdown(sprint, after(5)).fraction, 10 / 15);
  assert.equal(countdown(sprint, after(5)).finished, false);
  assert.equal(countdown(sprint, after(16)).finished, true);
  assert.equal(countdown(sprint, after(16)).forgotten, false);
  assert.equal(countdown(sprint, after(26)).forgotten, true);
});

test("a fast server clock never shows more time than planned", () => {
  const { remaining } = countdown({ startedAt, plannedMin: 5 }, after(-1));
  assert.equal(clock(remaining!), "5:00");
});

test("an open-ended timer counts up and never finishes", () => {
  const state = countdown({ startedAt, plannedMin: null }, after(90));
  assert.equal(state.finished, false);
  assert.equal(state.forgotten, false);
  assert.equal(clock(state.elapsed, "down"), "1:30:00");
  const long = countdown({ startedAt, plannedMin: null }, after(120));
  assert.equal(long.forgotten, true);
});

test("durations read as words", () => {
  assert.equal(duration(25), "25 min");
  assert.equal(duration(60), "1 h");
  assert.equal(duration(95), "1 h 35 min");
});

test("brain dump lines lose their markers but keep their place", () => {
  const text = "- call mum\n\n2. 3 eggs\n[ ] bins";
  assert.deepEqual(dumpLines(text), [
    { index: 0, text: "call mum" },
    { index: 2, text: "3 eggs" },
    { index: 3, text: "bins" },
  ]);
  const removed = removeLine(text, 2);
  assert.equal(removed, "- call mum\n\n[ ] bins");
  assert.equal(insertLine(removed, 2, "2. 3 eggs"), text);
  assert.equal(insertLine("", 0, "bins"), "bins");
});

test("an earlier dump goes under today's", () => {
  assert.equal(joinDumps("today\n", "\nold"), "today\nold");
  assert.equal(joinDumps(null, "old"), "old");
});

test("steps fit the task and always exist", () => {
  assert.match(suggestSteps("Email landlord")[0], /reply/);
  assert.equal(suggestSteps("Zorbify").length, 3);
});
