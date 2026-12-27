import assert from "node:assert/strict";
import { test } from "node:test";
import { googleCredentials, isOwner } from "./access";

const env = {
  OWNER_EMAIL: " Owner@Example.com ",
  GOOGLE_CLIENT_ID: "id",
  GOOGLE_CLIENT_SECRET: "secret",
};

test("only an approved account with the owner's address is the owner", () => {
  assert.equal(isOwner({ email: "owner@example.com", access: "approved" }, env), true);
  assert.equal(isOwner({ email: "owner@example.com", access: "pending" }, env), false);
  assert.equal(isOwner({ email: "other@example.com", access: "approved" }, env), false);
  assert.equal(isOwner({ email: "", access: "approved" }, {}), false);
});

test("Google sign-in stays off until it is fully set up", () => {
  assert.deepEqual(googleCredentials(env), { clientId: "id", clientSecret: "secret" });
  for (const missing of Object.keys(env)) {
    assert.equal(googleCredentials({ ...env, [missing]: "" }), null);
  }
});
