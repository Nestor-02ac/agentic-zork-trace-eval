"use strict";

const { createHash } = require("node:crypto");
const { mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");

const revision = "7bebaaf61da206409cb76f7fe36d9bcedc066092";
const root = `https://raw.githubusercontent.com/Nestor-02ac/agentic-zork/${revision}/assets/`;
const sources = [
  ["Lost Pig", "game_log.json"],
  ["Zork I", "zork1_log.json"],
];

async function main() {
  const data = [];
  for (const [game, file] of sources) {
    const url = root + file;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const rows = JSON.parse(bytes.toString("utf8"));
    // Skip model reasoning, observation prose, and unrelated fields.
    const steps = rows.map(({ step, action, score, reward, location }) => ({
      step, action, score, reward, room: location.trim(),
    }));
    data.push({ game, source: url, sha256: createHash("sha256").update(bytes).digest("hex"), steps });
  }
  const folder = path.join(__dirname, "data");
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "traces.json"), JSON.stringify(data, null, 2) + "\n");
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
