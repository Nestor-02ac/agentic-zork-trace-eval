"use strict";

const { evaluate } = require("./stalls.cjs");
const traces = require("./data/traces.json");
const rows = [];
for (const { game, steps } of traces) {
  for (const window of [5, 10, 20]) {
    for (const [rule, roomSignal] of [["score", false], ["score + room", true]]) {
      rows.push({ game, window, rule, ...evaluate(steps, { window, roomSignal }) });
    }
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  const row = (value, width) => String(value).padEnd(width);
  console.log("Offline replay of two recorded Agentic Zork runs\n");
  console.log("Game      Window  Progress signal  Stop step  Replay  Recorded");
  console.log("--------  ------  ---------------  ---------  ------  --------");
  for (const trial of rows) {
    console.log([
      row(trial.game, 10), row(trial.window, 8), row(trial.rule, 17),
      row(trial.stop ?? "none", 11), row(trial.scoreAfterReplay, 8), trial.recordedFinal,
    ].join(""));
  }
}
