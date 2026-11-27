"use strict";

function evaluate(steps, { window, roomSignal }) {
  if (!Number.isInteger(window) || window < 1) throw new Error("Window must be a positive integer");
  if (!steps.length) throw new Error("An empty trace has no outcome");
  let lastScore = steps[0].score - steps[0].reward;
  let lastRoom = null;
  let scoreAfterReplay = lastScore;
  let roomChanges = 0;
  let idle = 0;
  let stop = null;

  for (const [index, event] of steps.entries()) {
    if (event.step !== index + 1 || !Number.isFinite(event.score)) {
      throw new Error("Expected consecutive steps with finite cumulative scores");
    }
    const changedRoom = Boolean(lastRoom && event.room && event.room !== lastRoom);
    roomChanges += Number(changedRoom);
    const progress = event.score > lastScore || (roomSignal && changedRoom);
    idle = progress ? 0 : idle + 1;
    lastScore = event.score;
    lastRoom = event.room || null;
    if (stop === null) {
      scoreAfterReplay = event.score;
      if (idle >= window) stop = event.step;
    }
  }

  return {
    steps: steps.length,
    roomChanges,
    stop,
    scoreAfterReplay,
    recordedFinal: lastScore,
    missedScore: lastScore - scoreAfterReplay,
  };
}

module.exports = { evaluate };
