import { test } from "node:test";
import assert from "node:assert/strict";
import { springFromRatio } from "../src/springFromRatio.ts";

test("damping = 2 * ratio * sqrt(stiffness), mass 1", () => {
  assert.deepEqual(springFromRatio(1, 400), { damping: 40, stiffness: 400, mass: 1 });
  const s = springFromRatio(0.86, 380);
  assert.ok(Math.abs(s.damping - 2 * 0.86 * Math.sqrt(380)) < 1e-9);
  assert.ok(Math.abs(springFromRatio(0.9, 420).damping - 36.8890) < 1e-3);
});
