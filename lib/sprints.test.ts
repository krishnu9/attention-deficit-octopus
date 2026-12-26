import assert from "node:assert/strict";
import test from "node:test";
import { maxSprintMinutes, resolveSprintEnd, sprintMinutes } from "./sprints";

const startedAt = new Date("2026-11-09T10:00:00.000Z");
const now = new Date("2026-11-09T20:00:00.000Z");

test("a stop without minutes ends the sprint now", () => {
  const end = resolveSprintEnd({ startedAt, endedAt: null }, undefined, now);
  assert.equal(sprintMinutes(startedAt, end), 600);
});

test("minutes correct a forgotten sprint", () => {
  const end = resolveSprintEnd({ startedAt, endedAt: null }, 25, now);
  assert.equal(sprintMinutes(startedAt, end), 25);
});

test("rating an ended sprint later does not move its end", () => {
  const endedAt = new Date("2026-11-09T10:25:00.000Z");
  assert.equal(resolveSprintEnd({ startedAt, endedAt }, undefined, now), endedAt);
});

test("a running sprint has no minutes, and a short one can round up to one", () => {
  assert.equal(sprintMinutes(startedAt, null), 0);
  assert.equal(maxSprintMinutes(startedAt, new Date(startedAt.getTime() + 20_000)), 1);
});
