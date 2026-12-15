import assert from "node:assert/strict";
import test from "node:test";
import { readDashboard } from "../lib/dashboard-read.mjs";

const timeout = () => new Error("Connection terminated due to connection timeout");

test("returns the overview after a transient pg connection timeout", async () => {
  let attempts = 0;
  const overview = { totalUrls: 3, totalClicks: 12 };
  const result = await readDashboard(async () => {
    if (++attempts === 1) throw timeout();
    return overview;
  });
  assert.equal(attempts, 2);
  assert.equal(result, overview);
});

test("reports an outage after exactly two failed reads", async () => {
  let attempts = 0;
  const result = await readDashboard(async () => {
    attempts++;
    throw timeout();
  });
  assert.equal(attempts, 2);
  assert.equal(result, null);
});

test("does not retry or hide unrelated errors", async () => {
  let attempts = 0;
  const failure = new Error("Invalid query");
  await assert.rejects(readDashboard(async () => {
    attempts++;
    throw failure;
  }), failure);
  assert.equal(attempts, 1);
});
