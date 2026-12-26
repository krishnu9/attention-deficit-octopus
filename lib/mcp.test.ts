import assert from "node:assert/strict";
import { test } from "node:test";
import type { TaskRow } from "./data";
import { mcpResource } from "./mcp/config";
import { compactTask, mondayOf } from "./mcp/format";

test("mcpResource uses the app origin over HTTPS or loopback", () => {
  assert.equal(mcpResource("https://inky.app/"), "https://inky.app/api/mcp");
  assert.equal(mcpResource("http://127.0.0.1:4000"), "http://127.0.0.1:4000/api/mcp");
});

test("mcpResource falls back when OAuth cannot use the origin", () => {
  const local = "http://localhost:3000/api/mcp";
  assert.equal(mcpResource("http://192.168.1.5:3000"), local);
  assert.equal(mcpResource("not a url"), local);
  assert.equal(mcpResource(""), local);
});

test("mondayOf finds the week start from any day", () => {
  assert.equal(mondayOf("2026-12-21"), "2026-12-21");
  assert.equal(mondayOf("2026-12-27"), "2026-12-21");
  assert.equal(mondayOf("2027-01-01"), "2026-12-28");
});

test("compactTask drops empty fields and the owner, and keeps zero", () => {
  const task: TaskRow = {
    id: "a",
    userId: "owner",
    projectId: null,
    title: "Email landlord",
    notes: null,
    bucket: "must",
    energy: "low",
    estimateMin: null,
    actualMin: 0,
    firstStep: "Open Gmail",
    status: "inbox",
    due: null,
    createdBy: "human",
    completedAt: null,
    createdAt: new Date(),
  };
  assert.deepEqual(compactTask(task), {
    id: "a",
    title: "Email landlord",
    status: "inbox",
    bucket: "must",
    energy: "low",
    firstStep: "Open Gmail",
    actualMin: 0,
  });
});
