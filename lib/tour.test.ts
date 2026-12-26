import assert from "node:assert/strict";
import test from "node:test";
import { TOUR_DONE, TOUR_START, TOUR_STEPS, readTour, tourAt } from "./tour";

test("only an account without tasks is offered the tour", () => {
  assert.deepEqual(readTour(null, 0), { step: 0, taskId: null });
  assert.equal(readTour(null, 3), null);
});

test("a finished or skipped tour stays away, even with no tasks", () => {
  assert.equal(readTour(TOUR_DONE, 0), null);
});

test("a started tour goes on after its first task, and after a reload", () => {
  assert.deepEqual(readTour(tourAt(2, "abc"), 1), { step: 2, taskId: "abc" });
  assert.deepEqual(readTour(tourAt(3), 0), { step: 3, taskId: null });
  assert.deepEqual(readTour(TOUR_START, 9), { step: 0, taskId: null });
});

test("a stored step that no longer exists starts again", () => {
  assert.equal(readTour(`${TOUR_STEPS + 1}:abc`, 1)?.step, 0);
  assert.equal(readTour("nonsense", 1)?.step, 0);
});
