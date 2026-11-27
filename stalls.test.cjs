"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { evaluate } = require("./stalls.cjs");
const traces = require("./data/traces.json");

test("a reward resets the stall streak", () => {
  const trace = [0, 1, 1, 1, 2].map((score, i) => ({ step: i + 1, score, reward: 0, room: "a" }));
  assert.equal(evaluate(trace, { window: 3, roomSignal: false }).stop, null);
});

test("only the room-aware rule credits a transition without a score increase", () => {
  const trace = ["a", "b", "c"].map((room, i) => ({ step: i + 1, score: 0, reward: 0, room }));
  assert.equal(evaluate(trace, { window: 2, roomSignal: false }).stop, 2);
  assert.equal(evaluate(trace, { window: 2, roomSignal: true }).stop, null);
});

test("the five-step score rule cuts off later points in both observed runs", () => {
  assert.equal(traces.length, 2);
  for (const { steps } of traces) {
    const outcome = evaluate(steps, { window: 5, roomSignal: false });
    assert.equal(outcome.stop, 5);
    assert.equal(outcome.scoreAfterReplay, 0);
    assert.ok(outcome.recordedFinal > 0);
  }
});

test("invalid windows and incomplete traces fail rather than imply no stall", () => {
  assert.throws(() => evaluate([], { window: 5 }));
  assert.throws(() => evaluate(traces[0].steps, { window: 0 }));
  assert.throws(() => evaluate(traces[0].steps.slice(1), { window: 5 }));
});
