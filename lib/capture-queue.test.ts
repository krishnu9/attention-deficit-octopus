import assert from "node:assert/strict";
import test from "node:test";
import {
  enqueue,
  flush,
  parseCaptures,
  readRaw,
  rememberUser,
} from "./capture-queue";

function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const titles = (store: ReturnType<typeof memoryStore>) =>
  parseCaptures(readRaw(store)).map((item) => item.title);

test("captures are not queued without a known user", () => {
  const store = memoryStore();
  assert.equal(enqueue(store, "1", "a"), false);
  assert.deepEqual(titles(store), []);
});

test("flush sends in order and keeps what failed", async () => {
  const store = memoryStore();
  rememberUser(store, "u1");
  for (const title of ["a", "b", "c"]) enqueue(store, title, title);

  const sent = await flush(store, "u1", async (title) => {
    if (title === "b") throw new TypeError("offline");
  });

  assert.equal(sent, 1);
  assert.deepEqual(titles(store), ["b", "c"]);
});

test("flush never sends another user's captures", async () => {
  const store = memoryStore();
  rememberUser(store, "u1");
  enqueue(store, "1", "private");

  const sent = await flush(store, "u2", async () => assert.fail("sent"));

  assert.equal(sent, 0);
  assert.deepEqual(titles(store), ["private"]);
});

test("a capture queued during a flush is kept", async () => {
  const store = memoryStore();
  rememberUser(store, "u1");
  enqueue(store, "1", "first");

  await flush(store, "u1", async () => void enqueue(store, "2", "second"));

  assert.deepEqual(titles(store), ["second"]);
});

test("a corrupt queue reads as empty", () => {
  assert.deepEqual(parseCaptures("{"), []);
  assert.deepEqual(parseCaptures("{}"), []);
});
